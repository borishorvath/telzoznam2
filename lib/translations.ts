export type Language = "en" | "sk"

export interface Translations {
  // Header
  home: string
  howItWorks: string
  contact: string
  admin: string

  // Hero
  heroTitle: string
  heroSubtitle: string

  // Steps
  stepsHeading: string
  step1Title: string
  step1Description: string
  step2Title: string
  step2Description: string
  step3Title: string
  step3Description: string

  // Form
  formTitle: string
  formDescription: string
  phoneLabel: string
  phonePlaceholder: string
  emailLabel: string
  emailPlaceholder: string
  submitButton: string

  // Info Box
  infoTitle: string
  infoDescription: string
  trustBadge: string
  fastSearch: string
  reliableSources: string
  secureData: string

  // Dialog
  dialogTitle: string
  dialogDescription: string
  phoneNumber: string
  email: string
  price: string
  importantNote: string
  paymentNote: string
  instructionsNote: string
  cancel: string
  confirm: string

  // Footer
  footerDescription: string
  service: string
  pricing: string
  faq: string
  support: string
  contactUs: string
  helpCenter: string
  reportIssue: string
  legal: string
  privacyPolicy: string
  termsOfService: string
  cookiePolicy: string
  copyright: string

  // Searching
  searchingTitle: string
  searchingSubtitle: string
  searchingStep1: string
  searchingStep2: string
  searchingStep3: string
  searchingStep4: string
  searchingProgress: string
  ownerFound: string
  ownerNotFound: string
  notFoundMessage: string
  tryAgain: string
  proceedToPayment: string

  // Payment Instructions
  paymentTitle: string
  paymentSubtitle: string
  creditCardTitle: string
  creditCardDescription: string
  creditCardPrice: string
  creditCardButton: string
  smsTitle: string
  smsDescription: string
  smsInstructions: string
  smsNumber: string
  smsPrice: string
  smsNote: string
  backToForm: string
  orderDetails: string
  processingNote: string

  // Thank You Page
  thankYouTitle: string
  thankYouSubtitle: string
  paymentConfirmed: string
  paymentAmount: string
  emailSentTitle: string
  emailSentMessage: string
  checkEmailNote: string
  orderNumber: string
  transactionId: string
  estimatedDelivery: string
  deliveryTime: string
  supportNote: string
  newSearch: string
  downloadReceipt: string

  // Admin Section
  adminTitle: string
  adminSubtitle: string
  ownersTab: string
  transactionsTab: string
  addOwner: string
  editOwner: string
  deleteOwner: string
  firstName: string
  lastName: string
  company: string
  createdAt: string
  updatedAt: string
  actions: string
  save: string
  delete: string
  edit: string
  view: string
  filter: string
  clearFilters: string
  search: string
  export: string

  // Transaction fields
  amount: string
  status: string
  paymentMethod: string
  completedAt: string
  pending: string
  completed: string
  failed: string
  card: string
  sms: string

  // Filters
  filterByDate: string
  filterByStatus: string
  filterByPayment: string
  dateFrom: string
  dateTo: string
  allStatuses: string
  allPaymentMethods: string

  // Messages
  ownerAdded: string
  ownerUpdated: string
  ownerDeleted: string
  confirmDelete: string
  noRecords: string
  totalRecords: string

  // Form validation
  required: string
  invalidPhone: string
  invalidEmail: string
  
  // Email tooltip
  whyEmailQuestion: string
  whyEmailAnswer: string

  importData: string
  exportData: string
  importSuccess: string
  exportSuccess: string

  // Testimonials
  testimonialsTitle: string
  testimonialsSubtitle: string
  testimonial1Name: string
  testimonial1Role: string
  testimonial1Text: string
  testimonial2Name: string
  testimonial2Role: string
  testimonial2Text: string
  testimonial3Name: string
  testimonial3Role: string
  testimonial3Text: string
  testimonial4Name: string
  testimonial4Role: string
  testimonial4Text: string
  testimonial5Name: string
  testimonial5Role: string
  testimonial5Text: string
  testimonial6Name: string
  testimonial6Role: string
  testimonial6Text: string
}

