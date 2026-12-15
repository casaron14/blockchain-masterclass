// Stable backend import path for the shared ticket QR helper. The print
// ticket, the emailed ticket, and the stored delivery record all build the
// same check-in payload from this module.
export {
  buildTicketCheckInQrCodePayload,
} from '../../shared/ticketQrCode.js';
