"use client"

import React, { useState, useEffect } from "react"
import { loadStripe } from "@stripe/stripe-js"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  Phone,
  Mail,
  Search,
  Clock,
  CreditCard,
  Globe,
  Loader2,
  CheckCircle,
  X,
  XCircle,
  Sun,
  Moon,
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
  HelpCircle,
} from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useTranslations } from "@/lib/translations"
import { useTheme } from "@/contexts/ThemeContext"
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
  // Force rebuild v2.4 - 2025-01-11
  // Use global theme context
  const { theme, language, toggleTheme, isLoaded } = useTheme()
  
  const [phoneNumber, setPhoneNumber] = useState("")
  const [email, setEmail] = useState("")
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [showSearching, setShowSearching] = useState(false)
  const [showPaymentInstructions, setShowPaymentInstructions] = useState(false)
  const [showThankYou, setShowThankYou] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)
  const [isDialogReady, setIsDialogReady] = useState(true) // Set to true immediately
  const [currentPrice, setCurrentPrice] = useState("4.90")
  const [priceLoaded, setPriceLoaded] = useState(false)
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

  const t = useTranslations(language)

  const searchSteps = [t.searchingStep1, t.searchingStep2, t.searchingStep4]

  // Hydration check to prevent SSR/CSR mismatches
  useEffect(() => {
    setIsHydrated(true)
    // Add delay to ensure portals are ready
    setTimeout(() => {
      setIsDialogReady(true)
    }, 100)
  }, [])

  // Handle order recovery from email link
  useEffect(() => {
    if (!isHydrated) return
    
    const handleRecovery = async () => {
      // Check if there's a recover parameter in the URL
      const urlParams = new URLSearchParams(window.location.search)
      const recoverId = urlParams.get('recover')
      
      if (recoverId) {
        try {
          // Fetch the search details
          const response = await fetch(`/api/lookup/recover?id=${recoverId}`)
          if (response.ok) {
            const data = await response.json()
            
            // Pre-fill the form with recovered data
            setPhoneNumber(data.phone_number)
            setEmail(data.email)
            
            // Store searchId for later use
            if (typeof window !== 'undefined') {
              localStorage.setItem('searchId', recoverId)
            }
            
            // Automatically proceed to payment instructions
            setTimeout(() => {
              setShowSearching(true)
              setSearchStep(searchSteps.length - 1)
              setSearchResult("found")
              
              setTimeout(() => {
                setShowSearching(false)
                setShowPaymentInstructions(true)
              }, 1500)
            }, 500)
          }
        } catch (error) {
          console.error('Error recovering order:', error)
        }
      }
    }
    
    handleRecovery()
  }, [isHydrated])

  // Initialize component and ensure all dialogs are closed on mount
  useEffect(() => {
    if (!isHydrated) return // Wait for hydration
    
    // Force close all dialogs on component mount/page refresh
    setShowConfirmation(false)
    setShowSearching(false)
    setShowPaymentInstructions(false)
    setShowThankYou(false)
    setIsInitialized(true)
    
    // Clean up any potential lingering overlays after a delay
    setTimeout(() => {
      const overlays = document.querySelectorAll('[data-radix-dialog-overlay]')
      overlays.forEach(overlay => overlay.remove())
    }, 100)
    
    // Load current price
    loadCurrentPrice()
  }, [isHydrated])
  
  // Load current price from API
  const loadCurrentPrice = async () => {
    try {
      const response = await fetch('/api/price')
      if (response.ok) {
        const data = await response.json()
        setCurrentPrice(data.price.toFixed(2))
        setPriceLoaded(true)
      } else {
        console.warn('Failed to load current price, using default')
        setPriceLoaded(true)
      }
    } catch (error) {
      console.error('Error loading current price:', error)
      setPriceLoaded(true)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (phoneNumber && email) {
      // Ensure portal container exists before opening dialog
      if (typeof document !== 'undefined' && !document.getElementById('radix-portal-container')) {
        const container = document.createElement('div')
        container.id = 'radix-portal-container'
        document.body.appendChild(container)
      }
      
      // Ensure all other dialogs are closed before showing confirmation
      setShowSearching(false)
      setShowPaymentInstructions(false)
      setShowThankYou(false)
      
      // Small delay to ensure portal is ready
      setTimeout(() => {
        setShowConfirmation(true)
      }, 50)
    }
  }

  const handleConfirmOrder = () => {
    console.log("Order confirmed:", { phoneNumber, email })
    
    // Store the phone number and email in localStorage so we can access it on the payment success page
    if (typeof window !== 'undefined') {
      localStorage.setItem('phoneNumber', phoneNumber)
      localStorage.setItem('email', email)
    }
    
    // Ensure proper dialog transition
    setShowConfirmation(false)
    // Small delay to ensure previous dialog closes completely
    setTimeout(() => {
      setShowSearching(true)
      setSearchStep(0)
      setSearchResult("searching")
      startSearch()
    }, 100)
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
      })

      const data = await response.json()

      // Simulate the progressive steps for UI experience
      const searchInterval = setInterval(() => {
        setSearchStep((prev) => {
          if (prev < searchSteps.length - 1) {
            return prev + 1
          } else {
            clearInterval(searchInterval)
            // Set the actual result from API
            if (response.ok && data.found) {
              setSearchResult("found")
              // Store the searchId in localStorage for the payment success page
              if (typeof window !== 'undefined' && data.searchId) {
                console.log('Storing searchId in localStorage:', data.searchId);
                localStorage.setItem('searchId', data.searchId)
              } else {
                console.log('No searchId received from lookup API:', data);
              }
            } else {
              setSearchResult("not-found")
            }
            return prev
          }
        })
      }, 1500) // Each step takes 1.5 seconds
    } catch (error) {
      // Handle network errors
      const searchInterval = setInterval(() => {
        setSearchStep((prev) => {
          if (prev < searchSteps.length - 1) {
            return prev + 1
          } else {
            clearInterval(searchInterval)
            setSearchResult("not-found")
            return prev
          }
        })
      }, 1500)
    }
  }

  const handleProceedToPayment = () => {
    setShowSearching(false)
    
    // Small delay to ensure previous dialog closes completely
    setTimeout(() => {
      setShowPaymentInstructions(true)
    }, 100)
    
    // Also store the phone number and email in localStorage for the payment success page
    if (typeof window !== 'undefined') {
      localStorage.setItem('phoneNumber', phoneNumber)
      localStorage.setItem('email', email)
    }
  }

  const handleCreditCardPayment = async () => {
    try {
      // Get the searchId from localStorage
      const searchId = typeof window !== 'undefined' ? localStorage.getItem('searchId') : null;
      
      console.log('Retrieved searchId for payment:', searchId);
      
      // Call our API to create a Stripe checkout session
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber,
          email,
          orderNumber,
          searchId, // Include the searchId in the payment request
        }),
      })

      const data = await response.json()
      
      // Debugging logs
      console.log('Payment API Response:', response);
      console.log('Payment API Data:', data);

      if (!response.ok) {
        console.error("Failed to create checkout session - HTTP error:", response.status, data);
        return;
      }

      if (!data.sessionId) {
        console.error("Failed to create checkout session - No session ID returned", data);
        return;
      }

      // Redirect to Stripe checkout using the session URL
      console.log("Redirecting to Stripe checkout:", data.url);
      window.location.href = data.url;
    } catch (error) {
      console.error("Payment error:", error);
    }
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
    // Reset search state as well
    setSearchStep(0)
    setSearchResult("searching")
  }

  const startNewSearch = () => {
    setShowThankYou(false)
    setPhoneNumber("")
    setEmail("")
    // Reset search state
    setSearchStep(0)
    setSearchResult("searching")
  }

  // Add escape key handler for emergency dialog closing
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        // Force close all dialogs when escape is pressed
        setShowConfirmation(false)
        setShowSearching(false)
        setShowPaymentInstructions(false)
        setShowThankYou(false)
        
        // Clean up any lingering overlays
        setTimeout(() => {
          const overlays = document.querySelectorAll('[data-radix-dialog-overlay]')
          overlays.forEach(overlay => overlay.remove())
        }, 100)
      }
    }
    
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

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
      } else if (typeof aValue === 'string' && typeof bValue === 'string' && !isNaN(Date.parse(aValue)) && !isNaN(Date.parse(bValue))) {
        comparison = new Date(aValue).getTime() - new Date(bValue).getTime()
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
      } else if (typeof aValue === 'string' && typeof bValue === 'string' && !isNaN(Date.parse(aValue)) && !isNaN(Date.parse(bValue))) {
        comparison = new Date(aValue).getTime() - new Date(bValue).getTime()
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

  // Theme-based styles - updated with better colors
  const themeStyles = {
    dark: {
      bg: "bg-[#262733]",          // oklch(0.18 0.01 260) equivalent
      headerBg: "bg-[#2e2f3d]",    // oklch(0.22 0.01 260)
      footerBg: "bg-[#2e2f3d]",
      cardBg: "bg-[#2e2f3d]",
      cardBorder: "border-[#3d3e4f]",  // oklch(0.27 0.01 260)
      inputBg: "bg-[#3d3e4f]",
      inputBorder: "border-[#4a4b5e]",
      text: "text-[#e8e9f0]",      // oklch(0.92 0.01 260)
      textSecondary: "text-[#b4b5c5]", // oklch(0.72 0.01 260)
      textMuted: "text-[#b4b5c5]",
      border: "border-[#4a4b5e]",
      hoverBg: "hover:bg-[#3d3e4f]",
      dialogBg: "bg-[#2e2f3d]",
    },
    light: {
      bg: "bg-[#f5f5f8]",          // oklch(0.96 0.008 260)
      headerBg: "bg-[#fcfcfe]",    // oklch(0.99 0.005 260)
      footerBg: "bg-[#fcfcfe]",
      cardBg: "bg-[#fcfcfe]",
      cardBorder: "border-[#e5e6ea]",
      inputBg: "bg-white",
      inputBorder: "border-[#e5e6ea]",
      text: "text-[#3a3b45]",      // oklch(0.25 0.01 260)
      textSecondary: "text-[#7a7b8a]", // oklch(0.50 0.01 260)
      textMuted: "text-[#7a7b8a]",
      border: "border-[#e5e6ea]",
      hoverBg: "hover:bg-white",
      dialogBg: "bg-[#fcfcfe]",
    },
  }

  const styles = themeStyles[theme]

  // Hide content until theme is loaded to prevent theme flash
  if (!isLoaded) {
    return (
      <div className="min-h-screen" style={{ opacity: 0 }}>
        {/* Invisible content to prevent flash */}
      </div>
    )
  }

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
      {/* Deployment Version Indicator - v2.4 */}
      <div className="fixed top-16 right-4 z-50 bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold">
        v2.4
      </div>
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 ${styles.border} border-b backdrop-blur-lg bg-opacity-80`}
        style={{
          backgroundColor: theme === 'dark' 
            ? 'rgba(46, 47, 61, 0.8)'  // 80% opacity of #2e2f3d
            : 'rgba(252, 252, 254, 0.8)'  // 80% opacity of #fcfcfe
        }}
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
                <a href="/contact" className={`${styles.text} hover:text-[#ff9500] transition-colors`}>
                  {t.contact}
                </a>
              </nav>
              <Button
                onClick={toggleTheme}
                variant="outline"
                size="sm"
                className={`${styles.inputBorder} ${styles.text} hover:bg-[#ff9500] hover:text-white bg-transparent`}
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              {/* Language switcher hidden */}
            </div>
          </div>
        </div>
      </header>

      {/* Order Confirmation Dialog - Only render after hydration and dialog ready */}
      {isLoaded && isDialogReady && (
        <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
          <DialogContent className={`${styles.dialogBg} ${styles.border} border rounded-lg`}>
            <DialogHeader>
              <DialogTitle className={styles.text}>{t.dialogTitle}</DialogTitle>
              <DialogDescription className={styles.textSecondary}>
                {t.dialogDescription}
              </DialogDescription>
            </DialogHeader>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className={styles.textSecondary}>{t.phoneNumber}</span>
              <span className={styles.text}>{phoneNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className={styles.textSecondary}>{t.email}</span>
              <span className={styles.text}>{email}</span>
            </div>
            <div className="flex justify-between">
              <span className={styles.textSecondary}>{t.price}</span>
              <span className={styles.text}>€{currentPrice}</span>
            </div>
            <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-md">
              <p className="text-[#d97706] font-medium">{t.importantNote}</p>
              <p className="text-[#d97706] text-sm mt-1">{t.paymentNote}</p>
              <p className="text-[#d97706] text-sm mt-1">{t.instructionsNote}</p>
            </div>
            <div className="flex space-x-3 pt-4">
              <Button
                onClick={() => setShowConfirmation(false)}
                variant="outline"
                className={`${styles.inputBorder} ${styles.text} hover:bg-[#ff9500] hover:text-black bg-transparent`}
              >
                {t.cancel}
              </Button>
              <Button
                onClick={handleConfirmOrder}
                className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
              >
                {t.confirm}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      )}

      {/* Searching Dialog - Only render after hydration and dialog ready */}
      {isLoaded && isDialogReady && (
      <Dialog open={showSearching} onOpenChange={(open) => {
        setShowSearching(open)
        if (!open) {
          // Clean up state when dialog is closed
          setSearchStep(0)
          setSearchResult("searching")
        }
      }}>
        <DialogContent className={`${styles.dialogBg} ${styles.border} border rounded-lg`}>
          <DialogHeader>
            <DialogTitle className={styles.text}>{t.searchingTitle}</DialogTitle>
            <DialogDescription className={styles.textSecondary}>
              {t.searchingSubtitle}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="flex items-center justify-center">
              <div className="relative">
                {/* Change the circle color based on search result */}
                <div className={`w-24 h-24 rounded-full border-4 ${
                  searchResult === 'found' ? 'border-green-500' : 
                  searchResult === 'not-found' ? 'border-red-500' : 'border-[#ff9500]'
                } border-t-transparent ${searchResult === 'searching' ? 'animate-spin' : ''}`}></div>
                <Phone className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 ${searchResult === 'searching' ? 'text-[#ff9500]' : 'hidden'}`} />
                <CheckCircle className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-8 w-8 ${
                  searchResult === 'found' ? 'text-green-500' : 
                  searchResult === 'not-found' ? 'text-red-500' : 'hidden'
                }`} />
              </div>
            </div>
            <div className="space-y-4">
              {searchSteps.map((label, step) => (
                <div
                  key={step}
                  className={`flex items-center p-3 rounded-lg ${
                    searchStep >= step
                      ? `${styles.cardBg} ${styles.cardBorder} border`
                      : "bg-gray-100/10 border border-gray-700"
                  }`}
                >
                  {searchStep > step ? (
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  ) : searchStep === step && (searchResult === 'found' || searchResult === 'not-found') ? (
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  ) : searchStep === step && searchResult === 'searching' ? (
                    <Loader2 className="h-5 w-5 text-[#ff9500] mr-3 animate-spin" />
                  ) : searchResult === 'searching' ? (
                    <div className="h-5 w-5 rounded-full border border-gray-500 mr-3"></div>
                  ) : null}
                  <span
                    className={
                      searchStep >= step ? styles.text : `${styles.textSecondary} text-gray-500`
                    }
                  >
                    {label}
                  </span>
                </div>
              ))}
            </div>
            {searchResult === 'searching' && (
              <p className={`text-center ${styles.textSecondary}`}>
                {t.searchingProgress}
              </p>
            )}
            {searchResult === "found" && (
              <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-md">
                <p className="text-green-500 text-center font-medium">
                  {t.ownerFound}
                </p>
                <Button
                  onClick={handleProceedToPayment}
                  className="w-full mt-4 bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                >
                  {t.proceedToPayment}
                </Button>
              </div>
            )}
            {searchResult === "not-found" && (
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-md">
                <p className="text-red-500 text-center">
                  {t.ownerNotFound}
                </p>
                <p className="text-red-500 text-center text-sm mt-1">
                  {t.notFoundMessage}
                </p>
                <Button
                  onClick={handleTryAgain}
                  variant="outline"
                  className="w-full mt-4 bg-transparent border border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                >
                  {t.tryAgain}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      )}

      {/* Payment Instructions Dialog - Only render after hydration and dialog ready */}
      {isHydrated && isDialogReady && (
      <Dialog open={showPaymentInstructions} onOpenChange={setShowPaymentInstructions}>
        <DialogContent className={`${styles.dialogBg} ${styles.border} border rounded-lg max-w-2xl`}>
          <DialogHeader>
            <DialogTitle className={styles.text}>{t.paymentTitle}</DialogTitle>
            <DialogDescription className={styles.textSecondary}>
              {t.paymentSubtitle}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-md">
              <h3 className={`font-semibold ${styles.text} mb-2`}>{t.orderDetails}</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className={styles.textSecondary}>{t.phoneNumber}</span>
                  <span className={styles.text}>{phoneNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className={styles.textSecondary}>{t.email}</span>
                  <span className={styles.text}>{email}</span>
                </div>
                <div className="flex justify-between">
                  <span className={styles.textSecondary}>{t.price}</span>
                  <span className={styles.text}>€{currentPrice}</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Credit Card Payment */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} border rounded-lg`}>
                <CardHeader>
                  <CardTitle className={`flex items-center ${styles.text}`}>
                    <CreditCard className="h-5 w-5 mr-2 text-[#ff9500]" />
                    {t.creditCardTitle}
                  </CardTitle>
                  <CardDescription className={styles.textSecondary}>
                    {t.creditCardDescription}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-2xl font-bold text-[#ff9500]">
                      €{currentPrice}
                    </div>
                    <Button
                      onClick={handleCreditCardPayment}
                      className="w-full bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                    >
                      {t.creditCardButton}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* SMS Payment */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} border rounded-lg`}>
                <CardHeader>
                  <CardTitle className={`flex items-center ${styles.text}`}>
                    <Phone className="h-5 w-5 mr-2 text-[#ff9500]" />
                    {t.smsTitle}
                  </CardTitle>
                  <CardDescription className={styles.textSecondary}>
                    {t.smsDescription}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className={styles.textSecondary}>{t.smsInstructions}</p>
                      <p className={`text-xl font-bold ${styles.text} mt-2`}>
                        {t.smsNumber}
                      </p>
                    </div>
                    <div className={`p-3 rounded-md ${styles.cardBg} ${styles.cardBorder} border`}>
                      <p className={styles.textSecondary}>Cost: €{currentPrice} (standard SMS rates apply)</p>
                    </div>
                    <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-md">
                      <p className="text-blue-500 text-sm">
                        {t.smsNote}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-md">
              <p className="text-yellow-500 text-sm">
                {t.processingNote}
              </p>
            </div>

            <div className="flex justify-between">
              <Button
                onClick={() => {
                  setShowPaymentInstructions(false)
                  setShowSearching(true)
                }}
                variant="outline"
                className={`${styles.inputBorder} ${styles.text} hover:bg-[#ff9500] hover:text-black bg-transparent`}
              >
                {t.backToForm}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      )}

      {/* Thank You Dialog - Only render after hydration and dialog ready */}
      {isHydrated && isDialogReady && (
      <Dialog open={showThankYou} onOpenChange={setShowThankYou}>
        <DialogContent className={`${styles.dialogBg} ${styles.border} border rounded-lg`}>
          <DialogHeader>
            <DialogTitle className={`flex items-center ${styles.text}`}>
              <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
              {t.thankYouTitle}
            </DialogTitle>
            <DialogDescription className={styles.textSecondary}>
              {t.thankYouSubtitle}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6">
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-md">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-green-500 font-medium">{t.paymentConfirmed}</span>
              </div>
              <div className="flex justify-between mt-2">
                <span className={styles.textSecondary}>{t.paymentAmount}</span>
                <span className="text-green-500">€{currentPrice}</span>
              </div>
            </div>

            <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-md">
              <h3 className={`font-semibold ${styles.text} mb-2`}>
                {t.emailSentTitle}
              </h3>
              <p className={styles.textSecondary}>
                {t.emailSentMessage}
              </p>
              <p className={`text-sm mt-2 ${styles.textSecondary}`}>
                {t.checkEmailNote}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <span className={styles.textSecondary}>{t.orderNumber}</span>
                <span className={styles.text}>{orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className={styles.textSecondary}>{t.transactionId}</span>
                <span className={styles.text}>{transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className={styles.textSecondary}>{t.estimatedDelivery}</span>
                <span className={styles.text}>{t.deliveryTime}</span>
              </div>
            </div>

            <div className="p-3 bg-blue-500/10 border border-blue-500/330 rounded-md">
              <p className="text-blue-500 text-sm">
                {t.supportNote}
              </p>
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={startNewSearch}
                variant="outline"
                className={`${styles.inputBorder} ${styles.text} hover:bg-[#ff9500] hover:text-black bg-transparent`}
              >
                {t.newSearch}
              </Button>
              <Button
                onClick={() => setShowThankYou(false)}
                className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
              >
                {t.downloadReceipt}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      )}

      {/* Admin Section */}
      {showAdmin ? (
        <div className="py-8 px-4">
          {/* ... existing admin code ... */}
          <div className="text-center py-20">
            <h2 className={styles.text}>Admin section would be here</h2>
            <Button
              onClick={() => setShowAdmin(false)}
              className="mt-4 bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
            >
              Back to Home
            </Button>
          </div>
        </div>
      ) : (
        <main className="container mx-auto px-4 py-8">
          {/* Hero Section */}
          <section className="text-center mb-16">
            <h1 className={`text-4xl md:text-5xl font-bold mb-4 whitespace-pre-line ${styles.text}`}>
              {t.heroTitle}
            </h1>
            <p className={`text-xl ${styles.textSecondary} whitespace-pre-line mb-8`}>
              {t.heroSubtitle}
            </p>
          </section>

          {/* Combined Search Form and Info Section */}
          <section className="mb-16">
            <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {/* Search Form - Left Column */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} border rounded-lg shadow-lg h-fit`}>
                <CardHeader>
                  <CardTitle className={styles.text}>{t.formTitle}</CardTitle>
                  <CardDescription className={styles.textSecondary}>
                    {t.formDescription}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label htmlFor="phone" className={`block text-sm font-medium mb-2 ${styles.text}`}>
                        {t.phoneLabel}
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-600" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder={t.phonePlaceholder}
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          className={`pl-10 bg-white text-gray-900 border-gray-300 placeholder:text-gray-500 border rounded-md`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="email" className={`block text-sm font-medium mb-2 ${styles.text}`}>
                        {t.emailLabel}
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-600" />
                        <Input
                          id="email"
                          type="email"
                          placeholder={t.emailPlaceholder}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className={`pl-10 bg-white text-gray-900 border-gray-300 placeholder:text-gray-500 border rounded-md`}
                          required
                        />
                      </div>
                      <div className="mt-2 flex items-center gap-1.5">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" className={`flex items-center gap-1.5 text-sm ${theme === 'dark' ? 'text-white' : 'text-gray-900'} hover:text-[#ff9500] transition-colors`}>
                              <HelpCircle className="h-4 w-4" />
                              <span>{t.whyEmailQuestion}</span>
                            </button>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            <p className="text-sm">{t.whyEmailAnswer}</p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold py-2 px-4 rounded-md transition-colors"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      {t.submitButton}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Info Box - Right Column */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} border rounded-lg shadow-lg flex flex-col justify-between`}>
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <div>
                    <h2 className={`text-xl font-bold mb-3 ${styles.text}`}>
                      {t.infoTitle}
                    </h2>
                    <p className={`mb-4 text-sm ${styles.textSecondary}`}>
                      {t.infoDescription}
                    </p>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 my-4">
                    <div className="text-center">
                      <div className="bg-[#ff9500]/10 p-2 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                        <Search className="h-5 w-5 text-[#ff9500]" />
                      </div>
                      <h3 className={`text-sm font-semibold ${styles.text}`}>{t.fastSearch}</h3>
                    </div>
                    <div className="text-center">
                      <div className="bg-[#ff9500]/10 p-2 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                        <Globe className="h-5 w-5 text-[#ff9500]" />
                      </div>
                      <h3 className={`text-sm font-semibold ${styles.text}`}>{t.reliableSources}</h3>
                    </div>
                    <div className="text-center">
                      <div className="bg-[#ff9500]/10 p-2 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                        <Phone className="h-5 w-5 text-[#ff9500]" />
                      </div>
                      <h3 className={`text-sm font-semibold ${styles.text}`}>{t.secureData}</h3>
                    </div>
                  </div>
                  <div className="text-center">
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${styles.textSecondary} bg-[#ff9500]/10`}>
                      <Image 
                        src="/faces-detail.png" 
                        alt="Trusted customers" 
                        width={120} 
                        height={30} 
                        className="h-[30px] w-auto object-contain"
                      />
                      {t.trustBadge}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* Steps */}
          <section className="mb-16">
            <h2 className={`text-3xl font-bold text-center mb-12 whitespace-pre-line ${styles.text}`}>
              {t.stepsHeading}
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className={`p-6 rounded-lg ${styles.cardBg} ${styles.cardBorder} border`}>
                <div className="text-4xl font-bold text-[#ff9500] mb-4">1</div>
                <h3 className={`text-xl font-semibold mb-3 ${styles.text}`}>
                  {t.step1Title}
                </h3>
                <p className={styles.textSecondary}>
                  {t.step1Description}
                </p>
              </div>
              <div className={`p-6 rounded-lg ${styles.cardBg} ${styles.cardBorder} border`}>
                <div className="text-4xl font-bold text-[#ff9500] mb-4">2</div>
                <h3 className={`text-xl font-semibold mb-3 ${styles.text}`}>
                  {t.step2Title}
                </h3>
                <p className={styles.textSecondary}>
                  {t.step2Description}
                </p>
              </div>
              <div className={`p-6 rounded-lg ${styles.cardBg} ${styles.cardBorder} border`}>
                <div className="text-4xl font-bold text-[#ff9500] mb-4">3</div>
                <h3 className={`text-xl font-semibold mb-3 ${styles.text}`}>
                  {t.step3Title}
                </h3>
                <p className={styles.textSecondary}>
                  {t.step3Description}
                </p>
              </div>
            </div>
          </section>

          {/* Testimonials */}
          <section className="mb-16">
            <h2 className={`text-3xl font-bold text-center mb-4 ${styles.text}`}>
              {t.testimonialsTitle}
            </h2>
            <p className={`text-center mb-12 ${styles.textSecondary}`}>
              {t.testimonialsSubtitle}
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Testimonial 1 */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} border`}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 mr-3 rounded-full overflow-hidden flex-shrink-0">
                      <Image 
                        src="/face1.png" 
                        alt="User testimonial" 
                        width={48} 
                        height={48} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-yellow-400 flex">
                      {[...Array(5)].map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className={`mb-4 ${styles.textSecondary}`}>
                    "{t.testimonial1Text}"
                  </p>
                  <div>
                    <p className={`font-semibold ${styles.text}`}>{t.testimonial1Name}</p>
                    <p className={styles.textSecondary}>{t.testimonial1Role}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Testimonial 2 */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} border`}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 mr-3 rounded-full overflow-hidden flex-shrink-0">
                      <Image 
                        src="/face2.png" 
                        alt="User testimonial" 
                        width={48} 
                        height={48} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-yellow-400 flex">
                      {[...Array(5)].map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className={`mb-4 ${styles.textSecondary}`}>
                    "{t.testimonial2Text}"
                  </p>
                  <div>
                    <p className={`font-semibold ${styles.text}`}>{t.testimonial2Name}</p>
                    <p className={styles.textSecondary}>{t.testimonial2Role}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Testimonial 3 */}
              <Card className={`${styles.cardBg} ${styles.cardBorder} border`}>
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 mr-3 rounded-full overflow-hidden flex-shrink-0">
                      <Image 
                        src="/face3.png" 
                        alt="User testimonial" 
                        width={48} 
                        height={48} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-yellow-400 flex">
                      {[...Array(5)].map((_, i) => (
                        <span key={i}>★</span>
                      ))}
                    </div>
                  </div>
                  <p className={`mb-4 ${styles.textSecondary}`}>
                    "{t.testimonial3Text}"
                  </p>
                  <div>
                    <p className={`font-semibold ${styles.text}`}>{t.testimonial3Name}</p>
                    <p className={`${styles.textSecondary}`}>{t.testimonial3Role}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        </main>
      )}

      {/* Footer */}
      <footer className={`${styles.footerBg} ${styles.border} border-t py-12`}>
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Phone className="h-6 w-6 text-[#ff9500]" />
                <h3 className={`text-lg font-bold ${styles.text}`}>PhoneFinder</h3>
              </div>
              <p className={styles.textSecondary}>
                {t.footerDescription}
              </p>
            </div>
            <div>
              <h4 className={`font-semibold mb-4 ${styles.text}`}>{t.service}</h4>
              <ul className="space-y-2">
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.pricing}</a></li>
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.howItWorks}</a></li>
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.faq}</a></li>
              </ul>
            </div>
            <div>
              <h4 className={`font-semibold mb-4 ${styles.text}`}>{t.support}</h4>
              <ul className="space-y-2">
                <li><a href="/contact" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.contactUs}</a></li>
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.helpCenter}</a></li>
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.reportIssue}</a></li>
              </ul>
            </div>
            <div>
              <h4 className={`font-semibold mb-4 ${styles.text}`}>{t.legal}</h4>
              <ul className="space-y-2">
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.privacyPolicy}</a></li>
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.termsOfService}</a></li>
                <li><a href="#" className={`${styles.textSecondary} hover:text-[#ff9500] transition-colors`}>{t.cookiePolicy}</a></li>
              </ul>
            </div>
          </div>
          <div className={`pt-8 border-t ${styles.border} text-center ${styles.textSecondary}`}>
            <p>{t.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