export const translations: Record<Language, Translations> = {
  en: {
    // Header
    home: "Home",
    howItWorks: "How it works",
    contact: "Contact",
    admin: "Admin",

    // Hero
    heroTitle: "We will find out who it belongs to",
    heroSubtitle: "Discover the real name behind any phone number in just 3 simple steps",

    // Steps
    stepsHeading: "Unknown number? Find out who called — instantly.",
    step1Title: "1. Submit your order",
    step1Description:
      "Within 2 minutes, you'll get the caller's name, company, or other public information.",
    step2Title: "2. We will find out the owner's name",
    step2Description: "We will send you an email when we find the name (including payment instructions)",
    step3Title: "3. Pay via SMS",
    step3Description:
      "Payment is made by sending one SMS (worth €4.90) - after sending the SMS, you will immediately receive the name of the owner of the phone number by email",

    // Form
    formTitle: "Find Phone Owner",
    formDescription: "Enter the phone number and your email address",
    phoneLabel: "Phone Number",
    phonePlaceholder: "+1 (555) 123-4567",
    emailLabel: "Email Address",
    emailPlaceholder: "your@email.com",
    submitButton: "Find Owner Name",

    // Info Box
    infoTitle: "Fast & Reliable Search",
    infoDescription:
      "In just a few seconds, we will find the full name of the phone number owner. We search through dozens of public sources. Fast and reliable.",
    trustBadge: "Thousands of customers trust us",
    fastSearch: "Fast Search",
    reliableSources: "Reliable Sources",
    secureData: "Secure Data",

    // Dialog
    dialogTitle: "Order Summary",
    dialogDescription: "Please review your order details",
    phoneNumber: "Phone Number:",
    email: "Email:",
    price: "Price:",
    importantNote: "Important:",
    paymentNote: "Payment is required before receiving the owner's name.",
    instructionsNote: "You will receive payment instructions via email, then pay by SMS to get the results.",
    cancel: "Cancel",
    confirm: "Confirm Order",

    // Footer
    footerDescription: "Professional phone number lookup service with fast and accurate results.",
    service: "Service",
    pricing: "Pricing",
    faq: "FAQ",
    support: "Support",
    contactUs: "Contact Us",
    helpCenter: "Help Center",
    reportIssue: "Report Issue",
    legal: "Legal",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    cookiePolicy: "Cookie Policy",
    copyright: "© 2025 PhoneFinder. All rights reserved.",

    // Searching
    searchingTitle: "Searching Database",
    searchingSubtitle: "We are looking for the owner of this phone number",
    searchingStep1: "Connecting to database...",
    searchingStep2: "Searching through records...",
    searchingStep3: "Verifying information...",
    searchingStep4: "Search completed",
    searchingProgress: "This may take up to 2 minutes",
    ownerFound: "Great! We found the owner of this number",
    ownerNotFound: "Sorry, we couldn't find the owner of this number",
    notFoundMessage: "This phone number is not in our database. Please try a different number.",
    tryAgain: "Try Another Number",
    proceedToPayment: "Proceed to Payment",

    // Payment Instructions
    paymentTitle: "Payment Instructions",
    paymentSubtitle: "Choose your preferred payment method to receive the phone owner's name",
    creditCardTitle: "Credit Card Payment",
    creditCardDescription: "Pay securely with your credit or debit card",
    creditCardPrice: "€4.90",
    creditCardButton: "Pay with Card",
    smsTitle: "SMS Payment",
    smsDescription: "Send an SMS to complete your payment",
    smsInstructions: "Send SMS with text 'PHONE' to number:",
    smsNumber: "+421 7777",
    smsPrice: "Cost: €4.90 (standard SMS rates apply)",
    smsNote: "After sending the SMS, you will receive the phone owner's name within 5 minutes via email.",
    backToForm: "Back to Form",
    orderDetails: "Order Details",
    processingNote:
      "Your request is being processed. You will receive the results via email once payment is confirmed.",

    // Thank You Page
    thankYouTitle: "Payment Successful!",
    thankYouSubtitle: "Thank you for your payment. Your order has been processed successfully.",
    paymentConfirmed: "Payment Confirmed",
    paymentAmount: "Amount Paid: €4.90",
    emailSentTitle: "Email Notification",
    emailSentMessage: "We will send the phone owner's name to your email address within the next 5 minutes.",
    checkEmailNote: "Please check your email inbox (and spam folder) for the results.",
    orderNumber: "Order Number:",
    transactionId: "Transaction ID:",
    estimatedDelivery: "Estimated Delivery:",
    deliveryTime: "Within 5 minutes",
    supportNote: "If you don't receive the email within 10 minutes, please contact our support team.",
    newSearch: "Start New Search",
    downloadReceipt: "Download Receipt",

    // Admin Section
    adminTitle: "Admin Dashboard",
    adminSubtitle: "Manage phone owners and transactions",
    ownersTab: "Phone Owners",
    transactionsTab: "Transactions",
    addOwner: "Add Owner",
    editOwner: "Edit Owner",
    deleteOwner: "Delete Owner",
    firstName: "First Name",
    lastName: "Last Name",
    company: "Company",
    createdAt: "Created",
    updatedAt: "Updated",
    actions: "Actions",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    view: "View",
    filter: "Filter",
    clearFilters: "Clear Filters",
    search: "Search",
    export: "Export",

    // Transaction fields
    amount: "Amount",
    status: "Status",
    paymentMethod: "Payment Method",
    completedAt: "Completed",
    pending: "Pending",
    completed: "Completed",
    failed: "Failed",
    card: "Card",
    sms: "SMS",

    // Filters
    filterByDate: "Filter by Date",
    filterByStatus: "Filter by Status",
    filterByPayment: "Filter by Payment Method",
    dateFrom: "From Date",
    dateTo: "To Date",
    allStatuses: "All Statuses",
    allPaymentMethods: "All Payment Methods",

    // Messages
    ownerAdded: "Owner added successfully",
    ownerUpdated: "Owner updated successfully",
    ownerDeleted: "Owner deleted successfully",
    confirmDelete: "Are you sure you want to delete this record?",
    noRecords: "No records found",
    totalRecords: "Total Records",

    // Form validation
    required: "This field is required",
    invalidPhone: "Invalid phone number format",
    invalidEmail: "Invalid email format",
    
    // Email tooltip
    whyEmailQuestion: "Why do we need your email?",
    whyEmailAnswer: "We will send the name of the owner of the phone number you are looking for to this email address, as well as information about the order status.",

    importData: "Import Data",
    exportData: "Export CSV",
    importSuccess: "Data imported successfully",
    exportSuccess: "Data exported successfully",

    // Testimonials
    testimonialsTitle: "What Our Users Say",
    testimonialsSubtitle: "Thousands of satisfied customers trust our service",
    testimonial1Name: "Sarah Johnson",
    testimonial1Role: "Small Business Owner",
    testimonial1Text:
      "I was receiving calls from an unknown number for weeks. Within minutes of using PhoneFinder, I discovered who it was. Quick, easy, and worth every penny!",
    testimonial2Name: "Michael Chen",
    testimonial2Role: "Marketing Manager",
    testimonial2Text:
      "The service is incredibly fast and reliable. I needed to verify a business contact, and the results were delivered exactly as promised. Highly recommend!",
    testimonial3Name: "Emma Williams",
    testimonial3Role: "Freelance Consultant",
    testimonial3Text:
      "I was skeptical at first, but PhoneFinder exceeded my expectations. The payment process was secure, and I received accurate information within minutes.",
    testimonial4Name: "David Martinez",
    testimonial4Role: "Real Estate Agent",
    testimonial4Text:
      "As a realtor, I often need to verify client information. This service has become an essential tool for my business. Fast, accurate, and professional.",
    testimonial5Name: "Lisa Anderson",
    testimonial5Role: "Customer",
    testimonial5Text:
      "Amazing service! I found out who was calling me from an unknown number in just a few minutes. The whole process was seamless and secure.",
    testimonial6Name: "James Thompson",
    testimonial6Role: "IT Professional",
    testimonial6Text:
      "I've used several similar services, but PhoneFinder is by far the best. Quick results, fair pricing, and excellent customer support.",
  },
  sk: {
    // Header
    home: "Domov",
    howItWorks: "Ako to funguje",
    contact: "Kontakt",
    admin: "Admin",

    // Hero
    heroTitle: "Neznáme číslo? Zisti, kto ti volal – okamžite.",
    heroSubtitle: "Odhaľ skutočné meno volajúceho z akéhokoľvek čísla – rýchlo, spoľahlivo a anonymne.",

    // Steps
    stepsHeading: "Do 2 minút dostaneš meno, firmu alebo iné verejné údaje o volajúcom.",
    step1Title: "Odošli svoju objednávku",
    step1Description: "Do 2 minút dostaneš meno, firmu alebo iné verejné údaje o volajúcom.",
     step2Title: "My zistíme meno majiteľa",
    step2Description: "Starostlivo prehľadáme desiatky verejných zdrojov, aby sme zistili skutočné meno majiteľa telefónneho čísla.",
    step3Title: "Zaplať kartou alebo cez SMS",
    step3Description:
      "Platbu v hodnote 4,90 € môžeš vykonať buď kartou alebo cez SMS. Po zaplatení okamžite dostaneš meno majiteľa čísla e-mailom",

    // Form
    formTitle: "Zisti, kto volal",
    formDescription: "Zadaj telefónne číslo a svoju e-mailovú adresu",
    phoneLabel: "Telefónne číslo",
    phonePlaceholder: "+421905123456",
    emailLabel: "E-mailová adresa",
    emailPlaceholder: "vas@email.com",
    submitButton: "Nájsť meno majiteľa",

    // Info Box
    infoTitle: "Rýchle & Spoľahlivé vyhľadávanie",
    infoDescription:
      "Do 2 minút ti zistíme celé meno majiteľa hľadaného telefónneho čísla. Meno prehľadáme v desiatkach verejných zdrojov. Rýchlo a spoľahlivo.",
    trustBadge: "Dôveruje nám tisíce zákazníkov",
    fastSearch: "Rýchle vyhľadávanie",
    reliableSources: "Spoľahlivé zdroje",
    secureData: "Zabezpečené dáta",

    // Dialog
    dialogTitle: "Súhrn objednávky",
    dialogDescription: "Prosím, skontrolujte detaily svojej objednávky",
    phoneNumber: "Telefónne číslo:",
    email: "E-mail:",
    price: "Cena:",
    importantNote: "Dôležité:",
    paymentNote: "Platba je potrebná pred získaním mena majiteľa.",
    instructionsNote: "Môžete zaplatiť platobnou kartou, alebo cez SMS. Po zaplatení vám pošleme výsledky na váš email.",
    cancel: "Zrušiť",
    confirm: "Potvrdiť objednávku",

    // Footer
    footerDescription: "Profesionálna služba vyhľadávania telefónnych čísel s rýchlymi a presným výsledkami.",
    service: "Služba",
    pricing: "Cenník",
    faq: "Často kladené otázky",
    support: "Podpora",
    contactUs: "Kontaktujte nás",
    helpCenter: "Centrum pomoci",
    reportIssue: "Nahlásiť problém",
    legal: "Právne",
    privacyPolicy: "Zásady ochrany súkromia",
    termsOfService: "Podmienky služby",
    cookiePolicy: "Zásady cookies",
    copyright: "© 2025 PhoneFinder. Všetky práva vyhradené.",

    // Searching
    searchingTitle: "Prehľadávanie databázy",
    searchingSubtitle: "Hľadáme majiteľa tohto telefónneho čísla",
    searchingStep1: "Začíname hľadanie...",
    searchingStep2: "Prehľadávanie záznamov...",
    searchingStep3: "Overovanie informácií...",
    searchingStep4: "Prehľadávanie dokončené",
    searchingProgress: "Môže to trvať až 2 minúty",
    ownerFound: "Skvelé! Našli sme majiteľa tohto čísla",
    ownerNotFound: "Ľutujeme, nemohli sme nájsť majiteľa tohto čísla",
    notFoundMessage: "Toto telefónne číslo nie je v našej databáze. Skúste iné číslo.",
    tryAgain: "Skúsiť iné číslo",
    proceedToPayment: "Pokračovať na platbu",

    // Payment Instructions
    paymentTitle: "Pokyny na platbu",
    paymentSubtitle: "Vyberte si preferovaný spôsob platby na získanie mena majiteľa telefónu",
    creditCardTitle: "Platba kartou",
    creditCardDescription: "Plaťte bezpečne svojou kreditnou alebo debetnou kartou",
    creditCardPrice: "€4,90",
    creditCardButton: "Zaplatiť kartou",
    smsTitle: "Platba cez SMS",
    smsDescription: "Pošlite SMS na dokončenie platby",
    smsInstructions: "Pošlite SMS s textom 'PHONE' na číslo:",
    smsNumber: "+421 7777",
    smsPrice: "Cena: €4,90 (platia štandardné sadzby za SMS)",
    smsNote: "Po odoslaní SMS dostanete meno majiteľa telefónu do 5 minút e-mailom.",
    backToForm: "Späť na formulár",
    orderDetails: "Detaily objednávky",
    processingNote: "Vaša požiadavka sa spracováva. Výsledky dostanete e-mailom po potvrdení platby.",

    // Thank You Page
    thankYouTitle: "Platba úspešná!",
    thankYouSubtitle: "Ďakujeme za vašu platbu. Vaša objednávka bola úspešne spracovaná.",
    paymentConfirmed: "Platba potvrdená",
    paymentAmount: "Zaplatená suma: €4,90",
    emailSentTitle: "E-mailové upozornenie",
    emailSentMessage: "Meno majiteľa telefónu vám pošleme na e-mailovú adresu do 5 minút.",
    checkEmailNote: "Prosím, skontrolujte si e-mailovú schránku (aj spam priečinok) pre výsledky.",
    orderNumber: "Číslo objednávky:",
    transactionId: "ID transakcie:",
    estimatedDelivery: "Odhadované doručenie:",
    deliveryTime: "Do 5 minút",
    supportNote: "Ak nedostanete e-mail do 10 minút, prosím kontaktujte náš tím podpory.",
    newSearch: "Začať nové vyhľadávanie",
    downloadReceipt: "Stiahnuť potvrdenie",

    // Admin Section
    adminTitle: "Admin Dashboard",
    adminSubtitle: "Spravovať majiteľov telefónov a transakcie",
    ownersTab: "Majitelia telefónov",
    transactionsTab: "Transakcie",
    addOwner: "Pridať majiteľa",
    editOwner: "Upraviť majiteľa",
    deleteOwner: "Zmazať majiteľa",
    firstName: "Meno",
    lastName: "Priezvisko",
    company: "Spoločnosť",
    createdAt: "Vytvorené",
    updatedAt: "Aktualizované",
    actions: "Akcie",
    save: "Uložiť",
    delete: "Zmazať",
    edit: "Upraviť",
    view: "Zobraziť",
    filter: "Filter",
    clearFilters: "Vymazať filtre",
    search: "Hľadať",
    export: "Export",

    // Transaction fields
    amount: "Suma",
    status: "Stav",
    paymentMethod: "Spôsob platby",
    completedAt: "Dokončené",
    pending: "Čaká",
    completed: "Dokončené",
    failed: "Neúspešné",
    card: "Karta",
    sms: "SMS",

    // Filters
    filterByDate: "Filtrovať podľa dátumu",
    filterByStatus: "Filtrovať podľa stavu",
    filterByPayment: "Filtrovať podľa platby",
    dateFrom: "Od dátumu",
    dateTo: "Do dátumu",
    allStatuses: "Všetky stavy",
    allPaymentMethods: "Všetky spôsoby platby",

    // Messages
    ownerAdded: "Majiteľ úspešne pridaný",
    ownerUpdated: "Majiteľ úspešne aktualizovaný",
    ownerDeleted: "Majiteľ úspešne zmazaný",
    confirmDelete: "Ste si istí, že chcete zmazať tento záznam?",
    noRecords: "Nenašli sa žiadne záznamy",
    totalRecords: "Celkový počet záznamov",

    // Form validation
    required: "Toto pole je povinné",
    invalidPhone: "Neplatný formát telefónneho čísla",
    invalidEmail: "Neplatný formát e-mailu",
    
    // Email tooltip
    whyEmailQuestion: "Prečo potrebujeme tvoj e-mail?",
    whyEmailAnswer: "Na uvedený email ti pošleme meno majiteľa hľadaného telefónneho čísla a taktiež informácie o stave objednávky.",

    importData: "Importovať dáta",
    exportData: "Exportovať CSV",
    importSuccess: "Dáta úspešne importované",
    exportSuccess: "Dáta úspešne exportované",

    // Testimonials
    testimonialsTitle: "Čo hovoria naši používatelia",
    testimonialsSubtitle: "Tisíce spokojných zákazníkov dôverujú našej službe",
    testimonial1Name: "Mária Nováková",
    testimonial1Role: "Majiteľka malého podniku",
    testimonial1Text:
      "Týždne som dostávala hovory z neznámeho čísla. Do niekoľkých minút po použití PhoneFinder som zistila, kto to bol. Rýchle, jednoduché a stojí to za to!",
    testimonial2Name: "Petra Kovács",
    testimonial2Role: "Marketingový manažér",
    testimonial2Text:
      "Služba je neuveriteľne rýchla a spoľahlivá. Potrebovala som overiť obchodný kontakt a výsledky boli doručené presne ako bolo sľúbené. Vrelo odporúčam!",
    testimonial3Name: "Ján Horváth",
    testimonial3Role: "Freelance konzultant",
    testimonial3Text:
      "Najprv som bol skeptický, ale PhoneFinder predčil moje očakávania. Platobný proces bol bezpečný a presné informácie som dostal do niekoľkých minút.",
    testimonial4Name: "Martin Tóth",
    testimonial4Role: "Realitný agent",
    testimonial4Text:
      "Ako realitný makléř často potrebujem overiť informácie o klientoch. Táto služba sa stala nevyhnutným nástrojom pre môj biznis. Rýchla, presná a profesionálna.",
    testimonial5Name: "Lucia Vargová",
    testimonial5Role: "Zákazníčka",
    testimonial5Text:
      "Úžasná služba! Zistila som, kto mi volal z neznámeho čísla za pár minút. Celý proces bol bezproblémový a bezpečný.",
    testimonial6Name: "Tomáš Baláž",
    testimonial6Role: "IT profesionál",
    testimonial6Text:
      "Použil som niekoľko podobných služieb, ale PhoneFinder je zďaleka najlepší. Rýchle výsledky, férová cena a vynikajúca zákaznícka podpora.",
  },
}

export const useTranslations = (language: Language): Translations => {
  return translations[language]
}
