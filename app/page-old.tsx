"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  Phone,
  Mail,
  Search,
  Clock,
  CreditCard,
  Globe,
  Loader2,
  CheckCircle,
  XCircle,
  Sun,
  Moon,
  Settings,
  Plus,
  Edit,
  Trash2,
  Filter,
  User,
  DollarSign,
  ChevronUp,
  ChevronDown,
  Star,
  Zap,
} from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

type Language = "en" | "sk"
type Theme = "light" | "dark"
type AdminSection = "owners" | "transactions"

interface Owner {
  id: string
  phoneNumber: string
  firstName: string
  lastName: string
  company?: string
  createdAt: string
  updatedAt: string
}

interface Transaction {
  id: string
  orderNumber: string
  phoneNumber: string
  userEmail: string
  amount: number
  status: "completed" | "pending" | "failed"
  paymentMethod: "card" | "sms"
  createdAt: string
  completedAt?: string
}

const translations = {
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
    step1Title: "1. Submit your order",
    step1Description:
      "Within 3 minutes of submission, we will find out the real name of the owner of the phone number.",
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
    searchingStep4: "Owner found!",
    searchingProgress: "This may take up to 3 minutes",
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
    heroTitle: "Zistíme, komu to patrí",
    heroSubtitle: "Objavte skutočné meno za akýmkoľvek telefónnym číslom v 3 jednoduchých krokoch",

    // Steps
    step1Title: "1. Odošlite svoju objednávku",
    step1Description: "Do 3 minút od odoslania zistíme skutočné meno majiteľa telefónneho čísla.",
    step2Title: "2. Zistíme meno majiteľa",
    step2Description: "Pošleme vám e-mail, keď nájdeme meno (vrátane pokynov na platbu)",
    step3Title: "3. Zaplaťte cez SMS",
    step3Description:
      "Platba sa uskutočňuje odoslaním jednej SMS (v hodnote 4,90 €) - po odoslaní SMS okamžite dostanete meno majiteľa čísla e-mailom",

    // Form
    formTitle: "Nájsť majiteľa telefonu",
    formDescription: "Zadajte telefónne číslo a svoju e-mailovú adresu",
    phoneLabel: "Telefónne číslo",
    phonePlaceholder: "+421 (905) 123-456",
    emailLabel: "E-mailová adresa",
    emailPlaceholder: "vas@email.com",
    submitButton: "Nájsť meno majiteľa",

    // Info Box
    infoTitle: "Rýchle & Spoľahlivé vyhľadávanie",
    infoDescription:
      "Do pár sekúnd vám zistíme celé meno majiteľa hľadaného telefónneho čísla. Meno prehľadáme v desiatkach verejných zdrojov. Rýchlo a spoľahlivo.",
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
    instructionsNote: "Dostanete pokyny na platbu e-mailom, potom zaplatíte cez SMS a získate výsledky.",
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
    searchingStep1: "Pripájanie k databáze...",
    searchingStep2: "Prehľadávanie záznamov...",
    searchingStep3: "Overovanie informácií...",
    searchingStep4: "Majiteľ nájdený!",
    searchingProgress: "Môže to trvať až 3 minúty",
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
    testimonial2Name: "Peter Kovács",
    testimonial2Role: "Marketingový manažér",
    testimonial2Text:
      "Služba je neuveriteľne rýchla a spoľahlivá. Potreboval som overiť obchodný kontakt a výsledky boli doručené presne ako bolo sľúbené. Vrelo odporúčam!",
    testimonial3Name: "Jana Horváthová",
    testimonial3Role: "Freelance konzultantka",
    testimonial3Text:
      "Najprv som bola skeptická, ale PhoneFinder predčil moje očakávania. Platobný proces bol bezpečný a presné informácie som dostala do niekoľkých minút.",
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

// Mock data
const mockOwners: Owner[] = [
  {
    id: "1",
    phoneNumber: "+1 (555) 123-4567",
    firstName: "John",
    lastName: "Doe",
    company: "Tech Corp",
    createdAt: "2024-01-15T10:30:00Z",
    updatedAt: "2024-01-15T10:30:00Z",
  },
  {
    id: "2",
    phoneNumber: "+421 905 123 456",
    firstName: "Peter",
    lastName: "Novák",
    company: "Slovak Ltd",
    createdAt: "2024-01-16T14:20:00Z",
    updatedAt: "2024-01-16T14:20:00Z",
  },
  {
    id: "3",
    phoneNumber: "+1 (555) 987-6543",
    firstName: "Jane",
    lastName: "Smith",
    createdAt: "2024-01-17T09:15:00Z",
    updatedAt: "2024-01-17T09:15:00Z",
  },
]

const mockTransactions: Transaction[] = [
  {
    id: "1",
    orderNumber: "ORD-12345678",
    phoneNumber: "+1 (555) 123-4567",
    userEmail: "user@example.com",
    amount: 4.9,
    status: "completed",
    paymentMethod: "card",
    createdAt: "2024-01-15T10:30:00Z",
    completedAt: "2024-01-15T10:31:00Z",
  },
  {
    id: "2",
    orderNumber: "ORD-87654321",
    phoneNumber: "+421 905 123 456",
    userEmail: "test@test.sk",
    amount: 4.9,
    status: "pending",
    paymentMethod: "sms",
    createdAt: "2024-01-16T14:20:00Z",
  },
  {
    id: "3",
    orderNumber: "ORD-11223344",
    phoneNumber: "+1 (555) 987-6543",
    userEmail: "customer@email.com",
    amount: 4.9,
    status: "failed",
    paymentMethod: "card",
    createdAt: "2024-01-17T09:15:00Z",
  },
]

// Sortable Header Component
const SortableHeader = ({
  children,
  field,
  currentSortField,
  sortDirection,
  onSort,
  className,
}: {
  children: React.ReactNode
  field: string
  currentSortField: string
  sortDirection: "asc" | "desc"
  onSort: (field: any) => void
  className: string
}) => (
  <TableHead
    className={`${className} cursor-pointer transition-colors select-none hover:text-[#ff9500]`}
    onClick={() => onSort(field)}
  >
    <div className="flex items-center space-x-1">
      <span>{children}</span>
      <div className="flex flex-col">
        <ChevronUp
          className={`h-3 w-3 ${
            currentSortField === field && sortDirection === "asc" ? "text-[#ff9500]" : "text-gray-400"
          }`}
        />
        <ChevronDown
          className={`h-3 w-3 -mt-1 ${
            currentSortField === field && sortDirection === "desc" ? "text-[#ff9500]" : "text-gray-400"
          }`}
        />
      </div>
    </div>
  </TableHead>
)

export default function PhoneLookupPage() {
  const [phoneNumber, setPhoneNumber] = useState("")
  const [email, setEmail] = useState("")
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [language, setLanguage] = useState<Language>("sk")
  const [theme, setTheme] = useState<Theme>("dark")
  const [showSearching, setShowSearching] = useState(false)
  const [showPaymentInstructions, setShowPaymentInstructions] = useState(false)
  const [showThankYou, setShowThankYou] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [adminSection, setAdminSection] = useState<AdminSection>("owners")
  const [searchStep, setSearchStep] = useState(0)
  const [searchResult, setSearchResult] = useState<"searching" | "found" | "not-found">("searching")
  const [orderNumber] = useState(() => `ORD-${Date.now().toString().slice(-8)}`)
  const [transactionId] = useState(() => `TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`)

  // Admin states
  const [owners, setOwners] = useState<Owner[]>(mockOwners)
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions)
  const [showOwnerDialog, setShowOwnerDialog] = useState(false)
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null)
  const [ownerForm, setOwnerForm] = useState({
    phoneNumber: "",
    firstName: "",
    lastName: "",
    company: "",
  })

  // Filter states
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [dateFromFilter, setDateFromFilter] = useState("")
  const [dateToFilter, setDateToFilter] = useState("")

  // Sorting states
  const [ownersSortField, setOwnersSortField] = useState<keyof Owner | "">("")
  const [ownersSortDirection, setOwnersSortDirection] = useState<"asc" | "desc">("asc")
  const [transactionsSortField, setTransactionsSortField] = useState<keyof Transaction | "">("")
  const [transactionsSortDirection, setTransactionsSortDirection] = useState<"asc" | "desc">("asc")

  const t = translations[language]

  const searchSteps = [t.searchingStep1, t.searchingStep2, t.searchingStep3, t.searchingStep4]

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "sk" : "en")
  }

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (phoneNumber && email) {
      setShowConfirmation(true)
    }
  }

  const handleConfirmOrder = () => {
    console.log("Order confirmed:", { phoneNumber, email })
    setShowConfirmation(false)
    setShowSearching(true)
    setSearchStep(0)
    setSearchResult("searching")
    startSearch()
  }

  const startSearch = async () => {
    // Make actual API call instead of simulated search
    try {
      const response = await fetch('/api/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber, email }),
      });

      const data = await response.json();

      // Simulate the progressive steps for UI experience
      let step = 0;
      const searchInterval = setInterval(() => {
        setSearchStep((prev) => {
          if (prev < 3) {
            return prev + 1;
          } else {
            clearInterval(searchInterval);
            // Set the actual result from API
            if (response.ok && data.found) {
              setSearchResult("found");
            } else {
              setSearchResult("not-found");
            }
            return prev;
          }
        });
      }, 1500); // Each step takes 1.5 seconds
    } catch (error) {
      // Handle network errors
      let step = 0;
      const searchInterval = setInterval(() => {
        setSearchStep((prev) => {
          if (prev < 3) {
            return prev + 1;
          } else {
            clearInterval(searchInterval);
            setSearchResult("not-found");
            return prev;
          }
        });
      }, 1500);
    }
  }

  const handleProceedToPayment = () => {
    setShowSearching(false)
    setShowPaymentInstructions(true)
  }

  const handleCreditCardPayment = () => {
    // Simulate payment processing and add transaction
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      orderNumber,
      phoneNumber,
      userEmail: email, // Corrected: userEmail was not defined
      amount: 4.9,
      status: "completed",
      paymentMethod: "card",
      createdAt: new Date().toISOString(),
      completedAt: new Date().toISOString(),
    }
    setTransactions((prev) => [newTransaction, ...prev])
    setShowPaymentInstructions(false)
    setShowThankYou(true)
  }

  const handleTryAgain = () => {
    setShowSearching(false)
    setPhoneNumber("")
    setEmail("")
  }

  const resetToForm = () => {
    setShowPaymentInstructions(false)
    setShowSearching(false)
    setShowThankYou(false)
    setPhoneNumber("")
    setEmail("")
  }

  const startNewSearch = () => {
    setShowThankYou(false)
    setPhoneNumber("")
    setEmail("")
  }

  // Admin functions
  const handleAddOwner = () => {
    setEditingOwner(null)
    setOwnerForm({
      phoneNumber: "",
      firstName: "",
      lastName: "",
      company: "",
    })
    setShowOwnerDialog(true)
  }

  const handleEditOwner = (owner: Owner) => {
    setEditingOwner(owner)
    setOwnerForm({
      phoneNumber: owner.phoneNumber,
      firstName: owner.firstName,
      lastName: owner.lastName,
      company: owner.company || "",
    })
    setShowOwnerDialog(true)
  }

  const handleSaveOwner = () => {
    if (editingOwner) {
      // Update existing owner
      setOwners((prev) =>
        prev.map((owner) =>
          owner.id === editingOwner.id ? { ...owner, ...ownerForm, updatedAt: new Date().toISOString() } : owner,
        ),
      )
    } else {
      // Add new owner
      const newOwner: Owner = {
        id: Date.now().toString(),
        ...ownerForm,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setOwners((prev) => [newOwner, ...prev])
    }
    setShowOwnerDialog(false)
  }

  const handleDeleteOwner = (id: string) => {
    if (confirm(t.confirmDelete)) {
      setOwners((prev) => prev.filter((owner) => owner.id !== id))
    }
  }

  // Filter functions
  const clearFilters = () => {
    setSearchTerm("")
    setStatusFilter("all")
    setPaymentFilter("all")
    setDateFromFilter("")
    setDateToFilter("")
  }

  // Sorting functions
  const handleOwnersSort = (field: keyof Owner) => {
    if (ownersSortField === field) {
      setOwnersSortDirection(ownersSortDirection === "asc" ? "desc" : "asc")
    } else {
      setOwnersSortField(field)
      setOwnersSortDirection("asc")
    }
  }

  const handleTransactionsSort = (field: keyof Transaction) => {
    if (transactionsSortField === field) {
      setTransactionsSortDirection(transactionsSortDirection === "asc" ? "desc" : "asc")
    } else {
      setTransactionsSortField(field)
      setTransactionsSortDirection("asc")
    }
  }

  const sortOwners = (owners: Owner[]) => {
    if (!ownersSortField) return owners

    return [...owners].sort((a, b) => {
      const aValue = a[ownersSortField]
      const bValue = b[ownersSortField]

      if (aValue === undefined || aValue === null) return 1
      if (bValue === undefined || bValue === null) return -1

      let comparison = 0
      if (typeof aValue === "string" && typeof bValue === "string") {
        comparison = aValue.toLowerCase().localeCompare(bValue.toLowerCase())
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime()
      } else {
        comparison = String(aValue).localeCompare(String(bValue))
      }

      return ownersSortDirection === "asc" ? comparison : -comparison
    })
  }

  const sortTransactions = (transactions: Transaction[]) => {
    if (!transactionsSortField) return transactions

    return [...transactions].sort((a, b) => {
      const aValue = a[transactionsSortField]
      const bValue = b[transactionsSortField]

      if (aValue === undefined || aValue === null) return 1
      if (bValue === undefined || bValue === null) return -1

      let comparison = 0
      if (typeof aValue === "string" && typeof bValue === "string") {
        comparison = aValue.toLowerCase().localeCompare(bValue.toLowerCase())
      } else if (typeof aValue === "number" && typeof bValue === "number") {
        comparison = aValue - bValue
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime()
      } else {
        comparison = String(aValue).localeCompare(String(bValue))
      }

      return transactionsSortDirection === "asc" ? comparison : -comparison
    })
  }

  const filteredOwners = sortOwners(
    owners.filter((owner) => {
      const matchesSearch =
        searchTerm === "" ||
        owner.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        owner.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        owner.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (owner.company && owner.company.toLowerCase().includes(searchTerm.toLowerCase()))

      return matchesSearch
    }),
  )

  const filteredTransactions = sortTransactions(
    transactions.filter((transaction) => {
      const matchesSearch =
        searchTerm === "" ||
        transaction.phoneNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        transaction.orderNumber.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === "all" || transaction.status === statusFilter
      const matchesPayment = paymentFilter === "all" || transaction.paymentMethod === paymentFilter

      const matchesDate =
        (!dateFromFilter || new Date(transaction.createdAt) >= new Date(dateFromFilter)) &&
        (!dateToFilter || new Date(transaction.createdAt) <= new Date(dateToFilter))

      return matchesSearch && matchesStatus && matchesPayment && matchesDate
    }),
  )

  // Theme-based styles
  const themeStyles = {
    dark: {
      bg: "bg-[#0a0a0a]",
      headerBg: "bg-[#1a1a1a]",
      footerBg: "bg-[#1a1a1a]",
      cardBg: "bg-[#1e1e1e]",
      cardBorder: "border-[#2d2d2d]",
      inputBg: "bg-[#2d2d2d]",
      inputBorder: "border-[#404040]",
      text: "text-white",
      textSecondary: "text-[#b3b3b3]",
      textMuted: "text-[#666666]",
      border: "border-[#2a2a2a]",
      hoverBg: "hover:bg-[#2d2d2d]",
      dialogBg: "bg-[#1e1e1e]",
    },
    light: {
      bg: "bg-white",
      headerBg: "bg-gray-50",
      footerBg: "bg-gray-50",
      cardBg: "bg-white",
      cardBorder: "border-gray-200",
      inputBg: "bg-white",
      inputBorder: "border-gray-300",
      text: "text-gray-900",
      textSecondary: "text-gray-600",
      textMuted: "text-gray-400",
      border: "border-gray-200",
      hoverBg: "hover:bg-gray-100",
      dialogBg: "bg-white",
    },
  }

  const styles = themeStyles[theme]

  const getStatusBadge = (status: string) => {
    const statusColors = {
      completed: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      failed: "bg-red-100 text-red-800 border-red-200",
    }
    return statusColors[status as keyof typeof statusColors] || statusColors.pending
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(language === "en" ? "en-US" : "sk-SK", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <div className={`min-h-screen ${styles.bg} ${styles.text} pt-20`}>
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 ${styles.headerBg} ${styles.border} border-b backdrop-blur-md bg-opacity-90`}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Phone className="h-8 w-8 text-[#ff9500]" />
              <h1 className={`text-xl font-bold ${styles.text}`}>PhoneFinder</h1>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex space-x-6">
                <button
                  onClick={() => setShowAdmin(false)}
                  className={`${styles.text} hover:text-[#ff9500] transition-colors`}
                >
                  {t.home}
                </button>
                <a href="#" className={`${styles.text} hover:text-[#ff9500] transition-colors`}>
                  {t.howItWorks}
                </a>
                <a href="#" className={`${styles.text} hover:text-[#ff9500] transition-colors`}>
                  {t.contact}
                </a>
                <button
                  onClick={() => setShowAdmin(true)}
                  className={`${styles.text} hover:text-[#ff9500] transition-colors flex items-center`}
                >
                  <Settings className="h-4 w-4 mr-1" />
                  {t.admin}
                </button>
              </nav>
              <Button
                onClick={toggleTheme}
                variant="outline"
                size="sm"
                className={`${styles.inputBorder} ${styles.text} hover:bg-[#ff9500] hover:text-black bg-transparent`}
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Button
                onClick={toggleLanguage}
                variant="outline"
                size="sm"
                className={`${styles.inputBorder} ${styles.text} hover:bg-[#ff9500] hover:text-black bg-transparent`}
              >
                <Globe className="h-4 w-4 mr-2" />
                {language === "en" ? "SK" : "EN"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Admin Section */}
      {showAdmin ? (
        <div className="py-8 px-4">
          <div className="container mx-auto max-w-7xl">
            {/* Admin Header */}
            <div className="mb-8">
              <h1 className={`text-3xl font-bold ${styles.text} mb-2`}>{t.adminTitle}</h1>
              <p className={`${styles.textSecondary}`}>{t.adminSubtitle}</p>
            </div>

            {/* Admin Tabs */}
            <div className="flex space-x-4 mb-6">
              <Button
                onClick={() => setAdminSection("owners")}
                variant={adminSection === "owners" ? "default" : "outline"}
                className={
                  adminSection === "owners"
                    ? "bg-[#ff9500] text-black hover:bg-[#ffb84d]"
                    : `${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500] hover:text-black hover:border-[#ff9500]`
                }
              >
                <User className="h-4 w-4 mr-2" />
                {t.ownersTab}
              </Button>
              <Button
                onClick={() => setAdminSection("transactions")}
                variant={adminSection === "transactions" ? "default" : "outline"}
                className={
                  adminSection === "transactions"
                    ? "bg-[#ff9500] text-black hover:bg-[#ffb84d]"
                    : `${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500] hover:text-black hover:border-[#ff9500]`
                }
              >
                <DollarSign className="h-4 w-4 mr-2" />
                {t.transactionsTab}
              </Button>
            </div>

            {/* Filters */}
            <Card className={`${styles.cardBg} ${styles.cardBorder} mb-6`}>
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  <div>
                    <Input
                      placeholder={t.search}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}
                    />
                  </div>

                  {adminSection === "transactions" && (
                    <>
                      <div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                          <SelectTrigger className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}>
                            <SelectValue placeholder={t.filterByStatus} />
                          </SelectTrigger>
                          <SelectContent className={`${styles.dialogBg} ${styles.cardBorder} ${styles.text}`}>
                            <SelectItem
                              value="all"
                              className={`${styles.text} hover:bg-[#ff9500]/10 focus:bg-[#ff9500]/20`}
                            >
                              {t.allStatuses}
                            </SelectItem>
                            <SelectItem
                              value="completed"
                              className={`${styles.text} hover:bg-[#ff9500]/10 focus:bg-[#ff9500]/20`}
                            >
                              {t.completed}
                            </SelectItem>
                            <SelectItem
                              value="pending"
                              className={`${styles.text} hover:bg-[#ff9500]/10 focus:bg-[#ff9500]/20`}
                            >
                              {t.pending}
                            </SelectItem>
                            <SelectItem
                              value="failed"
                              className={`${styles.text} hover:bg-[#ff9500]/10 focus:bg-[#ff9500]/20`}
                            >
                              {t.failed}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                          <SelectTrigger className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}>
                            <SelectValue placeholder={t.filterByPayment} />
                          </SelectTrigger>
                          <SelectContent className={`${styles.dialogBg} ${styles.cardBorder} ${styles.text}`}>
                            <SelectItem
                              value="all"
                              className={`${styles.text} hover:bg-[#ff9500]/10 focus:bg-[#ff9500]/20`}
                            >
                              {t.allPaymentMethods}
                            </SelectItem>
                            <SelectItem
                              value="card"
                              className={`${styles.text} hover:bg-[#ff9500]/10 focus:bg-[#ff9500]/20`}
                            >
                              {t.card}
                            </SelectItem>
                            <SelectItem
                              value="sms"
                              className={`${styles.text} hover:bg-[#ff9500]/10 focus:bg-[#ff9500]/20`}
                            >
                              {t.sms}
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Input
                          type="date"
                          placeholder={t.dateFrom}
                          value={dateFromFilter}
                          onChange={(e) => setDateFromFilter(e.target.value)}
                          className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}
                        />
                      </div>

                      <div>
                        <Input
                          type="date"
                          placeholder={t.dateTo}
                          value={dateToFilter}
                          onChange={(e) => setDateToFilter(e.target.value)}
                          className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}
                        />
                      </div>
                    </>
                  )}

                  <div className="flex space-x-2">
                    <Button
                      onClick={clearFilters}
                      variant="outline"
                      size="sm"
                      className={`${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500]`}
                    >
                      <Filter className="h-4 w-4 mr-1" />
                      {t.clearFilters}
                    </Button>

                    {adminSection === "owners" && (
                      <>
                        <Button onClick={handleAddOwner} className="bg-[#ff9500] hover:bg-[#ffb84d] text-black">
                          <Plus className="h-4 w-4 mr-1" />
                          {t.addOwner}
                        </Button>
                        <Button
                          onClick={() => {
                            // Create file input and trigger click
                            const input = document.createElement("input")
                            input.type = "file"
                            input.accept = ".csv,.xlsx,.xls"
                            input.onchange = (e) => {
                              const file = (e.target as HTMLInputElement).files?.[0]
                              if (file) {
                                // Simulate file import
                                alert(`${t.importSuccess}: ${file.name}`)
                                // Here you would implement actual file parsing logic
                              }
                            }
                            input.click()
                          }}
                          variant="outline"
                          className={`${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500]`}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          {t.importData}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Owners Table */}
            {adminSection === "owners" && (
              <Card className={`${styles.cardBg} ${styles.cardBorder}`}>
                <CardHeader>
                  <CardTitle className={styles.text}>
                    {t.ownersTab} ({filteredOwners.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className={styles.border}>
                          <SortableHeader
                            field="phoneNumber"
                            currentSortField={ownersSortField}
                            sortDirection={ownersSortDirection}
                            onSort={handleOwnersSort}
                            className={styles.text}
                          >
                            {t.phoneNumber}
                          </SortableHeader>
                          <SortableHeader
                            field="firstName"
                            currentSortField={ownersSortField}
                            sortDirection={ownersSortDirection}
                            onSort={handleOwnersSort}
                            className={styles.text}
                          >
                            {t.firstName}
                          </SortableHeader>
                          <SortableHeader
                            field="lastName"
                            currentSortField={ownersSortField}
                            sortDirection={ownersSortDirection}
                            onSort={handleOwnersSort}
                            className={styles.text}
                          >
                            {t.lastName}
                          </SortableHeader>
                          <SortableHeader
                            field="company"
                            currentSortField={ownersSortField}
                            sortDirection={ownersSortDirection}
                            onSort={handleOwnersSort}
                            className={styles.text}
                          >
                            {t.company}
                          </SortableHeader>
                          <SortableHeader
                            field="createdAt"
                            currentSortField={ownersSortField}
                            sortDirection={ownersSortDirection}
                            onSort={handleOwnersSort}
                            className={styles.text}
                          >
                            {t.createdAt}
                          </SortableHeader>
                          <TableHead className={styles.text}>{t.actions}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredOwners.map((owner) => (
                          <TableRow key={owner.id} className={styles.border}>
                            <TableCell className={styles.text}>{owner.phoneNumber}</TableCell>
                            <TableCell className={styles.text}>{owner.firstName}</TableCell>
                            <TableCell className={styles.text}>{owner.lastName}</TableCell>
                            <TableCell className={styles.text}>{owner.company || "-"}</TableCell>
                            <TableCell className={styles.text}>{formatDate(owner.createdAt)}</TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button
                                  onClick={() => handleEditOwner(owner)}
                                  size="sm"
                                  variant="outline"
                                  className={`${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500]`}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  onClick={() => handleDeleteOwner(owner.id)}
                                  size="sm"
                                  variant="outline"
                                  className="border-red-300 text-red-600 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    {filteredOwners.length === 0 && (
                      <div className="text-center py-8">
                        <p className={styles.textSecondary}>{t.noRecords}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Transactions Table */}
            {adminSection === "transactions" && (
              <Card className={`${styles.cardBg} ${styles.cardBorder}`}>
                <CardHeader>
                  <CardTitle className={styles.text}>
                    {t.transactionsTab} ({filteredTransactions.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className={styles.border}>
                          <SortableHeader
                            field="orderNumber"
                            currentSortField={transactionsSortField}
                            sortDirection={transactionsSortDirection}
                            onSort={handleTransactionsSort}
                            className={styles.text}
                          >
                            {t.orderNumber}
                          </SortableHeader>
                          <SortableHeader
                            field="phoneNumber"
                            currentSortField={transactionsSortField}
                            sortDirection={transactionsSortDirection}
                            onSort={handleTransactionsSort}
                            className={styles.text}
                          >
                            {t.phoneNumber}
                          </SortableHeader>
                          <SortableHeader
                            field="userEmail"
                            currentSortField={transactionsSortField}
                            sortDirection={transactionsSortDirection}
                            onSort={handleTransactionsSort}
                            className={styles.text}
                          >
                            {t.email}
                          </SortableHeader>
                          <SortableHeader
                            field="amount"
                            currentSortField={transactionsSortField}
                            sortDirection={transactionsSortDirection}
                            onSort={handleTransactionsSort}
                            className={styles.text}
                          >
                            {t.amount}
                          </SortableHeader>
                          <SortableHeader
                            field="status"
                            currentSortField={transactionsSortField}
                            sortDirection={transactionsSortDirection}
                            onSort={handleTransactionsSort}
                            className={styles.text}
                          >
                            {t.status}
                          </SortableHeader>
                          <SortableHeader
                            field="paymentMethod"
                            currentSortField={transactionsSortField}
                            sortDirection={transactionsSortDirection}
                            onSort={handleTransactionsSort}
                            className={styles.text}
                          >
                            {t.paymentMethod}
                          </SortableHeader>
                          <SortableHeader
                            field="createdAt"
                            currentSortField={transactionsSortField}
                            sortDirection={transactionsSortDirection}
                            onSort={handleTransactionsSort}
                            className={styles.text}
                          >
                            {t.createdAt}
                          </SortableHeader>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredTransactions.map((transaction) => (
                          <TableRow key={transaction.id} className={styles.border}>
                            <TableCell className={styles.text}>{transaction.orderNumber}</TableCell>
                            <TableCell className={styles.text}>{transaction.phoneNumber}</TableCell>
                            <TableCell className={styles.text}>{transaction.userEmail}</TableCell>
                            <TableCell className={styles.text}>€{transaction.amount.toFixed(2)}</TableCell>
                            <TableCell>
                              <Badge className={getStatusBadge(transaction.status)}>
                                {t[transaction.status as keyof typeof t]}
                              </Badge>
                            </TableCell>
                            <TableCell className={styles.text}>
                              {t[transaction.paymentMethod as keyof typeof t]}
                            </TableCell>
                            <TableCell className={styles.text}>{formatDate(transaction.createdAt)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    {filteredTransactions.length === 0 && (
                      <div className="text-center py-8">
                        <p className={styles.textSecondary}>{t.noRecords}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
                <div className="flex justify-end mt-4 p-4">
                  <Button
                    onClick={() => {
                      // Generate CSV data
                      const headers = [
                        "Order Number",
                        "Phone Number",
                        "Email",
                        "Amount",
                        "Status",
                        "Payment Method",
                        "Created At",
                      ]
                      const csvData = [
                        headers.join(","),
                        ...filteredTransactions.map((t) =>
                          [
                            t.orderNumber,
                            t.phoneNumber,
                            t.userEmail,
                            t.amount,
                            t.status,
                            t.paymentMethod,
                            formatDate(t.createdAt),
'use client'

import { useState } from 'react'

export default function Home() {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [email, setEmail] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/lookup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber, email }),
      })

      const data = await response.json()

      if (response.ok) {
        setResult(data)
      } else {
        setError(data.error || 'An error occurred')
      }
    } catch (err) {
      setError('Failed to connect to the server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Phone Number Lookup
        </h1>
        <p className="mt-2 text-center text-sm text-gray-600">
          Enter a phone number to find its owner
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                Phone Number
              </label>
              <div className="mt-1">
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
              <h3 className="text-lg font-medium text-green-800">Result</h3>
              {result.found ? (
                <div>
                  <p className="text-sm text-green-700">
                    Found: {result.contact.firstName} {result.contact.lastName}
                    {result.contact.city && ` from ${result.contact.city}`}
                  </p>
                  <p className="text-sm text-green-700 mt-2">{result.message}</p>
                </div>
              ) : (
                <p className="text-sm text-green-700">{result.message}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

                  {/* Testimonial 3 */}
                  <Card
                    className={`${styles.cardBg} ${styles.cardBorder} hover:transform hover:-translate-y-1 transition-all duration-200 shadow-lg`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="flex text-[#ff9500]">
                          {"★★★★★".split("").map((star, i) => (
                            <span key={i} className="text-xl">
                              {star}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className={`${styles.text} mb-4 italic`}>"{t.testimonial3Text}"</p>
                      <div className="flex items-center">
                        <div className="w-12 h-12 rounded-full bg-[#ff9500] flex items-center justify-center text-black font-bold text-lg mr-3">
                          {t.testimonial3Name.charAt(0)}
                        </div>
                        <div>
                          <p className={`${styles.text} font-semibold`}>{t.testimonial3Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial3Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 4 */}
                  <Card
                    className={`${styles.cardBg} ${styles.cardBorder} hover:transform hover:-translate-y-1 transition-all duration-200 shadow-lg`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="flex text-[#ff9500]">
                          {"★★★★★".split("").map((star, i) => (
                            <span key={i} className="text-xl">
                              {star}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className={`${styles.text} mb-4 italic`}>"{t.testimonial4Text}"</p>
                      <div className="flex items-center">
                        <div className="w-12 h-12 rounded-full bg-[#ff9500] flex items-center justify-center text-black font-bold text-lg mr-3">
                          {t.testimonial4Name.charAt(0)}
                        </div>
                        <div>
                          <p className={`${styles.text} font-semibold`}>{t.testimonial4Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial4Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 5 */}
                  <Card
                    className={`${styles.cardBg} ${styles.cardBorder} hover:transform hover:-translate-y-1 transition-all duration-200 shadow-lg`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="flex text-[#ff9500]">
                          {"★★★★★".split("").map((star, i) => (
                            <span key={i} className="text-xl">
                              {star}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className={`${styles.text} mb-4 italic`}>"{t.testimonial5Text}"</p>
                      <div className="flex items-center">
                        <div className="w-12 h-12 rounded-full bg-[#ff9500] flex items-center justify-center text-black font-bold text-lg mr-3">
                          {t.testimonial5Name.charAt(0)}
                        </div>
                        <div>
                          <p className={`${styles.text} font-semibold`}>{t.testimonial5Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial5Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 3 */}
                  <Card sx={styles.testimonialCard} raised elevation={5}>
                    <CardContent className={`${styles.textPrimary}`}>
                      <div className={`${styles.cardRow} w-75 flex-start gap-8 items-start mb-5`}>
                        <Image className={`!object-fit-${imageStyle}`} alt='Profile 2' height='94px' width='94px' src={`/static/placeholder/user12_${colorSuffix}.webp`}>
                        </Image>
                        <div className={`${styles.cardColumn} grow text-sm`}>
                          <p className={`${styles.textPrimary} ${styles.fsMedium}`} >{t.testimonial3Body}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial3Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial3Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 4 */}
                  <Card sx={styles.testimonialCard} raised elevation={5}>
                    <CardContent className={`${styles.textPrimary}`}>
                      <div className={`${styles.cardRow} w-75 flex-start gap-8 items-start mb-5`}>
                        <Image className={`!object-fit-${imageStyle}`} alt='Profile 2' height='94px' width='94px' src={`/static/placeholder/user13_${colorSuffix}.webp`}>
                        </Image>
                        <div className={`${styles.cardColumn} grow text-sm`}>
                          <p className={`${styles.textPrimary} ${styles.fsMedium}`} >{t.testimonial4Body}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial4Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial4Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 5 */}
                  <Card sx={styles.testimonialCard} raised elevation={5}>
                    <CardContent className={`${styles.textPrimary}`}>
                      <div className={`${styles.cardRow} w-75 flex-start gap-8 items-start mb-5`}>
                        <Image className={`!object-fit-${imageStyle}`} alt='Profile 2' height='94px' width='94px' src={`/static/placeholder/user14_${colorSuffix}.webp`}>
                        </Image>
                        <div className={`${styles.cardColumn} grow text-sm`}>
                          <p className={`${styles.textPrimary} ${styles.fsMedium}`} >{t.testimonial5Body}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial5Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial5Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 6 */}
}

                  {/* Testimonial 3 */}
                  <Card sx={styles.testimonialCard} raised elevation={5}>
                    <CardContent className={`${styles.textPrimary}`}>
                      <div className={`${styles.cardRow} w-75 flex-start gap-8 items-start mb-5`}>
                        <Image className={`!object-fit-${imageStyle}`} alt='Profile 2' height='94px' width='94px' src={`/static/placeholder/user12_${colorSuffix}.webp`}>
                        </Image>
                        <div className={`${styles.cardColumn} grow text-sm`}>
                          <p className={`${styles.textPrimary} ${styles.fsMedium}`} >{t.testimonial3Body}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial3Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial3Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 4 */}
                  <Card sx={styles.testimonialCard} raised elevation={5}>
                    <CardContent className={`${styles.textPrimary}`}>
                      <div className={`${styles.cardRow} w-75 flex-start gap-8 items-start mb-5`}>
                        <Image className={`!object-fit-${imageStyle}`} alt='Profile 2' height='94px' width='94px' src={`/static/placeholder/user13_${colorSuffix}.webp`}>
                        </Image>
                        <div className={`${styles.cardColumn} grow text-sm`}>
                          <p className={`${styles.textPrimary} ${styles.fsMedium}`} >{t.testimonial4Body}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial4Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial4Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 5 */}
                  <Card sx={styles.testimonialCard} raised elevation={5}>
                    <CardContent className={`${styles.textPrimary}`}>
                      <div className={`${styles.cardRow} w-75 flex-start gap-8 items-start mb-5`}>
                        <Image className={`!object-fit-${imageStyle}`} alt='Profile 2' height='94px' width='94px' src={`/static/placeholder/user14_${colorSuffix}.webp`}>
                        </Image>
                        <div className={`${styles.cardColumn} grow text-sm`}>
                          <p className={`${styles.textPrimary} ${styles.fsMedium}`} >{t.testimonial5Body}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial5Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial5Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Testimonial 6 */}
                  <Card
                    className={`${styles.cardBg} ${styles.cardBorder} hover:transform hover:-translate-y-1 transition-all duration-200 shadow-lg`}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <div className="flex text-[#ff9500]">
                          {"★★★★★".split("").map((star, i) => (
                            <span key={i} className="text-xl">
                              {star}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className={`${styles.text} mb-4 italic`}>"{t.testimonial6Text}"</p>
                      <div className="flex items-center">
                        <div className="w-12 h-12 rounded-full bg-[#ff9500] flex items-center justify-center text-black font-bold text-lg mr-3">
                          {t.testimonial6Name.charAt(0)}
                        </div>
                        <div>
                          <p className={`${styles.text} font-semibold`}>{t.testimonial6Name}</p>
                          <p className={`${styles.textSecondary} text-sm`}>{t.testimonial6Role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Owner Dialog */}
      <Dialog open={showOwnerDialog} onOpenChange={setShowOwnerDialog}>
        <DialogContent className={`${styles.dialogBg} ${styles.cardBorder} ${styles.text}`}>
          <DialogHeader>
            <DialogTitle className={`text-xl font-bold ${styles.text}`}>
              {editingOwner ? t.editOwner : t.addOwner}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className={`text-sm font-medium ${styles.text}`}>{t.phoneNumber}</label>
              <Input
                value={ownerForm.phoneNumber}
                onChange={(e) => setOwnerForm((prev) => ({ ...prev, phoneNumber: e.target.value }))}
                className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}
                placeholder={t.phonePlaceholder}
              />
            </div>

            <div className="space-y-2">
              <label className={`text-sm font-medium ${styles.text}`}>{t.firstName}</label>
              <Input
                value={ownerForm.firstName}
                onChange={(e) => setOwnerForm((prev) => ({ ...prev, firstName: e.target.value }))}
                className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}
              />
            </div>

            <div className="space-y-2">
              <label className={`text-sm font-medium ${styles.text}`}>{t.lastName}</label>
              <Input
                value={ownerForm.lastName}
                onChange={(e) => setOwnerForm((prev) => ({ ...prev, lastName: e.target.value }))}
                className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}
              />
            </div>

            <div className="space-y-2">
              <label className={`text-sm font-medium ${styles.text}`}>{t.company}</label>
              <Input
                value={ownerForm.company}
                onChange={(e) => setOwnerForm((prev) => ({ ...prev, company: e.target.value }))}
                className={`${styles.inputBg} ${styles.inputBorder} ${styles.text}`}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowOwnerDialog(false)}
              className={`flex-1 ${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500]`}
            >
              {t.cancel}
            </Button>
            <Button
              onClick={handleSaveOwner}
              className="flex-1 bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
              disabled={!ownerForm.phoneNumber || !ownerForm.firstName || !ownerForm.lastName}
            >
              {t.save}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className={`${styles.dialogBg} ${styles.cardBorder} ${styles.text}`}>
          <DialogHeader>
            <DialogTitle className={`text-xl font-bold text-center ${styles.text}`}>{t.dialogTitle}</DialogTitle>
            <DialogDescription className={`${styles.text} text-center`}>{t.dialogDescription}</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className={`${theme === "dark" ? "bg-[#2d2d2d]" : "bg-gray-100"} p-4 rounded-lg`}>
              <div className="flex justify-between items-center mb-2">
                <span className={styles.text}>{t.phoneNumber}</span>
                <span className={`font-medium ${styles.text}`}>{phoneNumber}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className={styles.text}>{t.email}</span>
                <span className={`font-medium ${styles.text}`}>{email}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className={styles.text}>{t.price}</span>
                <span className="font-bold text-[#ff9500]">€4.90</span>
              </div>
            </div>

            <div
              className={`${theme === "dark" ? "bg-[#2d2d2d]" : "bg-gray-100"} p-4 rounded-lg border border-[#ff9500]/20`}
            >
              <p className={`text-sm ${styles.text} mb-2`}>
                <strong className="text-[#ff9500]">{t.importantNote}</strong> {t.paymentNote}
              </p>
              <p className={`text-sm ${styles.text}`}>{t.instructionsNote}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setShowConfirmation(false)}
              className={`flex-1 ${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500]`}
            >
              {t.cancel}
            </Button>
            <Button
              onClick={handleConfirmOrder}
              className="flex-1 bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
            >
              {t.confirm}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Searching Animation Page */}
      {showSearching && (
        <div className={`fixed inset-0 ${styles.bg} z-50 overflow-y-auto`}>
          <div className="min-h-screen flex items-center justify-center py-8 px-4">
            <div className="container mx-auto max-w-2xl text-center">
              {searchResult === "searching" && (
                <>
                  <div className="mb-8">
                    <div className="w-24 h-24 bg-[#ff9500] rounded-full flex items-center justify-center mx-auto mb-6">
                      <Loader2 className="h-12 w-12 text-black animate-spin" />
                    </div>
                    <h1 className={`text-3xl md:text-4xl font-bold ${styles.text} mb-4`}>{t.searchingTitle}</h1>
                    <p className={`text-lg ${styles.text} mb-8`}>{t.searchingSubtitle}</p>
                  </div>

                  <Card className={`${styles.cardBg} ${styles.cardBorder} mb-8 shadow-lg`}>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        {searchSteps.map((step, index) => (
                          <div key={index} className="flex items-center space-x-3">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                index < searchStep
                                  ? "bg-[#22c55e]"
                                  : index === searchStep
                                    ? "bg-[#ff9500]"
                                    : theme === "dark"
                                      ? "bg-[#2d2d2d]"
                                      : "bg-gray-200"
                              }`}
                            >
                              {index < searchStep ? (
                                <CheckCircle className="h-4 w-4 text-white" />
                              ) : index === searchStep ? (
                                <Loader2 className="h-4 w-4 text-black animate-spin" />
                              ) : (
                                <span className={`${theme === "dark" ? "text-white" : "text-gray-600"} text-xs`}>
                                  {index + 1}
                                </span>
                              )}
                            </div>
                            <span className={`text-sm ${index <= searchStep ? styles.text : styles.textMuted}`}>
                              {step}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <p className={`text-sm ${styles.text}`}>{t.searchingProgress}</p>
                </>
              )}

              {searchResult === "found" && (
                <>
                  <div className="mb-8">
                    <div className="w-24 h-24 bg-[#22c55e] rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="h-12 w-12 text-white" />
                    </div>
                    <h1 className={`text-3xl md:text-4xl font-bold ${styles.text} mb-4`}>{t.ownerFound}</h1>
                    <p className={`text-lg ${styles.text} mb-8`}>
                      {t.phoneNumber} {phoneNumber}
                    </p>
                  </div>

                  <Card className={`${styles.cardBg} ${styles.cardBorder} mb-8 shadow-lg`}>
                    <CardContent className="p-6">
                      <div className="bg-[#22c55e]/10 border border-[#22c55e]/20 p-4 rounded-lg">
                        <p className={styles.text}>
                          <CheckCircle className="h-5 w-5 text-[#22c55e] inline mr-2" />
                          Owner information found in our database
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Button
                    onClick={handleProceedToPayment}
                    className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold px-8 py-3"
                  >
                    {t.proceedToPayment}
                  </Button>
                </>
              )}

              {searchResult === "not-found" && (
                <>
                  <div className="mb-8">
                    <div className="w-24 h-24 bg-[#ef4444] rounded-full flex items-center justify-center mx-auto mb-6">
                      <XCircle className="h-12 w-12 text-white" />
                    </div>
                    <h1 className={`text-3xl md:text-4xl font-bold ${styles.text} mb-4`}>{t.ownerNotFound}</h1>
                    <p className={`text-lg ${styles.text} mb-8`}>{t.notFoundMessage}</p>
                  </div>

                  <Card className={`${styles.cardBg} ${styles.cardBorder} mb-8 shadow-lg`}>
                    <CardContent className="p-6">
                      <div className="bg-[#ef4444]/10 border border-[#ef4444]/20 p-4 rounded-lg">
                        <p className={styles.text}>
                          <XCircle className="h-5 w-5 text-[#ef4444] inline mr-2" />
                          {t.phoneNumber} {phoneNumber}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Button
                    onClick={handleTryAgain}
                    variant="outline"
                    className={`${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500] px-8 py-3`}
                  >
                    {t.tryAgain}
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Payment Instructions Page */}
      {showPaymentInstructions && (
        <div className={`fixed inset-0 ${styles.bg} z-50 overflow-y-auto`}>
          <div className="min-h-screen py-8 px-4">
            <div className="container mx-auto max-w-4xl">
              {/* Header */}
              <div className="text-center mb-8">
                <h1 className={`text-3xl md:text-4xl font-bold ${styles.text} mb-4`}>{t.paymentTitle}</h1>
                <p className={`text-lg ${styles.text}`}>{t.paymentSubtitle}</p>
              </div>

              {/* Order Summary */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} mb-8 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={`text-xl ${styles.text}`}>{t.orderDetails}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className={styles.text}>{t.phoneNumber}</span>
                      <span className={`font-medium ${styles.text}`}>{phoneNumber}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className={styles.text}>{t.email}</span>
                      <span className={`font-medium ${styles.text}`}>{email}</span>
                    </div>
                    <div className={`border-t ${styles.border} pt-3`}>
                      <div className="flex justify-between items-center">
                        <span className={`${styles.text} font-semibold`}>{t.price}</span>
                        <span className="font-bold text-[#ff9500] text-xl">€4.90</span>
                      </div>
                    </div>
                  </div>
                  <div className={`mt-4 p-3 ${theme === "dark" ? "bg-[#2d2d2d]" : "bg-gray-100"} rounded-lg`}>
                    <p className={styles.text}>{t.processingNote}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                {/* Credit Card Payment */}
                <Card
                  className={`${styles.cardBg} ${styles.cardBorder} hover:transform hover:-translate-y-1 transition-all duration-200 shadow-lg`}
                >
                  <CardHeader className="text-center">
                    <div className="w-16 h-16 bg-[#ff9500] rounded-full flex items-center justify-center mx-auto mb-4">
                      <CreditCard className="h-8 w-8 text-black" />
                    </div>
                    <CardTitle className={`text-xl font-semibold ${styles.text}`}>{t.creditCardTitle}</CardTitle>
                    <CardDescription className={styles.text}>{t.creditCardDescription}</CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="mb-6">
                      <span className="text-3xl font-bold text-[#ff9500]">{t.creditCardPrice}</span>
                    </div>
                    <Button
                      className="w-full bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold py-3"
                      onClick={handleCreditCardPayment}
                    >
                      <CreditCard className="h-4 w-4 mr-2" />
                      {t.creditCardButton}
                    </Button>
                  </CardContent>
                </Card>

                {/* SMS Payment */}
                <Card
                  className={`${styles.cardBg} ${styles.cardBorder} hover:transform hover:-translate-y-1 transition-all duration-200 shadow-lg`}
                >
                  <CardHeader className="text-center">
                    <div className="w-16 h-16 bg-[#ff9500] rounded-full flex items-center justify-center mx-auto mb-4">
                      <Mail className="h-8 w-8 text-black" />
                    </div>
                    <CardTitle className={`text-xl font-semibold ${styles.text}`}>{t.smsTitle}</CardTitle>
                    <CardDescription className={styles.text}>{t.smsDescription}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-center">
                        <p className={`${styles.text} mb-2`}>{t.smsInstructions}</p>
                        <div
                          className={`${theme === "dark" ? "bg-[#2d2d2d]" : "bg-gray-100"} p-4 rounded-lg border border-[#ff9500]/20`}
                        >
                          <span className="text-2xl font-bold text-[#ff9500]">{t.smsNumber}</span>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className={`text-sm ${styles.text} mb-2`}>{t.smsPrice}</p>
                        <div className={`${theme === "dark" ? "bg-[#2d2d2d]" : "bg-gray-100"} p-3 rounded-lg`}>
                          <p className={`text-xs ${styles.text}`}>{t.smsNote}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Back Button */}
              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={resetToForm}
                  className={`${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500]`}
                >
                  {t.backToForm}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Thank You Page */}
      {showThankYou && (
        <div className={`fixed inset-0 ${styles.bg} z-50 overflow-y-auto`}>
          <div className="min-h-screen py-8 px-4">
            <div className="container mx-auto max-w-4xl">
              {/* Success Header */}
              <div className="text-center mb-8">
                <div className="w-24 h-24 bg-[#22c55e] rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="h-12 w-12 text-white" />
                </div>
                <h1 className={`text-3xl md:text-4xl font-bold ${styles.text} mb-4`}>{t.thankYouTitle}</h1>
                <p className={`text-lg ${styles.text}`}>{t.thankYouSubtitle}</p>
              </div>

              {/* Payment Confirmation */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} mb-8 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={`text-xl ${styles.text} flex items-center`}>
                    <CheckCircle className="h-6 w-6 text-[#22c55e] mr-2" />
                    {t.paymentConfirmed}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className={styles.text}>{t.orderNumber}</span>
                        <span className={`font-medium ${styles.text}`}>{orderNumber}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={styles.text}>{t.transactionId}</span>
                        <span className={`font-medium ${styles.text}`}>{transactionId}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={styles.text}>{t.phoneNumber}</span>
                        <span className={`font-medium ${styles.text}`}>{phoneNumber}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className={styles.text}>{t.email}</span>
                        <span className={`font-medium ${styles.text}`}>{email}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className={styles.text}>{t.estimatedDelivery}</span>
                        <span className={`font-medium text-[#ff9500]`}>{t.deliveryTime}</span>
                      </div>
                      <div className={`border-t ${styles.border} pt-3`}>
                        <div className="flex justify-between items-center">
                          <span className={`${styles.text} font-semibold`}>{t.paymentAmount}</span>
                          <span className="font-bold text-[#22c55e] text-xl">€4.90</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Email Notification Info */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} mb-8 shadow-lg`}>
                <CardHeader>
                  <CardTitle className={`text-xl ${styles.text} flex items-center`}>
                    <Mail className="h-6 w-6 text-[#ff9500] mr-2" />
                    {t.emailSentTitle}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-[#ff9500]/10 border border-[#ff9500]/20 p-4 rounded-lg">
                      <p className={`${styles.text} mb-2`}>
                        <strong className="text-[#ff9500]">{t.emailSentMessage}</strong>
                      </p>
                      <p className={`text-sm ${styles.text}`}>{t.checkEmailNote}</p>
                    </div>
                    <div className={`${theme === "dark" ? "bg-[#2d2d2d]" : "bg-gray-100"} p-4 rounded-lg`}>
                      <p className={`text-sm ${styles.text}`}>
                        <strong>📧 Email:</strong> {email}
                      </p>
                      <p className={`text-sm ${styles.textSecondary} mt-2`}>{t.supportNote}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  onClick={startNewSearch}
                  className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold px-8 py-3"
                >
                  <Search className="h-4 w-4 mr-2" />
                  {t.newSearch}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    // Simulate receipt download
                    alert("Receipt download would be implemented here")
                  }}
                  className={`${styles.inputBorder} ${styles.text} bg-transparent hover:bg-[#ff9500]/20 hover:text-[#ff9500] hover:border-[#ff9500] px-8 py-3`}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  {t.downloadReceipt}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className={`${styles.footerBg} ${styles.border} border-t py-12`}>
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Phone className="h-6 w-6 text-[#ff9500]" />
                <span className={`font-bold ${styles.text}`}>PhoneFinder</span>
              </div>
              <p className={`${styles.text} text-sm`}>{t.footerDescription}</p>
            </div>

            <div>
              <h3 className={`font-semibold mb-4 ${styles.text}`}>{t.service}</h3>
              <ul className={`space-y-2 text-sm ${styles.text}`}>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.howItWorks}
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.pricing}
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.faq}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className={`font-semibold mb-4 ${styles.text}`}>{t.support}</h3>
              <ul className={`space-y-2 text-sm ${styles.text}`}>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.contactUs}
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.helpCenter}
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.reportIssue}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className={`font-semibold mb-4 ${styles.text}`}>{t.legal}</h3>
              <ul className={`space-y-2 text-sm ${styles.text}`}>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.privacyPolicy}
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.termsOfService}
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-[#ff9500] transition-colors">
                    {t.cookiePolicy}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className={`${styles.border} border-t mt-8 pt-8 text-center`}>
            <p className={`${styles.text} text-sm`}>{t.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
}
