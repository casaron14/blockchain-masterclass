export const SUPPORTED_LANGUAGES = {
  en: 'EN',
  sw: 'SW',
};

export const DEFAULT_LANGUAGE = 'sw';

export const translations = {
  en: {
    app: {
      home: 'Home',
      bookNow: 'Book now',
    },
    site: {
      hero: {
        titleTwo: 'Blockchain',
        titleLead: 'Build ',
        titleConnector: 'your future with',
        subtitle:
          '{name} is a practical learning experience for anyone who wants to understand how blockchain is changing business and technology.',
        cta: 'Reserve your seat',
        viewProgramme: 'View the programme',
        seats: 'Seats',
        factDate: 'Date',
        factVenue: 'Venue',
        factAdmission: 'Admission',
        format: 'One day · In person',
        sessionFormat: 'Single session day',
        passLabel: 'Admission pass',
        passStub: 'Admit one',
        passSerial: 'Serial',
      },
      ledger: {
        label: 'Admission ledger',
        remaining: 'Seats remaining',
        confirmed: '{count} confirmed',
        held: '{count} held',
        open: '{count} open',
        reading: 'Reading the ledger…',
        unavailable: 'Live seat availability is momentarily unavailable.',
      },
      gallery: {
        label: 'Scenes from the masterclass',
        photographAlt: 'Masterclass session photograph {index}',
      },
      admission: {
        heading: 'Admission',
        regular: 'Regular admission',
        includesHeading: 'What you will get',
        includes: [
          'All sessions for the day',
          'A chance to ask questions',
          'Learning materials used during the masterclass',
        ],
        reserveNote:
          'Your seat is held for {holdMinutes} minutes while you pay. Payment confirms your place immediately.',
      },
      partner: {
        label: 'Delivered with',
      },
      questions: {
        supportHeading: 'Still need help?',
        supportNote: 'Write to the event team and we will reply before the session.',
      },
      agenda: {
        title: 'One day, from learning to practice',
        intro: 'Seven sessions covering blockchain fundamentals, token utility, security, and a live challenge.',
        items: [
          { time: '2:40–3:10 PM · 30 min', speaker: 'Trizy Magno', title: 'Understanding blockchain', description: 'What blockchain really is, how it works, and the relationship between blockchain and cryptocurrency.' },
          { time: '3:10–3:30 PM · 20 min', speaker: 'Trizy Magno', title: 'Opportunities through crypto', description: 'Digital tokens and their functions, staking and economic participation through blockchain. Not every blockchain application needs a token, and access does not guarantee profit.' },
          { time: '3:30–4:10 PM · 40 min', speaker: 'Trizy Magno', title: 'A live example: INKRYPTUS', description: 'The INKRYPTUS vision, its ecosystem, the INKY token and how staking works.' },
          { time: '4:10–4:40 PM · 30 min', speaker: 'Charity Aron', title: 'Security and responsibility', description: 'The security of your crypto, scams and fake apps, online safety basics.' },
          { time: '4:40–5:00 PM · Q&A', speaker: 'Father Mo', title: 'Open question and answer', description: 'Questions on blockchain, cryptocurrency, the INKRYPTUS ecosystem and digital asset security, moderated by Father Mo.' },
          { time: '5:00–5:20 PM · Quiz', speaker: 'Charity Aron & Trizy Magno', title: 'Questions and giveaways', description: 'Questions from the sessions, with giveaways for participants.' },
          { time: '5:20–5:30 PM · Closing', speaker: 'Father Mo & presenters', title: 'Closing and group photo', description: 'Final reflections and a group photo to mark the end of the masterclass.' }
        ]
      },
      faq: {
        title: 'Frequently asked questions',
        items: [
          { question: 'How do I register?', answer: 'Use the reserve seat button above to reserve your seat. Once your details are submitted, you can continue to payment and receive your confirmation.' },
          { question: 'Can I come with a friend?', answer: 'Yes, you can pay for your friend and come together to the class.' },
          { question: 'Is the event beginner-friendly?', answer: 'Yes. The session is designed to be practical and approachable for people with little or no prior blockchain experience.' },
        ]
      },
      footer: {
        heading: 'Stay Connected with Us',
        emailLabel: 'Enter Your Email Here *',
        subscribePlaceholder: 'Enter your email here',
        subscribe: 'Subscribe',
        thanks: 'Thanks for subscribing!',
        subscribeCheckbox: 'Yes, subscribe me to your newsletter.',
        contact: 'Contact',
        rights: '© {year} {name}. All rights reserved.',
        powered: 'Powered by',
        organiser: 'Presented by DienAcademy',
        colophon: 'Prepared by DienAcademy.',
        legal: {
          privacy: 'Privacy Policy',
          terms: 'Terms & Conditions',
        },
      },
    },
    event: {
      date: 'Date: {date}',
      location: 'Location: {location}',
      priceLocal: 'Price: {currency} {price}',
      priceCrypto: 'or {amount} {crypto} ({network})',
    },
    seats: {
      remaining: 'Seats remaining: {count}',
      remainingLabel: 'Seats remaining',
      soldOut: 'Sold out',
      held: '({held} held)',
      filled: '{filled} / {capacity}',
    },
    booking: {
      title: 'Book your seat',
      formHeading: 'Enter your details to reserve a seat',
      attendeeHeading: 'Attendee details',
      summaryHeading: 'Order summary',
      ticketLabel: 'Ticket {number}',
      addTicket: 'Add another ticket',
      removeTicket: 'Remove ticket',
      maxTicketsNote: 'Up to {max} tickets per booking.',
      combinedTotal: 'Total for {count} tickets: {currency} {amount}',
      fullName: 'Full name',
      phoneNumber: 'Phone number',
      email: 'Email address',
      paymentMethod: 'Payment method',
      submit: 'Reserve seat',
      creating: 'Reserving seat...',
      holdNote: 'Your seat is held for {holdMinutes} minutes while you pay.',
      resumeTitle: 'You have a seat on hold',
      resumeNote: 'Your previous booking is still active for {minutes} minutes.',
      resumePayment: 'Continue to payment',
      startOver: 'Start over',
      errors: {
        required: '{field} is required',
        invalidEmail: 'Please enter a valid email address',
        invalidPhone: 'Please enter a valid phone number',
        nameTooShort: 'Full name must be at least 2 characters',
        nameTooLong: 'Full name must be 120 characters or fewer',
        maxTickets: 'You can book up to {max} tickets at once.',
        soldOut: 'Sorry, the event is sold out.',
        generic: 'Something went wrong. Please try again.',
        turnstileRequired: 'Please complete the security check to continue.',
        turnstileFailed: 'The security check could not be verified. Please try again.',
        turnstileUnavailable:
          'The security check is temporarily unavailable. Please try again in a moment.',
      },
    },
    lookup: {
      title: 'Look up your booking',
      description:
        'Enter your booking reference, the email address you booked with, or your phone number to view your booking status and download your ticket.',
      searchLabel: 'Booking reference, email, or phone number',
      searchPlaceholder: 'e.g. ABC123, attendee@example.com, +255712345678',
      search: 'Search',
      bookingStatusLabel: 'Booking status',
      paymentStatusLabel: 'Payment status',
      noPayment: 'No payment started',
      downloadTicket: 'Download your ticket',
      ticketDownloaded: 'Ticket downloaded.',
      ticketReadyNote:
        'Your seat is confirmed. Download your ticket now, or return to this page with your reference any time.',
      payNow: 'Continue to payment',
      noActionAvailable: 'This booking has no action available. Contact support for help.',
      bookingStatus: {
        pending: 'Pending',
        confirmed: 'Confirmed',
        cancelled: 'Cancelled',
        expired: 'Expired',
      },
      paymentStatus: {
        initiating: 'Initiating',
        pending: 'Pending',
        confirmed: 'Confirmed',
        failed: 'Failed',
        expired: 'Expired',
      },
      errors: {
        invalidSearchValue: 'Enter a booking reference, email address, or phone number.',
        notFound:
          'No booking matches that booking reference, email address, or phone number.',
        multipleMatches:
          'More than one booking matches that search. Add more detail or use your booking reference.',
        downloadFailed: 'The ticket could not be downloaded. Please try again.',
        paymentMethodRequired: 'Choose a payment method to continue.',
        soldOut: 'The event is sold out, so this booking cannot be reactivated.',
        cannotPayCurrentStatus: 'This booking can no longer be paid from here.',
        paymentPreparationFailed: 'Payment could not be prepared. Please try again.',
      },
    },
    payment: {
      title: 'Payment',
      confirmedNotice:
        'Your payment is confirmed. Your ticket has been emailed to you — check your inbox and spam folder.',
      timeRemaining: 'Time remaining to pay',
      attendeeLabel: 'Attendee',
      bookingReferenceLabel: 'Booking reference',
      ticketsLabel: 'Your tickets',
      instantPayment: 'Instant Payment',
      usdt: '{crypto} on {network} (Crypto)',
      comingSoon: 'Coming soon',
      azampesaInstructions:
        'You will receive a prompt on your phone. Approve the payment of {currency} {price}.',
      azampesaPhoneNumber: 'Phone number for the prompt',
      sendStkPrompt: 'Send payment prompt',
      azampesaWaiting: 'Waiting for payment confirmation on your phone...',
      usdtInstructions:
        'Send exactly {amount} {crypto} on {network} to the wallet address below. Your payment is detected automatically.',
      usdtWallet: 'Send to ({network})',
      usdtAmount: 'Amount',
      networkLabel: 'Network: {network}',
      copyAddress: 'Copy address',
      addressCopied: 'Address copied!',
      copyLipaNambaNumber: 'Copy Lipa Namba number',
      lipaNambaNumberCopied: 'Lipa Namba number copied!',
      lipaNambaCopyFailed:
        'Could not copy the Lipa Namba number. Please copy it manually.',
      automaticCheck:
        'Once your transfer is confirmed, your ticket will be emailed to you within one hour. You can close this page.',
      depositQrAlt: 'QR code with the deposit wallet address',
      lipanamba: 'Lipa Namba (Mobile Money)',
      lipanambaInstructions:
        'Pay {currency} {price} to Lipa Namba {lipaNambaNumber} ({lipaNambaAccountName}), then tap Confirm payment to upload your receipt. Our team will review the receipt and email your ticket within one hour.',
      lipanambaNumberLabel: 'Lipa Namba number',
      lipanambaAccountLabel: 'Account name',
      lipanambaAmountLabel: 'Amount to pay',
      lipaNambaScanPrompt: 'Scan to pay with Tigo Pesa',
      lipaNambaQrAlt: 'Tigo Pesa QR code for the DienAcademy Lipa Namba payment',
      lipanambaReceiptLabel: 'Payment receipt',
      lipanambaReceiptHelp: 'Upload a PDF or photo of the receipt (max 4 MB).',
      lipanambaChooseReceipt: 'Choose receipt file',
      lipanambaUploadReceipt: 'Upload receipt',
      lipanambaUploadingReceipt: 'Uploading receipt...',
      lipanambaReceiptMissing: 'Choose a receipt file before uploading.',
      lipanambaReceiptAwaitingReview:
        'Your receipt has been received. Our team will review it and email your ticket within one hour. You can close this page.',
      lipanambaReceiptRejected:
        'The previous receipt was not accepted. Please upload a clear payment receipt.',
      lipanambaSeatHoldUnavailable:
        'The receipt was received, but the event is currently full so the seat hold could not be extended. Please contact support before paying again.',
      lipanambaReceiptTooLarge: 'The receipt must be 4 MB or smaller.',
      lipanambaReceiptInvalidType: 'Upload a PDF, JPEG, PNG, or WebP receipt.',
      confirmPaymentButton: 'Confirm payment',
      confirmPageTitle: 'Confirm your payment',
      confirmPageLede: 'Upload your payment receipt or wait while we confirm your payment.',
      confirmReceiptPrompt:
        'Paid {currency} {price}? Upload your payment receipt so we can confirm your seat.',
      waitingForBlockchainConfirmation:
        'Waiting for your {crypto} payment on {network}. This page updates automatically.',
      blockchainTransferObserved:
        'We have seen a transfer of {amount} {crypto} and are waiting for it to settle.',
      confirmedTicketNote:
        'Your seat is confirmed. Download your ticket now, or check your inbox.',
      ticketNotReadyYet:
        'Your payment is confirmed. Your ticket appears here as soon as the seat is confirmed — refresh in a moment.',
      downloadTicket: 'Download your ticket',
      downloadTicketFailed: 'The ticket could not be downloaded. Please try again.',
      backToPaymentInstructions: 'Back to payment instructions',
      bookAgain: 'Book again',
      paymentFailed: 'This payment could not be completed. Please book again.',
      statusExpired: 'Your seat hold has expired. Please book again.',
      expired: 'Your seat hold has expired. Please book again.',
      genericError: 'Payment could not be completed. Please try again.',
    },
    success: {
      title: 'Booking confirmed',
      notConfirmedTitle: 'Booking not confirmed yet',
      notConfirmedMessage:
        'This booking is not confirmed. Open the booking lookup to check its status or continue payment.',
      checkGlyph: '✓',
      message: 'Your seat is secured and your ticket is being prepared.',
      reference: 'Booking reference',
      attendee: 'Attendee',
      ticketNote:
        'Your ticket with a QR code is ready below. Keep your booking reference to find it again.',
      downloading: 'Preparing your ticket…',
      downloadTicket: 'Download your ticket',
      downloadFailed: 'Ticket download failed. Please try again.',
      supportHeading: 'Need help?',
      supportText: 'Contact the event support team for assistance with your booking.',
      findBooking: 'Find this booking later',
      backHome: 'Back to home',
    },
    footerNote: {
      support: 'Support: {email}',
    },
    loadingStates: {
      loadingEvent: 'Preparing the event record…',
      loadingPayment: 'Preparing your payment sheet…',
      loadingQr: 'Drawing the deposit code…',
      loadingWallet: 'Fetching the wallet address…',
      sendingStkPrompt: 'Sending the prompt…',
      creatingBooking: 'Reserving your seat…',
      searchingBooking: 'Searching the register…',
      preparingPayment: 'Preparing payment…',
      downloadingTicket: 'Preparing your ticket…',
      uploadingReceipt: 'Uploading receipt…',
      subscribing: 'Adding your name…',
      loadingAttendee: 'Reading the attendee record…',
      securityCheck: 'Preparing the security check…',
    },
    notFound: {
      eyebrow: 'Notice of record',
      codeLabel: 'Error 404',
      heading: 'This page is not in the record.',
      body: 'The address you followed does not correspond to a page in this masterclass. The event itself is still open, and the register of bookings is intact.',
      primary: 'Return to the masterclass',
      secondary: 'Find a booking',
      tertiary: 'Back office',
      docketLabel: 'Record check',
      docketSerial: 'Ref. 404',
      requestedAddress: 'Requested address',
      statusLabel: 'Status',
      statusValue: 'Not found',
      eventLabel: 'Event',
      dateLabel: 'Date',
      supportNote: 'If you followed a link from us, write to the event team at',
      sealText: 'DienAcademy',
    },
    loading: 'Loading...',
  },
  sw: {
    app: {
      home: 'Nyumbani',
      bookNow: 'Hifadhi nafasi',
    },
    site: {
      hero: {
        titleTwo: 'Blockchain',
        titleLead: 'Jenga ',
        titleConnector: 'kesho yako na',
        subtitle:
          '{name} ni mafunzo ya vitendo kwa yoyote anaetaka kujenga uelewa wa jinsi blockchain inavyobadilisha biashara na teknolojia.',
        cta: 'Hifadhi nafasi yako',
        viewProgramme: 'Tazama ratiba',
        seats: 'Nafasi',
        factDate: 'Tarehe',
        factVenue: 'Mahali',
        factAdmission: 'Kiingilio',
        format: 'Siku moja · Ana kwa ana',
        sessionFormat: 'Kipindi cha siku moja',
        passLabel: 'Karatasi ya kiingilio',
        passStub: 'Ingia mtu mmoja',
        passSerial: 'Namba',
      },
      ledger: {
        label: 'Daftari la nafasi',
        remaining: 'Nafasi zilizobaki',
        confirmed: '{count} zimehakikishwa',
        held: '{count} zimehifadhiwa',
        open: '{count} ziko wazi',
        reading: 'Inasoma daftari…',
        unavailable: 'Taarifa ya nafasi haipatikani kwa muda.',
      },
      gallery: {
        label: 'Picha kutoka kwenye masterclass',
        photographAlt: 'Picha ya kikao cha masterclass {index}',
      },
      admission: {
        heading: 'Kiingilio',
        regular: 'Kiingilio cha kawaida',
        includesHeading: 'Utakachokipata',
        includes: [
          'Vipindi vyote vya siku',
          'Nafasi ya kuuliza maswali',
          'Nyenzo za kujifunzia zilizotumiwa wakati wa masterclass',
        ],
        reserveNote:
          'Nafasi yako inahifadhiwa kwa dakika {holdMinutes} huku ukilipa. Malipo huthibitisha nafasi yako mara moja.',
      },
      partner: {
        label: 'Kwa ushirikiano na',
      },
      questions: {
        supportHeading: 'Bado unahitaji msaada?',
        supportNote: 'Andikia timu ya tukio na tutakujibu kabla ya kipindi.',
      },
      agenda: {
        title: 'Siku mmoja, kutoka elimu hadi vitendo',
        intro: 'Vipindi saba vinavyohusu misingi ya blockchain, matumizi ya tokeni, usalama, na changamoto ya moja kwa moja.',
        items: [
          { time: '2:40–3:10 PM · dakika 30', speaker: 'Trizy Magno', title: 'Kuelewa blockchain', description: 'Blockchain ni nini hasa, jinsi inavyofanya kazi, na uhusiano kati ya blockchain na cryptocurrency.' },
          { time: '3:10–3:30 PM · dakika 20', speaker: 'Trizy Magno', title: 'Fursa kupitia crypto', description: 'Tokeni za kidijitali na kazi zake, staking na ushiriki wa kiuchumi kupitia blockchain. Si kila matumizi ya blockchain yanahitaji tokeni, na upatikanaji hauhakikishi faida.' },
          { time: '3:30–4:10 PM · dakika 40', speaker: 'Trizy Magno', title: 'Mfano hai: INKRYPTUS', description: 'Dira ya INKRYPTUS, mfumo wake, tokeni ya INKY na jinsi staking inavyofanya kazi.' },
          { time: '4:10–4:40 PM · dakika 30', speaker: 'Charity Aron', title: 'Usalama na uwajibikaji', description: 'Usalama wa crypto zako, utapeli na programu za uongo, misingi ya usalama wa mtandaoni.' },
          { time: '4:40–5:00 PM · Maswali', speaker: 'Father Mo', title: 'Maswali na majibu ya wazi', description: 'Maswali kuhusu blockchain, cryptocurrency, mfumo wa INKRYPTUS na usalama wa mali za kidijitali, yakiongozwa na Father Moo.' },
          { time: '5:00–5:20 PM · Quiz', speaker: 'Charity Aron & Trizy Magno', title: 'Maswali na zawadi', description: 'Maswali kutoka kwa vipindi, pamoja na zawadi kwa washiriki.' },
          { time: '5:20–5:30 PM · Kufunga', speaker: 'Father Mo & wawasilishaji', title: 'Kufunga na picha ya pamoja', description: 'Tafakari za mwisho na picha ya pamoja kuadhimisha mwisho wa masterclass.' }
        ]
      },
      faq: {
        title: 'Maswali tunayoulizwa mara nyingi',
        items: [
          { question: 'Nawezaje kujisajili?', answer: 'Tumia kitufe cha kuhifadhi nafasi kilicho juu ili kuhifadhi siti yako. Baada ya kutuma taarifa zako, utaendelea na malipo na kupokea uthibitisho.' },
          { question: 'Je naweza kuja na rafiki?', answer: 'Ndio, unaweza kumlipia rafiki yako na ukaja nae kwenye darasa' },
          { question: 'Je, tukio ni la wanaoanza?', answer: 'Ndiyo. Tukio hili limetengenezwa kuwa la vitendo na la kueleweka kwa watu wenye uelewa mdogo wa blockchain.' },
        ]
      },
      footer: {
        heading: 'Kuwa Karibu Nasi',
        emailLabel: 'Weka Barua Pepe Yako Hapa *',
        subscribePlaceholder: 'Weka barua pepe yako hapa',
        subscribe: 'Jiandikishe',
        thanks: 'Asante kwa kujiandikisha!',
        subscribeCheckbox: 'Ndiyo, niandikishe kwa jarida lako.',
        contact: 'Wasiliana',
        rights: '© {year} {name}. Haki zote zimehifadhiwa.',
        powered: 'Inaendeshwa na',
        organiser: 'Inawasilishwa na DienAcademy',
        colophon: 'Imeandaliwa na DienAcademy.',
        legal: {
          privacy: 'Sera ya Faragha',
          terms: 'Masharti na Vigezo',
        },
      },
    },
    event: {
      date: 'Tarehe: {date}',
      location: 'Mahali: {location}',
      priceLocal: 'Bei: {currency} {price}',
      priceCrypto: 'au {amount} {crypto} ({network})',
    },
    seats: {
      remaining: 'Nafasi zilizobaki: {count}',
      remainingLabel: 'Nafasi zilizobaki',
      soldOut: 'Zimeisha',
      held: '({held} zimehifadhiwa)',
      filled: '{filled} / {capacity}',
    },
    booking: {
      title: 'Hifadhi nafasi',
      formHeading: 'Weka maelezo yako ili kuhifadhi nafasi',
      attendeeHeading: 'Maelezo ya mshiriki',
      summaryHeading: 'Muhtasari wa oda',
      ticketLabel: 'Tiketi {number}',
      addTicket: 'Ongeza tiketi nyingine',
      removeTicket: 'Ondoa tiketi',
      maxTicketsNote: 'Hadi tiketi {max} kwa booking moja.',
      combinedTotal: 'Jumla kwa tiketi {count}: {currency} {amount}',
      fullName: 'Jina kamili',
      phoneNumber: 'Namba ya simu',
      email: 'Barua pepe',
      paymentMethod: 'Njia ya malipo',
      submit: 'Hifadhi nafasi',
      creating: 'Inahifadhi nafasi...',
      holdNote: 'Nafasi yako inahifadhiwa kwa dakika {holdMinutes} huku ukilipa.',
      resumeTitle: 'Una nafasi iliyohifadhiwa',
      resumeNote: 'Booking yako ya awali bado inatumika kwa dakika {minutes}.',
      resumePayment: 'Endelea na malipo',
      startOver: 'Anza upya',
      errors: {
        required: '{field} inahitajika',
        invalidEmail: 'Tafadhali weka barua pepe sahihi',
        invalidPhone: 'Tafadhali weka namba sahihi ya simu',
        nameTooShort: 'Jina lazima liwe na angalau herufi 2',
        nameTooLong: 'Jina lazima lisiwe zaidi ya herufi 120',
        maxTickets: 'Unaweza kuweka hadi tiketi {max} kwa mara moja.',
        soldOut: 'Samahani, tiketi zimeisha.',
        generic: 'Kuna tatizo. Tafadhali jaribu tena.',
        turnstileRequired: 'Tafadhali kamilisha ukaguzi wa usalama ili kuendelea.',
        turnstileFailed: 'Ukaguzi wa usalama haukuweza kuthibitishwa. Tafadhali jaribu tena.',
        turnstileUnavailable:
          'Ukaguzi wa usalama haupatikani kwa muda. Tafadhali jaribu tena baadaye.',
      },
    },
    lookup: {
      title: 'Tafuta booking yako',
      description:
        'Weka namba ya kumbukumbu ya booking, barua pepe uliyotumia kujiandikisha, au namba ya simu yako ili kuona hali ya booking na kupakua tiketi yako.',
      searchLabel: 'Namba ya kumbukumbu, barua pepe, au namba ya simu',
      searchPlaceholder: 'mf. ABC123, mshiriki@example.com, +255712345678',
      search: 'Tafuta',
      bookingStatusLabel: 'Hali ya booking',
      paymentStatusLabel: 'Hali ya malipo',
      noPayment: 'Malipo hayajaanza',
      downloadTicket: 'Pakua tiketi yako',
      ticketDownloaded: 'tiketi imepakuliwa.',
      ticketReadyNote:
        'Nafasi yako imethibitishwa. Pakua tiketi yako sasa, au rudi kwenye ukurasa huu na namba yako ya kumbukumbu wakati wowote.',
      payNow: 'Endelea na malipo',
      noActionAvailable:
        'Booking hii haina hatua inayopatikana. Wasiliana na timu ya usaidizi.',
      bookingStatus: {
        pending: 'Inasubiri',
        confirmed: 'Imethibitishwa',
        cancelled: 'Imeghairiwa',
        expired: 'Imeisha',
      },
      paymentStatus: {
        initiating: 'Inaanzishwa',
        pending: 'Inasubiri',
        confirmed: 'Imethibitishwa',
        failed: 'Imeshindikana',
        expired: 'Imeisha',
      },
      errors: {
        invalidSearchValue: 'Weka namba ya kumbukumbu, barua pepe, au namba ya simu.',
        notFound:
          'Hakuna booking inayolingana na namba ya kumbukumbu, barua pepe, au namba ya simu hiyo.',
        multipleMatches:
          'Booking zaidi ya moja zinalingana na utafutaji huo. Ongeza maelezo zaidi au tumia namba ya kumbukumbu.',
        downloadFailed: 'Tiketi haikuweza kupakuliwa. Tafadhali jaribu tena.',
        paymentMethodRequired: 'Chagua njia ya malipo ili kuendelea.',
        soldOut: 'Tukio limejaa, hivyo booking hii haiwezi kufufuliwa.',
        cannotPayCurrentStatus: 'Booking hii haiwezi kulipwa tena kutoka hapa.',
        paymentPreparationFailed: 'Malipo hayakuweza kutayarishwa. Tafadhali jaribu tena.',
      },
    },
    payment: {
      title: 'Malipo',
      confirmedNotice:
        'Malipo yako yamethibitishwa. Tiketi yako imetumwa kwa barua pepe — angalia inbox na spam.',
      timeRemaining: 'Muda uliobaki wa kulipa',
      attendeeLabel: 'Mshiriki',
      bookingReferenceLabel: 'Namba ya kumbukumbu',
      ticketsLabel: 'Tiketi zako',
      instantPayment: 'Malipo ya Papo Hapo',
      usdt: '{crypto} kwenye {network} (Crypto)',
      comingSoon: 'Inakuja hivi karibuni',
      azampesaInstructions:
        'Utapokea taarifa kwenye simu yako. Idhibitisha malipo ya {currency} {price}.',
      azampesaPhoneNumber: 'Namba ya simu kwa taarifa ya malipo',
      sendStkPrompt: 'Tuma taarifa ya malipo',
      azampesaWaiting: 'Inasubiri uthibitisho wa malipo kwenye simu yako...',
      usdtInstructions:
        'Tuma {amount} {crypto} kupitia Network ya {network}.',
      usdtWallet: 'Tuma kwenda ({network})',
      usdtAmount: 'Kiasi',
      networkLabel: 'Network: {network}',
      copyAddress: 'Nakili anwani',
      addressCopied: 'Anwani imenakiliwa!',
      copyLipaNambaNumber: 'Nakili namba ya Lipa Namba',
      lipaNambaNumberCopied: 'Namba ya Lipa Namba imenakiliwa!',
      lipaNambaCopyFailed:
        'Imeshindikana kunakili namba ya Lipa Namba. Tafadhali inakili mwenyewe.',
      automaticCheck:
        'Baada ya uhamisho wako kuthibitishwa, tiketi yako itatumwa kwa barua pepe ndani ya saa moja. Unaweza kufunga ukurasa huu.',
      depositQrAlt: 'QR code yenye anwani ya pochi ya malipo',
      lipanamba: 'Lipa Namba (Malipo kwa Simu)',
      lipanambaInstructions:
        'Lipa {price} {currency} kwa Lipa Namba {lipaNambaNumber} ({lipaNambaAccountName}), kisha gusa Thibitisha malipo ili upload risiti. Timu yetu itakagua risiti na kutumia tiketi yako kwa barua pepe ndani ya saa moja.',
      lipanambaNumberLabel: 'Namba ya Lipa Namba',
      lipanambaAccountLabel: 'Jina la akaunti',
      lipanambaAmountLabel: 'Kiasi cha kulipa',
      lipaNambaScanPrompt: 'Scan QR code kulipa kwa Tigo Pesa',
      lipaNambaQrAlt: 'QR code ya Tigo Pesa kwa malipo ya Lipa Namba ya DienAcademy',
      lipanambaReceiptLabel: 'Risiti ya malipo',
      lipanambaReceiptHelp: 'Upload PDF au picha ya risiti (isizidi 4 MB).',
      lipanambaChooseReceipt: 'Chagua faili ya risiti',
      lipanambaUploadReceipt: 'Upload risiti',
      lipanambaUploadingReceipt: 'Ina-upload risiti...',
      lipanambaReceiptMissing: 'Chagua faili ya risiti kabla ya upload.',
      lipanambaReceiptAwaitingReview:
        'Risiti yako imepokelewa. Timu yetu itaikagua na kutumia tiketi yako kwa barua pepe ndani ya saa moja. Unaweza kufunga ukurasa huu.',
      lipanambaReceiptRejected:
        'Risiti ya awali haikukubaliwa. Tafadhali upload risiti iliyo wazi ya malipo.',
      lipanambaSeatHoldUnavailable:
        'Risiti imepokelewa, lakini tukio limejaa kwa sasa hivyo nafasi yako haikuweza kuhifadhiwa kwa ukaguzi. Tafadhali wasiliana na timu ya usaidizi kabla ya kulipa tena.',
      lipanambaReceiptTooLarge: 'Risiti isizidi 4 MB.',
      lipanambaReceiptInvalidType: 'Upload risiti ya PDF, JPEG, PNG, au WebP.',
      confirmPaymentButton: 'Nimefanya malipo',
      confirmPageTitle: 'Thibitisha malipo yako',
      confirmPageLede: 'Upload risiti ya malipo au subiri tuthibitishe malipo yako.',
      confirmReceiptPrompt:
        'Umelipa {currency} {price}? Upload risiti ya malipo ili tuthibitishe nafasi yako.',
      waitingForBlockchainConfirmation:
        'Inasubiri malipo yako ya {crypto} kwenye {network}. Ukurasa huu unajisasisha.',
      blockchainTransferObserved:
        'Tumeona uhamisho wa {amount} {crypto} na tunasubiri uthibitisho wake.',
      confirmedTicketNote:
        'Nafasi yako imethibitishwa. Pakua tiketi yako sasa, au angalia inbox yako.',
      ticketNotReadyYet:
        'Malipo yako yamethibitishwa. Tiketi yako itaonekana hapa mara nafasi inapothibitishwa — onyesha upya baada ya muda mfupi.',
      downloadTicket: 'Pakua tiketi yako',
      downloadTicketFailed: 'Tiketi haikuweza kupakuliwa. Tafadhali jaribu tena.',
      backToPaymentInstructions: 'Rudi kwenye maelekezo ya malipo',
      bookAgain: 'Book tena',
      paymentFailed: 'Malipo haya hayakukamilika. Tafadhali book tena.',
      statusExpired: 'Nafasi yako imeisha. Tafadhali book tena.',
      expired: 'Nafasi yako imeisha. Tafadhali book tena.',
      genericError: 'Malipo hayakukamilika. Tafadhali jaribu tena.',
    },
    success: {
      title: 'Booking imethibitishwa',
      notConfirmedTitle: 'Booking haijathibitishwa bado',
      notConfirmedMessage:
        'Booking hii haijathibitishwa. Fungua utafutaji wa booking kuangalia hali yake au endelea na malipo.',
      checkGlyph: '✓',
      message: 'Nafasi yako imehifadhiwa na tiketi yako inatayarishwa.',
      reference: 'Namba ya kumbukumbu',
      attendee: 'Mshiriki',
      downloading: 'Inatayarisha tiketi yako…',
      downloadTicket: 'Pakua tiketi yako',
      downloadFailed: 'Imeshindikana kupakua tiketi. Tafadhali jaribu tena.',
      ticketNote:
        'Tiketi yako yenye QR code iko tayari hapa chini. Hifadhi namba yako ya kumbukumbu ili kuipata tena.',
      supportHeading: 'Unahitaji msaada?',
      supportText: 'Wasiliana na timu ya usaidizi kuhusu booking yako.',
      findBooking: 'Tafuta booking hii baadaye',
      backHome: 'Rudi nyumbani',
    },
    footerNote: {
      support: 'Msaada: {email}',
    },
    loadingStates: {
      loadingEvent: 'Inatayarisha taarifa za tukio…',
      loadingPayment: 'Inatayarisha karatasi ya malipo…',
      loadingQr: 'Inachora msimbo wa amana…',
      loadingWallet: 'Inapata anwani ya pochi…',
      sendingStkPrompt: 'Inatuma taarifa…',
      creatingBooking: 'Inahifadhi nafasi yako…',
      searchingBooking: 'Inatafuta kwenye daftari…',
      preparingPayment: 'Inaandaa malipo…',
      downloadingTicket: 'Inatayarisha tiketi yako…',
      uploadingReceipt: 'Ina-upload risiti…',
      subscribing: 'Inaongeza jina lako…',
      loadingAttendee: 'Inasoma taarifa ya mshiriki…',
      securityCheck: 'Inaandaa ukaguzi wa usalama…',
    },
    notFound: {
      eyebrow: 'Notisi ya kumbukumbu',
      codeLabel: 'Hitilafu 404',
      heading: 'Ukurasa huu haupo kwenye kumbukumbu.',
      body: 'Anwani uliyofuata haihusiani na ukurasa wa darasa hili. Tukio lenyewe bado liko wazi, na daftari la nafasi liko salama.',
      primary: 'Rudi kwenye darasa',
      secondary: 'Tafuta nafasi',
      tertiary: 'Utawala',
      docketLabel: 'Ukaguzi wa kumbukumbu',
      docketSerial: 'Kumb. 404',
      requestedAddress: 'Anwani iliyoombwa',
      statusLabel: 'Hali',
      statusValue: 'Haipo',
      eventLabel: 'Tukio',
      dateLabel: 'Tarehe',
      supportNote: 'Ikiwa ulifuata kiungo kutoka kwetu, andikia timu ya tukio kwa',
      sealText: 'DienAcademy',
    },
    loading: 'Inapakia...',
  },
};

export function getTranslation(language, key) {
  const keys = key.split('.');
  let value = translations[language] ?? translations[DEFAULT_LANGUAGE];
  for (const part of keys) {
    value = value?.[part];
  }
  return value ?? key;
}

export function translate(language, key, params = {}) {
  let template = getTranslation(language, key);
  for (const [placeholder, replacement] of Object.entries(params)) {
    template = template.replace(`{${placeholder}}`, replacement);
  }
  return template;
}
