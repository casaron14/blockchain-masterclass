import Joi from 'joi';

import {
  createBookingGroupWithActiveSeatHolds,
  fetchBookingRecordByIdAndReferenceCode,
  fetchBookingRecordByReferenceCode,
  fetchEventAvailabilitySnapshot,
  reactivateExpiredBookingSeatHold,
  BookingNotFoundError,
  BookingNotExpiredError,
} from '../services/bookingService.js';

import {
  performBookingReferenceLookup,
  performBookingLookupBySearchValue,
  AmbiguousBookingLookupError,
} from '../services/bookingLookupService.js';

import { InvalidBookingSearchValueError } from '../services/bookingSearchIdentifierService.js';
import { MAX_TICKETS_PER_BOOKING } from '../services/eventConfigService.js';

import {
  ambiguousBookingLookupResponse,
  bookingNotFoundResponse,
  invalidBookingSearchValueResponse,
  missingRequiredFieldResponse,
  soldOutResponse,
  validationFailedResponse,
} from '../utils/responseHelpers.js';

const attendeeDetailsSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(120).required(),
  email: Joi.string().trim().email().required(),
  phone_number: Joi.string()
    .trim()
    .pattern(/^\+?[0-9]{9,15}$/)
    .required(),
});

const utmSourceSchema = Joi.string()
  .trim()
  .allow('')
  .pattern(/^[a-zA-Z0-9_.-]{2,100}$/)
  .optional();

// Existing clients still post one flat attendee. New clients post an
// attendees array so every ticket gets its own booking record and reference.
const bookingCreationSchema = Joi.alternatives().try(
  Joi.object({
    attendees: Joi.array()
      .items(attendeeDetailsSchema)
      .min(1)
      .max(MAX_TICKETS_PER_BOOKING)
      .required(),
    utm_source: utmSourceSchema,
  }),
  attendeeDetailsSchema.keys({ utm_source: utmSourceSchema })
);

async function createBookingRecord(req, res) {
  const { error: validationError, value: validatedAttendeeDetails } =
    bookingCreationSchema.validate(req.body);

  if (validationError) {
    return res
      .status(400)
      .json(validationFailedResponse(validationError));
  }

  try {
    const requestedAttendees = Array.isArray(validatedAttendeeDetails.attendees)
      ? validatedAttendeeDetails.attendees
      : [validatedAttendeeDetails];
    const createdBookings = await createBookingGroupWithActiveSeatHolds(
      requestedAttendees,
      { utm_source: validatedAttendeeDetails.utm_source }
    );
    return res.status(201).json({
      booking: createdBookings[0],
      bookings: createdBookings,
    });
  } catch (error) {
    if (error.code === 'SOLD_OUT') {
      return res.status(400).json(soldOutResponse(error.seatsRemaining ?? 0));
    }
    if (error.code === 'INVALID_TICKET_COUNT') {
      return res.status(400).json({ message: error.message, error: error.code });
    }
    if (error.code === '23505') {
      return res
        .status(409)
        .json({ message: 'A booking with this reference already exists. Please retry.' });
    }
    console.error('Error creating booking', error);
    return res.status(500).json({ message: 'Server error while creating booking' });
  }
}

async function fetchEventAvailability(req, res) {
  try {
    const availabilitySnapshot = await fetchEventAvailabilitySnapshot();
    return res.status(200).json(availabilitySnapshot);
  } catch (error) {
    console.error('Error fetching event availability', error);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function getBookingRecordByReferenceCode(req, res) {
  const bookingReferenceCode = req.params.ref;

  try {
    const bookingRecord = await fetchBookingRecordByReferenceCode(bookingReferenceCode);
    if (!bookingRecord) {
      return res.status(404).json(bookingNotFoundResponse());
    }
    return res.status(200).json({ booking: bookingRecord });
  } catch (error) {
    console.error('Error fetching booking by reference', error);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function getBookingDetailsForReferenceLookup(req, res) {
  const bookingReferenceCode = (req.params.ref || '').trim().toUpperCase();

  if (!bookingReferenceCode) {
    return res.status(400).json(missingRequiredFieldResponse('Booking reference'));
  }

  try {
    const lookupResult = await performBookingReferenceLookup(bookingReferenceCode);
    if (!lookupResult) {
      return res.status(404).json(bookingNotFoundResponse());
    }
    return res.status(200).json(lookupResult);
  } catch (error) {
    console.error('Error performing booking reference lookup', error);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function getBookingDetailsForSearchLookup(req, res) {
  const bookingSearchValue = typeof req.query?.q === 'string' ? req.query.q : '';

  if (!bookingSearchValue.trim()) {
    return res.status(400).json(missingRequiredFieldResponse('Search value'));
  }

  try {
    const lookupResult = await performBookingLookupBySearchValue(bookingSearchValue, {
      allowAttendeeNameSearch: false,
    });
    if (!lookupResult) {
      return res.status(404).json(bookingNotFoundResponse());
    }
    return res.status(200).json(lookupResult);
  } catch (error) {
    if (error instanceof InvalidBookingSearchValueError) {
      return res.status(400).json(invalidBookingSearchValueResponse(error.message));
    }
    if (error instanceof AmbiguousBookingLookupError) {
      return res
        .status(409)
        .json(ambiguousBookingLookupResponse(error.matchingBookingCount));
    }
    console.error('Error performing booking search lookup', error);
    return res.status(500).json({ message: 'Server error' });
  }
}

async function reactivateBookingHold(req, res) {
  const bookingId = parseInt(req.params.id, 10);
  const providedBookingReferenceCode = String(req.body?.booking_ref || '')
    .trim()
    .toUpperCase();

  if (!providedBookingReferenceCode) {
    return res.status(400).json(missingRequiredFieldResponse('booking_ref'));
  }

  try {
    // Reactivation mutates seat state, so knowing the sequential id is not
    // enough: the caller must also present the booking's secret reference code.
    const existingBookingRecord = await fetchBookingRecordByIdAndReferenceCode(
      bookingId,
      providedBookingReferenceCode
    );
    if (!existingBookingRecord) {
      throw new BookingNotFoundError(bookingId);
    }

    const reactivatedBooking = await reactivateExpiredBookingSeatHold(bookingId);
    if (!reactivatedBooking) {
      throw new BookingNotFoundError(bookingId);
    }
    return res.status(200).json({ booking: reactivatedBooking });
  } catch (error) {
    if (error instanceof BookingNotFoundError) {
      return res.status(404).json(bookingNotFoundResponse());
    }
    if (error instanceof BookingNotExpiredError) {
      return res.status(409).json({ message: error.message });
    }
    if (error.code === 'SOLD_OUT') {
      return res.status(400).json(soldOutResponse(0));
    }
    console.error('Error reactivating booking hold', error);
    return res.status(500).json({ message: 'Server error' });
  }
}

export default {
  createBookingRecord,
  fetchEventAvailability,
  getBookingRecordByReferenceCode,
  getBookingDetailsForReferenceLookup,
  getBookingDetailsForSearchLookup,
  reactivateBookingHold,
};