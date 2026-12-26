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
        titleOne: 'Build the future with',
        titleTwo: 'Blockchain',
        titleLead: 'Build the future',
        titleConnector: 'with',
        subtitle:
          '{name} is a practical learning experience for founders, operators, and curious builders who want to understand how blockchain is changing business and technology.',
        cta: 'Reserve your seat',
        secondary: 'Explore agenda',
        viewProgramme: 'View the programme',
        days: 'Days',
        seats: 'Seats',
        factDate: 'Date',
        factVenue: 'Venue',
        factAdmission: 'Admission',
        format: 'One day · In person',
        sessionFormat: 'Single session day',
        passLabel: 'Admission pass',
        passStub: 'Admit one',
        passSerial: 'Serial',
        raiseCue: 'Raise the next course',
        raisedCue: 'Your ring is raised',
        raisedStep: '04',
        raisedCourse: 'Your seat',
      },
      ledger: {
        label: 'Admission ledger',
        live: 'Live',
        remaining: 'Seats remaining',
        confirmed: '{count} confirmed',
        held: '{count} held',
        open: '{count} open',
        soldOut: 'All {capacity} seats are taken',
        reading: 'Reading the ledger…',
        unavailable: 'Live seat availability is momentarily unavailable.',
      },
      gallery: {
        label: 'Scenes from the masterclass',
        photographAlt: 'Masterclass session photograph {index}',
      },
      record: {
        heading: 'The academy in numbers',
        note: 'A record of the masterclass series to date.',
      },
      programme: {
        session: 'Session',
      },
      admission: {
        heading: 'Admission',
        regular: 'Regular admission',
        includesHeading: 'Included with your seat',
        includes: [
          'Access to every session on the day',
          'Workshop content and guided exercises',
          'The learning materials shared during the masterclass',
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
      closing: {
        heading: 'Take your seat.',
        body: 'One day of practical teaching. A limited room of 150. Reserve your place in the next minute.',
        meta: '28 November 2026 · Dodoma, Tanzania',
      },
      about: {
        sectionTitle: 'About this {name}',
        heading: 'A vibrant space for learners',
        bodyOne:
          'This is a hands-on event built around people who teach from real engagement.',
        bodyTwo:
          'Our mission is to make the Blockchain subject approachable and easily understandable.',
      },
      highlights: {
        title: 'A practical learning experience for ambitious builders',
        intro:
          '{name} brings together real examples, guided teaching, and strategic insight to help you move from curiosity to confident implementation.',
        items: [
          { icon: '01', title: 'Hands-on learning', description: 'Work through real blockchain concepts with step-by-step explanations and practical examples.' },
          { icon: '02', title: 'Expert guidance', description: 'Learn from practitioners who explain the technology in clear, accessible language.' },
          { icon: '03', title: 'Career acceleration', description: 'Understand the opportunities, risks, and decisions that matter in today\'s digital economy.' },
          { icon: '04', title: 'Meaningful networking', description: 'Connect with entrepreneurs, students, and professionals who are building in the same space.' }
        ]
      },
      agenda: {
        title: 'One afternoon, from first principles to practice',
        intro: 'Seven sessions covering blockchain fundamentals, token utility, security, and a live challenge with the presenters.',
        items: [
          { time: '2:40–3:10 PM · 30 min', speaker: 'Trizy Magno', title: 'Understanding blockchain', description: 'What blockchain is and is not, how shared records, transparency and verification work, and why blockchain and cryptocurrency are two different concepts.' },
          { time: '3:10–3:30 PM · 20 min', speaker: 'Trizy Magno', title: 'Exploring opportunities through crypto', description: 'Digital tokens and their common functions, staking and blockchain-based economic participation. Not every blockchain application needs a token, and access does not guarantee profit.' },
          { time: '3:30–4:10 PM · 40 min', speaker: 'Trizy Magno', title: 'Case study: the INKRYPTUS ecosystem', description: 'The vision behind INKRYPTUS, the wallet ecosystem, the INKY token and how staking and participation work. Token utility does not guarantee investment returns.' },
          { time: '4:10–4:40 PM · 30 min', speaker: 'Charity Aron', title: 'Security and responsibility', description: 'Custodial and non-custodial wallets, private keys and recovery phrases, phishing and fake apps, device hygiene and transaction verification. Holding your own keys is not automatically safer.' },
          { time: '4:40–5:00 PM · Q&A', speaker: 'Father Mo', title: 'Open question and answer', description: 'Questions on blockchain, cryptocurrency, the INKRYPTUS ecosystem and digital asset security, moderated by Father Mo.' },
          { time: '5:00–5:20 PM · Challenge', speaker: 'Charity Aron & Trizy Magno', title: 'Audience challenge and giveaways', description: 'A friendly quiz built from the sessions, with giveaways for participants.' },
          { time: '5:20–5:30 PM · Closing', speaker: 'Father Mo & presenters', title: 'Closing and group photo', description: 'Final reflections with Father Mo and the presenters, and a group photograph to mark the end of the masterclass.' }
        ]
      },
      stats: {
        items: [
          { value: '150', label: 'Participants' },
          { value: '20', label: 'Experts' },
          { value: '10+', label: 'MasterClass' },
          { value: '1', label: 'Day' }
        ]
      },
      sponsors: {
        label: 'Sponsored by',
        items: ['Inkryptus']
      },
      faq: {
        title: 'Questions we hear most often',
        items: [
          { question: 'How do I register for the event?', answer: 'Use the booking button above to reserve your seat. Once your details are submitted, you can continue to payment and receive your confirmation.' },
          { question: 'What is included in the ticket?', answer: 'Your ticket includes access to the event sessions, workshop content, and the learning materials shared during the masterclass.' },
          { question: 'Is the event beginner-friendly?', answer: 'Yes. The session is designed to be practical and approachable for people with little or no prior blockchain experience.' },
          { question: 'Will there be on-site registration?', answer: 'On-site registration is subject to availability. We recommend reserving early to secure your place before the event is full.' }
        ]
      },
      newsletter: {
        sectionTitle: 'Stay Connected',
        message: 'Subscribe for updates on dates, seating and announcements.',
      },
      footer: {
        heading: 'Stay Connected with Us',
        emailLabel: 'Enter Your Email Here *',
        subscribePlaceholder: 'Enter your email here',
        subscribe: 'Subscribe',
        thanks: 'Thanks for subscribing!',
        subscribeCheckbox: 'Yes, subscribe me to your newsletter.',
        contact: 'Contact',
        addressLine1: '{location}',
        addressLine2: '{addressLine2}',
        rights: '© {year} {name}. All rights reserved.',
        powered: 'Powered by',
        organiser: 'Presented by DienAcademy',
        colophon: 'Set in Bodoni Moda, Archivo and DM Mono.',
        legalHeading: 'Legal',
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
        titleOne: 'Jenga mustakabali kwa',
        titleTwo: 'Blockchain',
        titleLead: 'Jenga mustakabali',
        titleConnector: 'kwa',
        subtitle:
          '{name} ni mafunzo ya vitendo kwa waanzilishi, watendaji, na wanaotaka kujenga uelewa wa jinsi blockchain inavyobadilisha biashara na teknolojia.',
        cta: 'Hifadhi nafasi yako',
        secondary: 'Angalia ratiba',
        viewProgramme: 'Tazama ratiba',
        days: 'Siku',
        seats: 'Nafasi',
        factDate: 'Tarehe',
        factVenue: 'Mahali',
        factAdmission: 'Kiingilio',
        format: 'Siku moja · Ana kwa ana',
        sessionFormat: 'Kipindi cha siku moja',
        passLabel: 'Karatasi ya kiingilio',
        passStub: 'Ingia mtu mmoja',
        passSerial: 'Namba',
        raiseCue: 'Onua kozi inayofuata',
        raisedCue: 'Pete yako imeinuliwa',
        raisedStep: '04',
        raisedCourse: 'Nafasi yako',
      },
      ledger: {
        label: 'Daftari la nafasi',
        live: 'Moja kwa moja',
        remaining: 'Nafasi zilizobaki',
        confirmed: '{count} zimehakikishwa',
        held: '{count} zimehifadhiwa',
        open: '{count} ziko wazi',
        soldOut: 'Nafasi zote {capacity} zimechukuliwa',
        reading: 'Inasoma daftari…',
        unavailable: 'Taarifa ya nafasi haipatikani kwa muda.',
      },
      gallery: {
        label: 'Picha kutoka kwenye masterclass',
        photographAlt: 'Picha ya kikao cha masterclass {index}',
      },
      record: {
        heading: 'Taaluma kwa nambari',
        note: 'Kumbukumbu ya mfululizo wa masterclass hadi sasa.',
      },
      programme: {
        session: 'Kipindi',
      },
      admission: {
        heading: 'Kiingilio',
        regular: 'Kiingilio cha kawaida',
        includesHeading: 'Kinachojumuishwa na nafasi yako',
        includes: [
          'Ufikiaji wa vipindi vyote vya siku',
          'Maudhui ya warsha na mazoezi yanayoongozwa',
          'Nyenzo za kujifunzia zilizoshirikiwa wakati wa masterclass',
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
      closing: {
        heading: 'Chukua nafasi yako.',
        body: 'Siku moja ya mafunzo ya vitendo. Chumba kidogo cha watu 150. Hifadhi nafasi yako ndani ya dakika ijayo.',
        meta: '28 Novemba 2026 · Dodoma, Tanzania',
      },
      highlights: {
        title: 'Mafunzo ya vitendo kwa waanzilishi wenye azma',
        intro:
          '{name} inakuja na mifano halisi, maelekezo ya vitendo, na maarifa ya kimkakati ili kukuwezesha kuhamia kutoka kwa udadisi hadi utekelezaji wa kujitolea.',
        items: [
          { icon: '01', title: 'Mafunzo ya vitendo', description: 'Fanya mazoezi ya dhana za blockchain kwa hatua kwa hatua na mifano ya matumizi ya kweli.' },
          { icon: '02', title: 'Mwongozo wa wataalamu', description: 'Jifunze kutoka kwa watendaji wanaoeleza teknolojia kwa lugha ya wazi na inayofikika.' },
          { icon: '03', title: 'Kuongeza kipato', description: 'Elewa fursa, hatari, na maamuzi yanayoathiri uchumi wa kidijitali wa leo.' },
          { icon: '04', title: 'Mtandao wa maana', description: 'Ungana na wajasiriamali, wanafunzi, na wataalamu wanaofanya kazi katika eneo sawa.' }
        ]
      },
      agenda: {
        title: 'Mchana mmoja, kutoka misingi hadi vitendo',
        intro: 'Vipindi saba vinavyohusu misingi ya blockchain, matumizi ya tokeni, usalama, na changamoto ya moja kwa moja na wawasilishaji.',
        items: [
          { time: '2:40–3:10 PM · dakika 30', speaker: 'Trizy Magno', title: 'Kuelewa blockchain', description: 'Blockchain ni nini na si nini, jinsi kumbukumbu za pamoja, uwazi na uthibitishaji hufanya kazi, na kwa nini blockchain na cryptocurrency ni dhana mbili tofauti.' },
          { time: '3:10–3:30 PM · dakika 20', speaker: 'Trizy Magno', title: 'Kuchunguza fursa kupitia crypto', description: 'Tokeni za kidijitali na kazi zake, staking na ushiriki wa kiuchumi kupitia blockchain. Si kila matumizi ya blockchain yanahitaji tokeni, na upatikanaji hauhakikishi faida.' },
          { time: '3:30–4:10 PM · dakika 40', speaker: 'Trizy Magno', title: 'Uchunguzi wa kesi: mfumo wa INKRYPTUS', description: 'Dira ya INKRYPTUS, mfumo wa pochi, tokeni ya INKY na jinsi staking na ushiriki hufanya kazi. Matumizi ya tokeni hayahakikishi faida ya uwekezaji.' },
          { time: '4:10–4:40 PM · dakika 30', speaker: 'Charity Aron', title: 'Usalama na uwajibikaji', description: 'Pochi zinazosimamiwa na zisizosimamiwa, funguo za faragha na maneno ya kurejesha, utapeli na programu za uongo, usafi wa kifaa na ukaguzi wa miamala. Kukaa na funguo zako si salama zaidi kiotomatiki.' },
          { time: '4:40–5:00 PM · Maswali', speaker: 'Father Mo', title: 'Maswali na majibu ya wazi', description: 'Maswali kuhusu blockchain, cryptocurrency, mfumo wa INKRYPTUS na usalama wa mali za kidijitali, yakiongozwa na Father Mo.' },
          { time: '5:00–5:20 PM · Changamoto', speaker: 'Charity Aron & Trizy Magno', title: 'Changamoto kwa hadhira na zawadi', description: 'Mashindano rafiki ya maswali kutoka kwa vipindi, pamoja na zawadi kwa washiriki.' },
          { time: '5:20–5:30 PM · Kufunga', speaker: 'Father Mo & wawasilishaji', title: 'Kufunga na picha ya pamoja', description: 'Tafakari za mwisho pamoja na Father Mo na wawasilishaji, na picha ya pamoja kuadhimisha mwisho wa masterclass.' }
        ]
      },
      stats: {
        items: [
          { value: '150', label: 'Washiriki' },
          { value: '20', label: 'Wataalamu' },
          { value: '10+', label: 'MasterClass' },
          { value: '1', label: 'Siku' }
        ]
      },
      sponsors: {
        label: 'Imedhaminiwa na',
        items: ['Inkryptus']
      },
      faq: {
        title: 'Maswali tunayoambiwa mara nyingi',
        items: [
          { question: 'Naweza kujisajili vipi kwa tukio?', answer: 'Tumia kitufe cha kuhifadhi nafasi kilicho juu ili kuhifadhi sehemu yako. Baada ya kutuma maelezo yako, utaendelea na malipo na kupokea uthibitisho.' },
          { question: 'Kitu gani kinajumuishwa kwenye tikiti?', answer: 'Tikiti yako inajumuisha ufikiaji wa vipindi vya tukio, mafunzo ya warsha, na nyenzo za kujifunzia zilizoshirikiwa wakati wa masterclass.' },
          { question: 'Je, tukio ni la wanaoanza?', answer: 'Ndiyo. Tukio hili limetengenezwa kuwa la vitendo na la kueleweka kwa watu wenye uelewa mdogo wa blockchain.' },
          { question: 'Je, kutakuwa na usajili kwenye tovuti?', answer: 'Usajili kwenye tovuti unategemea upatikanaji. Tunapendekeza kujiandikisha mapema ili uhakikishe sehemu yako kabla ya tukio kujazwa.' }
        ]
      },
      newsletter: {
        sectionTitle: 'Endelea Kuwa Karibu',
        message: 'Jiandikishe kwa taarifa za tarehe, nafasi na matangazo.',
      },
      footer: {
        heading: 'Kuwa Karibu Nasi',
        emailLabel: 'Weka Barua Pepe Yako Hapa *',
        subscribePlaceholder: 'Weka barua pepe yako hapa',
        subscribe: 'Jiandikishe',
        thanks: 'Asante kwa kujiandikisha!',
        subscribeCheckbox: 'Ndiyo, niandikishe kwa jarida lako.',
        contact: 'Wasiliana',
        addressLine1: '{location}',
        addressLine2: '{addressLine2}',
        rights: '© {year} {name}. Haki zote zimehifadhiwa.',
        powered: 'Inaendeshwa na',
        organiser: 'Inawasilishwa na DienAcademy',
        colophon: 'Imeandaliwa kwa Bodoni Moda, Archivo na DM Mono.',
        legalHeading: 'Sheria',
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
      ticketLabel: 'Tikiti {number}',
      addTicket: 'Ongeza tikiti nyingine',
      removeTicket: 'Ondoa tikiti',
      maxTicketsNote: 'Hadi tikiti {max} kwa booking moja.',
      combinedTotal: 'Jumla kwa tikiti {count}: {currency} {amount}',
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
        maxTickets: 'Unaweza kuweka hadi tikiti {max} kwa mara moja.',
        soldOut: 'Samahani, tikiti zimeisha.',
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
        'Weka namba ya kumbukumbu ya booking, barua pepe uliyotumia kujiandikisha, au namba ya simu yako ili kuona hali ya booking na kupakua tikiti yako.',
      searchLabel: 'Namba ya kumbukumbu, barua pepe, au namba ya simu',
      searchPlaceholder: 'mf. ABC123, mshiriki@example.com, +255712345678',
      search: 'Tafuta',
      bookingStatusLabel: 'Hali ya booking',
      paymentStatusLabel: 'Hali ya malipo',
      noPayment: 'Malipo hayajaanza',
      downloadTicket: 'Pakua tikiti yako',
      ticketDownloaded: 'Tikiti imepakuliwa.',
      ticketReadyNote:
        'Nafasi yako imethibitishwa. Pakua tikiti yako sasa, au rudi kwenye ukurasa huu na namba yako ya kumbukumbu wakati wowote.',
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
        downloadFailed: 'Tikiti haikuweza kupakuliwa. Tafadhali jaribu tena.',
        paymentMethodRequired: 'Chagua njia ya malipo ili kuendelea.',
        soldOut: 'Tukio limejaa, hivyo booking hii haiwezi kufufuliwa.',
        cannotPayCurrentStatus: 'Booking hii haiwezi kulipwa tena kutoka hapa.',
        paymentPreparationFailed: 'Malipo hayakuweza kutayarishwa. Tafadhali jaribu tena.',
      },
    },
    payment: {
      title: 'Malipo',
      confirmedNotice:
        'Malipo yako yamethibitishwa. Tikiti yako imetumwa kwa barua pepe — angalia inbox na spam.',
      timeRemaining: 'Muda uliobaki wa kulipa',
      attendeeLabel: 'Mshiriki',
      bookingReferenceLabel: 'Namba ya kumbukumbu',
      ticketsLabel: 'Tikiti zako',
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
        'Baada ya uhamisho wako kuthibitishwa, tikiti yako itatumwa kwa barua pepe ndani ya saa moja. Unaweza kufunga ukurasa huu.',
      depositQrAlt: 'QR code yenye anwani ya pochi ya malipo',
      lipanamba: 'Lipa Namba (Malipo kwa Simu)',
      lipanambaInstructions:
        'Lipa {price} {currency} kwa Lipa Namba {lipaNambaNumber} ({lipaNambaAccountName}), kisha gusa Thibitisha malipo ili upload risiti. Timu yetu itakagua risiti na kutumia tikiti yako kwa barua pepe ndani ya saa moja.',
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
        'Risiti yako imepokelewa. Timu yetu itaikagua na kutumia tikiti yako kwa barua pepe ndani ya saa moja. Unaweza kufunga ukurasa huu.',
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
        'Nafasi yako imethibitishwa. Pakua tikiti yako sasa, au angalia inbox yako.',
      ticketNotReadyYet:
        'Malipo yako yamethibitishwa. Tikiti yako itaonekana hapa mara nafasi inapothibitishwa — onyesha upya baada ya muda mfupi.',
      downloadTicket: 'Pakua tikiti yako',
      downloadTicketFailed: 'Tikiti haikuweza kupakuliwa. Tafadhali jaribu tena.',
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
      message: 'Nafasi yako imehifadhiwa na tikiti yako inatayarishwa.',
      reference: 'Namba ya kumbukumbu',
      attendee: 'Mshiriki',
      downloading: 'Inatayarisha tikiti yako…',
      downloadTicket: 'Pakua tikiti yako',
      downloadFailed: 'Imeshindikana kupakua tikiti. Tafadhali jaribu tena.',
      ticketNote:
        'Tikiti yako yenye QR code iko tayari hapa chini. Hifadhi namba yako ya kumbukumbu ili kuipata tena.',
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
      downloadingTicket: 'Inatayarisha tikiti yako…',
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
