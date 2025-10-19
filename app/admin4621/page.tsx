"use client"

import React, { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Phone,
  Download,
  Filter,
  DollarSign,
  RefreshCw,
  Users,
  Plus,
  Edit,
  Trash2,
  Upload,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Settings,
  Save,
  Mail,
  LogOut,
  Building2,
} from "lucide-react"
import { getBrowserSupabase } from "@/lib/supabase/client"

type Contact = {
  id: number
  phoneContact: number
  firstName: string | null
  lastName: string | null
  city: string | null
}

type Company = {
  id: number
  company: string | null
  city: string | null
  zip: string | null
  street: string | null
  number: string | null
  phone: string | null
  www: string | null
}

type SearchRecord = {
  id: string
  orderNumber: string
  phoneNumber: string
  userEmail: string
  amount: number
  status: "pending" | "paid" | "failed"
  paymentMethod: "card" | "sms" | "none"
  createdAt: string
  paidAt?: string
  userIp?: string
}

type Setting = {
  id: number
  setting_key: string
  setting_value: string
  created_at: string
  updated_at: string
}

type Settings = {
  price?: number
  adminEmail?: string
  updatedAt?: string
}

type SortField = 'orderNumber' | 'phoneNumber' | 'userEmail' | 'amount' | 'status' | 'paymentMethod' | 'createdAt' | 'phoneContact' | 'firstName' | 'lastName' | 'city' | 'id' | 'company' | 'zip' | 'street' | 'number' | 'phone' | 'www'

type SortDirection = 'asc' | 'desc'

// Mock data for transactions
const mockSearchData: SearchRecord[] = [
  {
    id: "1",
    orderNumber: "ORD-12345678",
    phoneNumber: "+421 905 123 456",
    userEmail: "user@example.com",
    amount: 4.90,
    status: "paid",
    paymentMethod: "card",
    createdAt: "2024-01-15T11:30:00Z",
    paidAt: "2024-01-15T11:31:00Z",
    userIp: "192.168.1.1"
  },
]

export default function AdminDashboard() {
  const router = useRouter()
  const supabase = getBrowserSupabase()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [isHydrated, setIsHydrated] = useState(false)
  
  const [activeSection, setActiveSection] = useState<"transactions" | "contacts" | "companies" | "settings">("transactions")
  
  // Transactions states
  const [searchData, setSearchData] = useState<SearchRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("all")
  const [dateFromFilter, setDateFromFilter] = useState("")
  const [dateToFilter, setDateToFilter] = useState("")
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [pageSize, setPageSize] = useState(50)
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')
  
  // Contacts states
  const [contactsData, setContactsData] = useState<Contact[]>([])
  const [contactsLoading, setContactsLoading] = useState(false)
  const [contactsSortField, setContactsSortField] = useState<SortField>('id')
  const [contactsSortDirection, setContactsSortDirection] = useState<SortDirection>('desc')
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  // Contacts states
  const [contactsSearchTerm, setContactsSearchTerm] = useState("")
  const [contactsPage, setContactsPage] = useState(1)
  const [contactsTotal, setContactsTotal] = useState(0)
  const [contactsTotalPages, setContactsTotalPages] = useState(0)
  const [contactsPageSize, setContactsPageSize] = useState(50)
  
  // Companies states
  const [companiesData, setCompaniesData] = useState<Company[]>([])
  const [companiesLoading, setCompaniesLoading] = useState(false)
  const [companiesSortField, setCompaniesSortField] = useState<SortField>('id')
  const [companiesSortDirection, setCompaniesSortDirection] = useState<SortDirection>('desc')
  const [companiesSearchTerm, setCompaniesSearchTerm] = useState("")
  const [companiesPage, setCompaniesPage] = useState(1)
  const [companiesTotal, setCompaniesTotal] = useState(0)
  const [companiesTotalPages, setCompaniesTotalPages] = useState(0)
  const [companiesPageSize, setCompaniesPageSize] = useState(50)
  const [isCompanyDialogOpen, setIsCompanyDialogOpen] = useState(false)
  const [editingCompany, setEditingCompany] = useState<Company | null>(null)
  const [companyForm, setCompanyForm] = useState({
    id: "",
    company: "",
    city: "",
    zip: "",
    street: "",
    number: "",
    phone: "",
    www: "",
  })

  // Contact dialog states
  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false)
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [contactForm, setContactForm] = useState({
    phoneContact: "",
    firstName: "",
    lastName: "",
    city: ""
  })

  // Force close dialog on hydration to prevent stuck overlays
  useEffect(() => {
    if (isHydrated) {
      // Force close any potentially stuck dialogs
      setIsContactDialogOpen(false)
      
      // Add safety class to body
      document.body.classList.add('no-overlay')
      
      // Clear any portal-related elements that might be stuck
      const portals = document.querySelectorAll('[data-radix-dialog-overlay]')
      portals.forEach(portal => {
        if (portal.parentNode) {
          portal.parentNode.removeChild(portal)
        }
      })
      
      // Also clear any stuck dialog content
      const contents = document.querySelectorAll('[data-radix-dialog-content]')
      contents.forEach(content => {
        if (content.parentNode) {
          content.parentNode.removeChild(content)
        }
      })
      
      // Remove the safety class after cleanup
      setTimeout(() => {
        document.body.classList.remove('no-overlay')
      }, 100)
    }
  }, [isHydrated])

  // Handle company form submission
  const handleCompanySubmit = async () => {
    try {
      const method = editingCompany ? 'PUT' : 'POST'
      const body: any = {
        ...(editingCompany && { id: editingCompany.id }),
        ...(companyForm.id ? { id: parseInt(companyForm.id) } : {}),
        company: companyForm.company || null,
        city: companyForm.city || null,
        zip: companyForm.zip || null,
        street: companyForm.street || null,
        number: companyForm.number || null,
        phone: companyForm.phone || null,
        www: companyForm.www || null,
      }

      if (!body.company) {
        alert('Zadajte názov spoločnosti')
        return
      }

      const response = await fetch('/api/admin/companies', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || 'Failed to save company')
      }
      await loadCompaniesData()
      setCompanyForm({ id: "", company: "", city: "", zip: "", street: "", number: "", phone: "", www: "" })
      setEditingCompany(null)
      setIsCompanyDialogOpen(false)
    } catch (error) {
      console.error('Failed to save company:', error)
      alert('Chyba pri ukladaní spoločnosti')
    }
  }

  // Handle company deletion
  const handleCompanyDelete = async (companyId: number) => {
    if (!confirm('Naozaj chcete zmazať túto spoločnosť?')) return
    try {
      const response = await fetch(`/api/admin/companies?id=${companyId}`, { method: 'DELETE' })
      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || 'Failed to delete company')
      }
      await loadCompaniesData()
    } catch (error) {
      console.error('Failed to delete company:', error)
      alert('Chyba pri mazaní spoločnosti')
    }
  }

  // Handle company edit
  const handleCompanyEdit = (c: Company) => {
    setEditingCompany(c)
    setCompanyForm({
      id: String(c.id || ''),
      company: c.company || '',
      city: c.city || '',
      zip: c.zip || '',
      street: c.street || '',
      number: c.number || '',
      phone: c.phone || '',
      www: c.www || '',
    })
    setIsCompanyDialogOpen(true)
  }

  // Settings states
  const [settings, setSettings] = useState<Settings | null>(null)
  const [settingsLoading, setSettingsLoading] = useState(false)
  const [settingsLoaded, setSettingsLoaded] = useState(false) // Cache flag
  const [priceValue, setPriceValue] = useState("4.90")
  const [isSavingPrice, setIsSavingPrice] = useState(false)
  const [adminEmailValue, setAdminEmailValue] = useState("")
  const [isSavingAdminEmail, setIsSavingAdminEmail] = useState(false)

  // Load transactions data from API
  const loadSearchData = async (currentPage = page) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== "all" && { status: statusFilter }),
        ...(paymentMethodFilter !== "all" && { paymentMethod: paymentMethodFilter }),
        ...(dateFromFilter && { dateFrom: dateFromFilter }),
        ...(dateToFilter && { dateTo: dateToFilter }),
        page: currentPage.toString(),
        limit: pageSize.toString()
      })
      
      const response = await fetch(`/api/admin/searches?${params}`)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch search records')
      }
      
      const result = await response.json()
      let data = result.data || []
      
      // Apply client-side sorting
      data = data.sort((a: SearchRecord, b: SearchRecord) => {
        let aVal: any = a[sortField as keyof SearchRecord]
        let bVal: any = b[sortField as keyof SearchRecord]
        
        if (sortField === 'amount') {
          aVal = parseFloat(aVal as string)
          bVal = parseFloat(bVal as string)
        } else if (sortField === 'createdAt') {
          aVal = new Date(aVal as string).getTime()
          bVal = new Date(bVal as string).getTime()
        } else {
          aVal = String(aVal).toLowerCase()
          bVal = String(bVal).toLowerCase()
        }
        
        if (sortDirection === 'asc') {
          return aVal > bVal ? 1 : aVal < bVal ? -1 : 0
        } else {
          return aVal < bVal ? 1 : aVal > bVal ? -1 : 0
        }
      })
      
      setSearchData(data)
      setTotal(result.total || 0)
      setTotalPages(Math.ceil((result.total || 0) / pageSize))
      setPage(currentPage)
    } catch (error) {
      console.error("Failed to load search data:", error)
      setSearchData([])
      setTotal(0)
      setTotalPages(0)
    } finally {
      setLoading(false)
    }
  }

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (activeSection === "transactions") {
      if (sortField === field) {
        setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
      } else {
        setSortField(field)
        setSortDirection('asc')
      }
    } else if (activeSection === "contacts") {
      if (contactsSortField === field) {
        setContactsSortDirection(contactsSortDirection === 'asc' ? 'desc' : 'asc')
      } else {
        setContactsSortField(field)
        setContactsSortDirection('asc')
      }
    } else if (activeSection === "companies") {
      if (companiesSortField === field) {
        setCompaniesSortDirection(companiesSortDirection === 'asc' ? 'desc' : 'asc')
      } else {
        setCompaniesSortField(field)
        setCompaniesSortDirection('asc')
      }
    }
  }

  // Get sort icon
  const getSortIcon = (field: SortField) => {
    const currentSortField = activeSection === "transactions" ? sortField : activeSection === "contacts" ? contactsSortField : companiesSortField
    const currentSortDirection = activeSection === "transactions" ? sortDirection : activeSection === "contacts" ? contactsSortDirection : companiesSortDirection
    
    if (currentSortField === field) {
      return currentSortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
    }
    return <ArrowUpDown className="h-4 w-4" />
  }

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("")
    setStatusFilter("all")
    setPaymentMethodFilter("all")
    setDateFromFilter("")
    setDateToFilter("")
    setPage(1)
  }

  // Load contacts data from API
  const loadContactsData = async (currentPage = contactsPage) => {
    setContactsLoading(true)
    try {
      const params = new URLSearchParams({
        ...(contactsSearchTerm && { search: contactsSearchTerm }),
        page: currentPage.toString(),
        limit: contactsPageSize.toString()
      })
      
      const response = await fetch(`/api/admin/contacts?${params}`)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch contacts')
      }
      
      const result = await response.json()
      let data = result.data || []
      
      // Apply client-side sorting for contacts
      data = data.sort((a: Contact, b: Contact) => {
        let aVal: any = a[contactsSortField as keyof Contact]
        let bVal: any = b[contactsSortField as keyof Contact]
        
        if (contactsSortField === 'phoneContact' || contactsSortField === 'id') {
          aVal = Number(aVal)
          bVal = Number(bVal)
        } else {
          aVal = String(aVal || '').toLowerCase()
          bVal = String(bVal || '').toLowerCase()
        }
        
        if (contactsSortDirection === 'asc') {
          return aVal > bVal ? 1 : aVal < bVal ? -1 : 0
        } else {
          return aVal < bVal ? 1 : aVal > bVal ? -1 : 0
        }
      })
      
      setContactsData(data)
      setContactsTotal(result.total || 0)
      setContactsTotalPages(result.totalPages || 0)
      setContactsPage(currentPage)
    } catch (error) {
      console.error("Failed to load contacts data:", error)
      setContactsData([])
      setContactsTotal(0)
      setContactsTotalPages(0)
    } finally {
      setContactsLoading(false)
    }
  }

  // Load companies data from API
  const loadCompaniesData = async (currentPage = companiesPage) => {
    setCompaniesLoading(true)
    try {
      const params = new URLSearchParams({
        ...(companiesSearchTerm && { search: companiesSearchTerm }),
        page: currentPage.toString(),
        limit: companiesPageSize.toString()
      })
      
      const response = await fetch(`/api/admin/companies?${params}`)
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch companies')
      }
      
      const result = await response.json()
      let data = result.data || []
      
      // Apply client-side sorting for companies
      data = data.sort((a: Company, b: Company) => {
        let aVal: any = a[companiesSortField as keyof Company]
        let bVal: any = b[companiesSortField as keyof Company]
        
        if (companiesSortField === 'id') {
          aVal = Number(aVal)
          bVal = Number(bVal)
        } else {
          aVal = String(aVal || '').toLowerCase()
          bVal = String(bVal || '').toLowerCase()
        }
        
        if (companiesSortDirection === 'asc') {
          return aVal > bVal ? 1 : aVal < bVal ? -1 : 0
        } else {
          return aVal < bVal ? 1 : aVal > bVal ? -1 : 0
        }
      })
      
      setCompaniesData(data)
      setCompaniesTotal(result.total || 0)
      setCompaniesTotalPages(result.totalPages || 0)
      setCompaniesPage(currentPage)
    } catch (error) {
      console.error("Failed to load companies data:", error)
      setCompaniesData([])
      setCompaniesTotal(0)
      setCompaniesTotalPages(0)
    } finally {
      setCompaniesLoading(false)
    }
  }

  // Export companies to CSV
  const exportCompaniesToCSV = () => {
    const headers = ["ID", "Company", "City", "ZIP", "Street", "Number", "Phone", "WWW"]
    const rows = companiesData.map(c => [
      c.id,
      c.company || "",
      c.city || "",
      c.zip || "",
      c.street || "",
      c.number || "",
      c.phone || "",
      c.www || "",
    ])
    const csv = [headers, ...rows]
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `spolocnosti_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  // Handle contact form submission
  const handleContactSubmit = async () => {
    try {
      const method = editingContact ? 'PUT' : 'POST'
      const body = {
        ...(editingContact && { id: editingContact.id }),
        phoneContact: parseInt(contactForm.phoneContact),
        firstName: contactForm.firstName || null,
        lastName: contactForm.lastName || null,
        city: contactForm.city || null
      }

      const response = await fetch('/api/admin/contacts', {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save contact')
      }

      await loadContactsData()
      setContactForm({ phoneContact: "", firstName: "", lastName: "", city: "" })
      setEditingContact(null)
      setIsContactDialogOpen(false)
    } catch (error) {
      console.error('Failed to save contact:', error)
      alert('Chyba pri ukladaní kontaktu')
    }
  }

  // Handle contact deletion
  const handleContactDelete = async (contactId: number) => {
    if (!confirm('Naozaj chcete zmazať tento kontakt?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/contacts?id=${contactId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete contact')
      }

      await loadContactsData()
    } catch (error) {
      console.error('Failed to delete contact:', error)
      alert('Chyba pri mazaní kontaktu')
    }
  }

  // Handle contact edit
  const handleContactEdit = (contact: Contact) => {
    setEditingContact(contact)
    setContactForm({
      phoneContact: contact.phoneContact.toString(),
      firstName: contact.firstName || "",
      lastName: contact.lastName || "",
      city: contact.city || ""
    })
    setIsContactDialogOpen(true)
  }

  // Handle CSV upload
  const handleCsvUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const text = await file.text()
    const lines = text.split('\n').filter(line => line.trim())
    
    const contacts = []
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim())
      if (values.length >= 1 && values[0]) {
        contacts.push({
          phoneContact: parseInt(values[0]) || 0,
          firstName: values[1] || null,
          lastName: values[2] || null,
          city: values[3] || null
        })
      }
    }

    let successCount = 0
    for (const contact of contacts) {
      try {
        const response = await fetch('/api/admin/contacts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(contact),
        })
        
        if (response.ok) {
          successCount++
        }
      } catch (error) {
        console.error('Failed to upload contact:', error)
      }
    }

    alert(`Nahraných ${successCount} z ${contacts.length} kontaktov`)
    await loadContactsData()
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Export contacts to CSV
  const exportContactsToCSV = () => {
    const headers = [
      "ID",
      "Telefónne číslo",
      "Meno",
      "Priezvisko",
      "Mesto"
    ]

    const csvData = contactsData.map(contact => [
      contact.id,
      contact.phoneContact,
      contact.firstName || "",
      contact.lastName || "",
      contact.city || ""
    ])

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `kontakty_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Format date for display
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("sk-SK", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Get status badge
  const getStatusBadge = (status: string) => {
    const statusStyles = {
      paid: "bg-green-100 text-green-800 border-green-200",
      pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      failed: "bg-red-100 text-red-800 border-red-200",
    }
    
    const statusText = {
      paid: "Dokončené",
      pending: "Čaká",
      failed: "Neúspešné"
    }

    return (
      <Badge className={statusStyles[status as keyof typeof statusStyles] || statusStyles.pending}>
        {statusText[status as keyof typeof statusText] || status}
      </Badge>
    )
  }

  // Get payment method text
  const getPaymentMethodText = (method: string) => {
    const methodText = {
      card: "Karta",
      sms: "SMS",
      none: "Žiadny"
    }
    return methodText[method as keyof typeof methodText] || method
  }

  // Load settings data from API with caching
  const loadSettings = async (forceReload = false) => {
    // Skip loading if already loaded and not forcing reload
    if (settingsLoaded && !forceReload) {
      return
    }

    setSettingsLoading(true)
    try {
      const response = await fetch('/api/admin/settings')
      if (response.ok) {
        const result = await response.json()
        setSettings(result.settings)
        setSettingsLoaded(true) // Mark as loaded
        if (result.settings) {
          setPriceValue(result.settings.price?.toString() || "4.90")
          setAdminEmailValue(result.settings.adminEmail || "")
        }
      } else {
        console.error('Failed to load settings')
      }
    } catch (error) {
      console.error('Error loading settings:', error)
    } finally {
      setSettingsLoading(false)
    }
  }

  // Save price setting
  const savePrice = async () => {
    setIsSavingPrice(true)
    try {
      const price = parseFloat(priceValue)
      if (isNaN(price) || price <= 0) {
        alert('Zadajte platnú cenu')
        return
      }

      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ price }),
      })

      if (response.ok) {
        const result = await response.json()
        setSettings(result.settings)
        setSettingsLoaded(true) // Update cache after save
        alert('Cena bola úspešne uložená')
      } else {
        const error = await response.json()
        alert(`Chyba pri ukladaní: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving price:', error)
      alert('Chyba pri ukladaní ceny')
    } finally {
      setIsSavingPrice(false)
    }
  }

  // Save admin email setting
  const saveAdminEmail = async () => {
    setIsSavingAdminEmail(true)
    try {
      // Validate email format if provided
      if (adminEmailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmailValue)) {
        alert('Zadajte platný e-mail')
        return
      }

      const response = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adminEmail: adminEmailValue }),
      })

      if (response.ok) {
        const result = await response.json()
        setSettings(result.settings)
        setSettingsLoaded(true) // Update cache after save
        alert('Admin e-mail bol úspešne uložený')
      } else {
        const error = await response.json()
        alert(`Chyba pri ukladaní: ${error.error}`)
      }
    } catch (error) {
      console.error('Error saving admin email:', error)
      alert('Chyba pri ukladaní admin e-mailu')
    } finally {
      setIsSavingAdminEmail(false)
    }
  }

  // Hydration check to prevent SSR/CSR mismatches
  useEffect(() => {
    setIsHydrated(true)
  }, [])

  // Authentication check - MUST be first
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        
        if (!session) {
          router.push('/admin4621/login')
          return
        }
        
        setIsAuthenticated(true)
        setUserEmail(session.user?.email || null)
      } catch (error) {
        console.error('Auth check error:', error)
        router.push('/admin4621/login')
      } finally {
        setAuthLoading(false)
      }
    }
    
    // Add a small delay to prevent hydration issues
    const timer = setTimeout(checkAuth, 100)
    return () => clearTimeout(timer)
  }, [supabase.auth, router])

  // Cleanup overlays on component unmount
  useEffect(() => {
    return () => {
      // Clean up any remaining overlays when component unmounts
      const portals = document.querySelectorAll('[data-radix-dialog-overlay], [data-radix-dialog-content]')
      portals.forEach(portal => {
        if (portal.parentNode) {
          portal.parentNode.removeChild(portal)
        }
      })
    }
  }, [])

  // Load data on component mount and when filters change
  useEffect(() => {
    if (!isAuthenticated) return
    
    if (activeSection === "transactions") {
      loadSearchData()
    } else if (activeSection === "contacts") {
      loadContactsData()
    } else if (activeSection === "companies") {
      loadCompaniesData()
    } else if (activeSection === "settings") {
      loadSettings()
    }
  }, [activeSection, pageSize, contactsPageSize, companiesPageSize, isAuthenticated])

  // Search debouncing for transactions
  useEffect(() => {
    if (!isAuthenticated || activeSection !== "transactions") return
    
    const timer = setTimeout(() => {
      loadSearchData(1)
    }, 500)
    
    return () => clearTimeout(timer)
  }, [searchTerm, statusFilter, paymentMethodFilter, dateFromFilter, dateToFilter, activeSection, isAuthenticated])

  // Search debouncing for contacts
  useEffect(() => {
    if (!isAuthenticated || activeSection !== "contacts") return
    
    const timer = setTimeout(() => {
      loadContactsData(1)
    }, 500)
    
    return () => clearTimeout(timer)
  }, [contactsSearchTerm, activeSection, isAuthenticated])

  // Search debouncing for companies
  useEffect(() => {
    if (!isAuthenticated || activeSection !== "companies") return
    
    const timer = setTimeout(() => {
      loadCompaniesData(1)
    }, 500)
    
    return () => clearTimeout(timer)
  }, [companiesSearchTerm, activeSection, isAuthenticated])

  // Reload data when sorting changes
  useEffect(() => {
    if (!isAuthenticated) return
    
    if (activeSection === "transactions") {
      loadSearchData()
    } else if (activeSection === "contacts") {
      loadContactsData()
    } else if (activeSection === "companies") {
      loadCompaniesData()
    }
  }, [sortField, sortDirection, contactsSortField, contactsSortDirection, companiesSortField, companiesSortDirection, activeSection, isAuthenticated])

  // Logout function
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      // Clear auth cookie
      document.cookie = 'supabase-auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;'
      router.push('/admin4621/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  // Show loading screen while checking authentication or during hydration
  if (!isHydrated || authLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin text-[#ff9500]" />
          <span>Načítavanie...</span>
        </div>
      </div>
    )
  }

  // Don't render admin content if not authenticated or not hydrated
  if (!isAuthenticated || !isHydrated) {
    return null
  }



  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <header className="bg-[#1a1a1a] border-b border-[#2a2a2a] px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Phone className="h-8 w-8 text-[#ff9500]" />
            <div>
              <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-gray-400">Spravovať majiteľov telefónov a transakcie</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {userEmail && (
              <div className="text-right">
                <p className="text-sm text-white font-medium">{userEmail}</p>
                <p className="text-xs text-gray-400">Administrátor</p>
              </div>
            )}
            <Button
              onClick={() => window.location.href = '/'}
              variant="outline"
              size="sm"
              className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
            >
              Hlavná stránka
            </Button>
            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Odhlásiť
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Section Switcher */}
        <div className="mb-6">
          <div className="flex space-x-4 mb-6">
            <Button
              onClick={() => setActiveSection("transactions")}
              variant={activeSection === "transactions" ? "default" : "outline"}
              className={activeSection === "transactions" ? 
                "bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold" : 
                "border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
              }
            >
              <DollarSign className="h-4 w-4 mr-2" />
              Transakcie
            </Button>
            <Button
              onClick={() => setActiveSection("contacts")}
              variant={activeSection === "contacts" ? "default" : "outline"}
              className={activeSection === "contacts" ? 
                "bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold" : 
                "border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
              }
            >
              <Users className="h-4 w-4 mr-2" />
              Kontakty
            </Button>
            <Button
              onClick={() => setActiveSection("companies")}
              variant={activeSection === "companies" ? "default" : "outline"}
              className={activeSection === "companies" ? 
                "bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold" : 
                "border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
              }
            >
              <Building2 className="h-4 w-4 mr-2" />
              Spoločnosti
            </Button>
            <Button
              onClick={() => setActiveSection("settings")}
              variant={activeSection === "settings" ? "default" : "outline"}
              className={activeSection === "settings" ? 
                "bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold" : 
                "border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
              }
            >
              <Settings className="h-4 w-4 mr-2" />
              Nastavenia
            </Button>
          </div>

          {/* Transactions Section */}
          {activeSection === "transactions" && (
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <DollarSign className="h-5 w-5 text-[#ff9500]" />
                <h2 className="text-xl font-semibold">Transakcie</h2>
              </div>

              {/* Transaction Filters */}
              <Card className="bg-[#1e1e1e] border-[#2d2d2d] mb-6">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div>
                      <Input
                        placeholder="Hľadať..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-white text-gray-900 border-gray-300 placeholder:text-gray-500 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      />
                    </div>
                    <div>
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]">
                          <SelectValue placeholder="Stav" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-300 shadow-lg">
                          <SelectItem value="all" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">Všetky stavy</SelectItem>
                          <SelectItem value="paid" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">Dokončené</SelectItem>
                          <SelectItem value="pending" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">Čaká</SelectItem>
                          <SelectItem value="failed" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">Neúspešné</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Select value={paymentMethodFilter} onValueChange={setPaymentMethodFilter}>
                        <SelectTrigger className="bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]">
                          <SelectValue placeholder="Platba" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-gray-300 shadow-lg">
                          <SelectItem value="all" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">Všetky platby</SelectItem>
                          <SelectItem value="card" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">Karta</SelectItem>
                          <SelectItem value="sms" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">SMS</SelectItem>
                          <SelectItem value="none" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">Žiadny</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Input
                        type="date"
                        placeholder="Od dátumu"
                        value={dateFromFilter}
                        onChange={(e) => setDateFromFilter(e.target.value)}
                        className="bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      />
                    </div>
                    <div>
                      <Input
                        type="date"
                        placeholder="Do dátumu"
                        value={dateToFilter}
                        onChange={(e) => setDateToFilter(e.target.value)}
                        className="bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      />
                    </div>
                    <div>
                      <Button
                        onClick={clearFilters}
                        variant="outline"
                        className="w-full border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                      >
                        <Filter className="h-4 w-4 mr-2" />
                        Vymazať filtre
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Transaction Actions */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-medium">Transakcie ({total.toLocaleString()})</h3>
                  <span className="text-sm text-gray-400">Stránka {page} z {totalPages}</span>
                </div>
                <div className="flex space-x-2">
                  <Select value={pageSize.toString()} onValueChange={(value) => {
                    setPageSize(parseInt(value))
                    setPage(1)
                  }}>
                    <SelectTrigger className="w-[100px] bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-300 shadow-lg">
                      <SelectItem value="25" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">25</SelectItem>
                      <SelectItem value="50" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">50</SelectItem>
                      <SelectItem value="100" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={() => loadSearchData()}
                    variant="outline"
                    size="sm"
                    disabled={loading}
                    className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Obnoviť
                  </Button>
                </div>
              </div>

              {/* Transactions table */}
              <Card className="bg-[#1e1e1e] border-[#2d2d2d]">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-[#2d2d2d] hover:bg-[#252525]">
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('orderNumber')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Číslo objednávky</span>
                              {getSortIcon('orderNumber')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('phoneNumber')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Telefónne číslo</span>
                              {getSortIcon('phoneNumber')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('userEmail')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>E-mail</span>
                              {getSortIcon('userEmail')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('amount')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Suma</span>
                              {getSortIcon('amount')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('status')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Stav</span>
                              {getSortIcon('status')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('paymentMethod')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Spôsob platby</span>
                              {getSortIcon('paymentMethod')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('createdAt')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Vytvorené</span>
                              {getSortIcon('createdAt')}
                            </div>
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {searchData.map((record) => (
                          <TableRow
                            key={record.id}
                            className="border-[#2d2d2d] hover:bg-[#252525] transition-colors"
                          >
                            <TableCell className="text-white font-mono text-sm">
                              {record.orderNumber}
                            </TableCell>
                            <TableCell className="text-white">{record.phoneNumber}</TableCell>
                            <TableCell className="text-white">{record.userEmail}</TableCell>
                            <TableCell className="text-white">€{record.amount.toFixed(2)}</TableCell>
                            <TableCell>{getStatusBadge(record.status)}</TableCell>
                            <TableCell className="text-white">
                              {getPaymentMethodText(record.paymentMethod)}
                            </TableCell>
                            <TableCell className="text-white text-sm">
                              {formatDate(record.createdAt)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {searchData.length === 0 && (
                      <div className="text-center py-8 text-gray-400">
                        {loading ? "Načítavanie..." : "Nenašli sa žiadne transakcie"}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Transactions Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center mt-6">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => page > 1 && loadSearchData(page - 1)}
                          className={page <= 1 ? 
                            "pointer-events-none opacity-50 bg-transparent border-gray-600 text-gray-500" : 
                            "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                          }
                        />
                      </PaginationItem>
                      
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum = page - 2 + i
                        if (totalPages <= 5) {
                          pageNum = i + 1
                        }
                        if (pageNum < 1 || pageNum > totalPages) return null
                        
                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink 
                              onClick={() => loadSearchData(pageNum)}
                              isActive={page === pageNum}
                              className={page === pageNum ? 
                                "bg-[#ff9500] text-black border-[#ff9500]" : 
                                "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                              }
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        )
                      })}
                      
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => page < totalPages && loadSearchData(page + 1)}
                          className={page >= totalPages ? 
                            "pointer-events-none opacity-50 bg-transparent border-gray-600 text-gray-500" : 
                            "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
          )}

          {/* Companies Section */}
          {activeSection === "companies" && (
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Building2 className="h-5 w-5 text-[#ff9500]" />
                <h2 className="text-xl font-semibold">Spoločnosti</h2>
              </div>

              {/* Companies Filters */}
              <Card className="bg-[#1e1e1e] border-[#2d2d2d] mb-6">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Input
                        placeholder="Hľadať spoločnosti..."
                        value={companiesSearchTerm}
                        onChange={(e) => setCompaniesSearchTerm(e.target.value)}
                        className="bg-white text-gray-900 border-gray-300 placeholder:text-gray-500 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      />
                    </div>
                    <div>
                      <Button
                        onClick={() => setCompaniesSearchTerm("")}
                        variant="outline"
                        className="w-full border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                      >
                        <Filter className="h-4 w-4 mr-2" />
                        Vymazať filtre
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Companies Actions */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-medium">Spoločnosti ({companiesTotal.toLocaleString()})</h3>
                  <span className="text-sm text-gray-400">Stránka {companiesPage} z {companiesTotalPages}</span>
                </div>
                <div className="flex space-x-2">
                  <Select value={companiesPageSize.toString()} onValueChange={(value) => {
                    setCompaniesPageSize(parseInt(value))
                    setCompaniesPage(1)
                  }}>
                    <SelectTrigger className="w-[100px] bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-300 shadow-lg">
                      <SelectItem value="25" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">25</SelectItem>
                      <SelectItem value="50" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">50</SelectItem>
                      <SelectItem value="100" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    onClick={() => loadCompaniesData()}
                    variant="outline"
                    size="sm"
                    disabled={companiesLoading}
                    className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${companiesLoading ? 'animate-spin' : ''}`} />
                    Obnoviť
                  </Button>
                  <Button
                    onClick={exportCompaniesToCSV}
                    size="sm"
                    className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Exportovať CSV
                  </Button>
                  {isHydrated && (
                    <Dialog open={isCompanyDialogOpen} onOpenChange={setIsCompanyDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => {
                            setEditingCompany(null)
                            setCompanyForm({ id: "", company: "", city: "", zip: "", street: "", number: "", phone: "", www: "" })
                          }}
                          size="sm"
                          className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Pridať spoločnosť
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-[#1e1e1e] border-[#2d2d2d] text-white">
                        <DialogHeader>
                          <DialogTitle>{editingCompany ? 'Upraviť spoločnosť' : 'Pridať novú spoločnosť'}</DialogTitle>
                          <DialogDescription className="text-gray-400">
                            {editingCompany ? 'Upravte údaje spoločnosti' : 'Zadajte údaje novej spoločnosti'}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="id" className="text-right text-white">ID</Label>
                            <Input
                              id="id"
                              value={companyForm.id}
                              onChange={(e) => setCompanyForm({ ...companyForm, id: e.target.value })}
                              className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                              placeholder="ID (nepovinné pri vytváraní)"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="company" className="text-right text-white">Názov *</Label>
                            <Input id="company" value={companyForm.company} onChange={(e) => setCompanyForm({ ...companyForm, company: e.target.value })} className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]" placeholder="Názov spoločnosti" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="city" className="text-right text-white">Mesto</Label>
                            <Input id="city" value={companyForm.city} onChange={(e) => setCompanyForm({ ...companyForm, city: e.target.value })} className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]" placeholder="Mesto" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="zip" className="text-right text-white">PSČ</Label>
                            <Input id="zip" value={companyForm.zip} onChange={(e) => setCompanyForm({ ...companyForm, zip: e.target.value })} className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]" placeholder="PSČ" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="street" className="text-right text-white">Ulica</Label>
                            <Input id="street" value={companyForm.street} onChange={(e) => setCompanyForm({ ...companyForm, street: e.target.value })} className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]" placeholder="Ulica" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="number" className="text-right text-white">Číslo</Label>
                            <Input id="number" value={companyForm.number} onChange={(e) => setCompanyForm({ ...companyForm, number: e.target.value })} className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]" placeholder="Číslo" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="phone" className="text-right text-white">Telefón</Label>
                            <Input id="phone" value={companyForm.phone} onChange={(e) => setCompanyForm({ ...companyForm, phone: e.target.value })} className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]" placeholder="Telefón" />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="www" className="text-right text-white">WWW</Label>
                            <Input id="www" value={companyForm.www} onChange={(e) => setCompanyForm({ ...companyForm, www: e.target.value })} className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]" placeholder="Web" />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button onClick={handleCompanySubmit} className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold">
                            {editingCompany ? 'Upraviť' : 'Pridať'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </div>

              {/* Companies Table */}
              <Card className="bg-[#1e1e1e] border-[#2d2d2d]">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-[#2d2d2d] hover:bg-[#252525]">
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('id')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>ID</span>
                              {getSortIcon('id')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('company')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Názov</span>
                              {getSortIcon('company')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('city')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Mesto</span>
                              {getSortIcon('city')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('zip')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>PSČ</span>
                              {getSortIcon('zip')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('street')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Ulica</span>
                              {getSortIcon('street')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('number')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Číslo</span>
                              {getSortIcon('number')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('phone')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Telefón</span>
                              {getSortIcon('phone')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('www')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>WWW</span>
                              {getSortIcon('www')}
                            </div>
                          </TableHead>
                          <TableHead className="text-gray-300">Akcie</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {companiesData.map((c) => (
                          <TableRow key={c.id} className="border-[#2d2d2d] hover:bg-[#252525] transition-colors">
                            <TableCell className="text-white">{c.id}</TableCell>
                            <TableCell className="text-white">{c.company}</TableCell>
                            <TableCell className="text-white">{c.city}</TableCell>
                            <TableCell className="text-white">{c.zip}</TableCell>
                            <TableCell className="text-white">{c.street}</TableCell>
                            <TableCell className="text-white">{c.number}</TableCell>
                            <TableCell className="text-white">{c.phone}</TableCell>
                            <TableCell className="text-white">{c.www}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button size="sm" variant="outline" className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent" onClick={() => handleCompanyEdit(c)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button size="sm" variant="outline" className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent" onClick={() => handleCompanyDelete(c.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {companiesData.length === 0 && (
                      <div className="text-center py-8 text-gray-400">
                        {companiesLoading ? "Načítavanie..." : "Nenašli sa žiadne spoločnosti"}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Companies Pagination */}
              {companiesTotalPages > 1 && (
                <div className="flex justify-center mt-6">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => companiesPage > 1 && loadCompaniesData(companiesPage - 1)}
                          className={companiesPage <= 1 ? 
                            "pointer-events-none opacity-50 bg-transparent border-gray-600 text-gray-500" : 
                            "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                          }
                        />
                      </PaginationItem>
                      {Array.from({ length: Math.min(5, companiesTotalPages) }, (_, i) => {
                        let pageNum = companiesPage - 2 + i
                        if (companiesTotalPages <= 5) pageNum = i + 1
                        if (pageNum < 1 || pageNum > companiesTotalPages) return null
                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink 
                              onClick={() => loadCompaniesData(pageNum)}
                              isActive={companiesPage === pageNum}
                              className={companiesPage === pageNum ? 
                                "bg-[#ff9500] text-black border-[#ff9500]" : 
                                "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                              }
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        )
                      })}
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => companiesPage < companiesTotalPages && loadCompaniesData(companiesPage + 1)}
                          className={companiesPage >= companiesTotalPages ? 
                            "pointer-events-none opacity-50 bg-transparent border-gray-600 text-gray-500" : 
                            "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
          )}

          {/* Contacts Section */}
          {activeSection === "contacts" && (
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Users className="h-5 w-5 text-[#ff9500]" />
                <h2 className="text-xl font-semibold">Kontakty</h2>
              </div>

              {/* Contacts Filters */}
              <Card className="bg-[#1e1e1e] border-[#2d2d2d] mb-6">
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Input
                        placeholder="Hľadať kontakty..."
                        value={contactsSearchTerm}
                        onChange={(e) => setContactsSearchTerm(e.target.value)}
                        className="bg-white text-gray-900 border-gray-300 placeholder:text-gray-500 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      />
                    </div>
                    <div>
                      <Button
                        onClick={() => setContactsSearchTerm("")}
                        variant="outline"
                        className="w-full border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                      >
                        <Filter className="h-4 w-4 mr-2" />
                        Vymazať filtre
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contacts Actions */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-medium">Kontakty ({contactsTotal.toLocaleString()})</h3>
                  <span className="text-sm text-gray-400">Stránka {contactsPage} z {contactsTotalPages}</span>
                </div>
                <div className="flex space-x-2">
                  <Select value={contactsPageSize.toString()} onValueChange={(value) => {
                    setContactsPageSize(parseInt(value))
                    setContactsPage(1)
                  }}>
                    <SelectTrigger className="w-[100px] bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-gray-300 shadow-lg">
                      <SelectItem value="25" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">25</SelectItem>
                      <SelectItem value="50" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">50</SelectItem>
                      <SelectItem value="100" className="text-gray-900 focus:bg-[#ff9500] focus:text-black cursor-pointer">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleCsvUpload}
                    accept=".csv"
                    className="hidden"
                  />
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    size="sm"
                    className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Nahrať CSV
                  </Button>
                  <Button
                    onClick={() => loadContactsData()}
                    variant="outline"
                    size="sm"
                    disabled={contactsLoading}
                    className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${contactsLoading ? 'animate-spin' : ''}`} />
                    Obnoviť
                  </Button>
                  {/* Contact Dialog - Only render when fully hydrated to prevent overlay issues */}
                  {isHydrated && (
                    <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => {
                            setEditingContact(null)
                            setContactForm({ phoneContact: "", firstName: "", lastName: "", city: "" })
                          }}
                          size="sm"
                          className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Pridať kontakt
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-[#1e1e1e] border-[#2d2d2d] text-white">
                        <DialogHeader>
                          <DialogTitle>{editingContact ? 'Upraviť kontakt' : 'Pridať nový kontakt'}</DialogTitle>
                          <DialogDescription className="text-gray-400">
                            {editingContact ? 'Upravte údaje kontaktu' : 'Zadajte údaje nového kontaktu'}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="phoneContact" className="text-right text-white">
                              Telefón *
                            </Label>
                            <Input
                              id="phoneContact"
                              value={contactForm.phoneContact}
                              onChange={(e) => setContactForm({ ...contactForm, phoneContact: e.target.value })}
                              className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                              placeholder="Telefónne číslo"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="firstName" className="text-right text-white">
                              Meno
                            </Label>
                            <Input
                              id="firstName"
                              value={contactForm.firstName}
                              onChange={(e) => setContactForm({ ...contactForm, firstName: e.target.value })}
                              className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                              placeholder="Meno"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="lastName" className="text-right text-white">
                              Priezvisko
                            </Label>
                            <Input
                              id="lastName"
                              value={contactForm.lastName}
                              onChange={(e) => setContactForm({ ...contactForm, lastName: e.target.value })}
                              className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                              placeholder="Priezvisko"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="city" className="text-right text-white">
                              Mesto
                            </Label>
                            <Input
                              id="city"
                              value={contactForm.city}
                              onChange={(e) => setContactForm({ ...contactForm, city: e.target.value })}
                              className="col-span-3 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                              placeholder="Mesto"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button
                            onClick={handleContactSubmit}
                            className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                          >
                            {editingContact ? 'Upraviť' : 'Pridať'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  )}
                  <Button
                    onClick={exportContactsToCSV}
                    size="sm"
                    className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Exportovať CSV
                  </Button>
                </div>
              </div>

              {/* Contacts Table */}
              <Card className="bg-[#1e1e1e] border-[#2d2d2d]">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-[#2d2d2d] hover:bg-[#252525]">
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('id')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>ID</span>
                              {getSortIcon('id')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('phoneContact')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Telefónne číslo</span>
                              {getSortIcon('phoneContact')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('firstName')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Meno</span>
                              {getSortIcon('firstName')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('lastName')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Priezvisko</span>
                              {getSortIcon('lastName')}
                            </div>
                          </TableHead>
                          <TableHead 
                            className="text-gray-300 cursor-pointer hover:text-white"
                            onClick={() => handleSort('city')}
                          >
                            <div className="flex items-center space-x-1">
                              <span>Mesto</span>
                              {getSortIcon('city')}
                            </div>
                          </TableHead>
                          <TableHead className="text-gray-300">Akcie</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {contactsData.map((contact) => (
                          <TableRow
                            key={contact.id}
                            className="border-[#2d2d2d] hover:bg-[#252525] transition-colors"
                          >
                            <TableCell className="text-white font-mono text-sm">
                              {contact.id}
                            </TableCell>
                            <TableCell className="text-white">{contact.phoneContact}</TableCell>
                            <TableCell className="text-white">{contact.firstName || '-'}</TableCell>
                            <TableCell className="text-white">{contact.lastName || '-'}</TableCell>
                            <TableCell className="text-white">{contact.city || '-'}</TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button
                                  onClick={() => handleContactEdit(contact)}
                                  size="sm"
                                  variant="outline"
                                  className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent p-2"
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  onClick={() => handleContactDelete(contact.id)}
                                  size="sm"
                                  variant="outline"
                                  className="border-red-400 text-red-400 hover:bg-red-500 hover:text-white bg-transparent p-2"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    {contactsData.length === 0 && (
                      <div className="text-center py-8 text-gray-400">
                        {contactsLoading ? "Načítavanie..." : "Nenašli sa žiadne kontakty"}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Pagination */}
              {contactsTotalPages > 1 && (
                <div className="flex justify-center mt-6">
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious 
                          onClick={() => contactsPage > 1 && loadContactsData(contactsPage - 1)}
                          className={contactsPage <= 1 ? 
                            "pointer-events-none opacity-50 bg-transparent border-gray-600 text-gray-500" : 
                            "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                          }
                        />
                      </PaginationItem>
                      
                      {Array.from({ length: Math.min(5, contactsTotalPages) }, (_, i) => {
                        let pageNum = contactsPage - 2 + i
                        if (contactsTotalPages <= 5) {
                          pageNum = i + 1
                        }
                        if (pageNum < 1 || pageNum > contactsTotalPages) return null
                        
                        return (
                          <PaginationItem key={pageNum}>
                            <PaginationLink 
                              onClick={() => loadContactsData(pageNum)}
                              isActive={contactsPage === pageNum}
                              className={contactsPage === pageNum ? 
                                "bg-[#ff9500] text-black border-[#ff9500]" : 
                                "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                              }
                            >
                              {pageNum}
                            </PaginationLink>
                          </PaginationItem>
                        )
                      })}
                      
                      <PaginationItem>
                        <PaginationNext 
                          onClick={() => contactsPage < contactsTotalPages && loadContactsData(contactsPage + 1)}
                          className={contactsPage >= contactsTotalPages ? 
                            "pointer-events-none opacity-50 bg-transparent border-gray-600 text-gray-500" : 
                            "bg-transparent border-[#404040] text-white hover:bg-[#ff9500] hover:text-black cursor-pointer"
                          }
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              )}
            </div>
          )}

          {/* Settings Section */}
          {activeSection === "settings" && (
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Settings className="h-5 w-5 text-[#ff9500]" />
                <h2 className="text-xl font-semibold">Nastavenia</h2>
              </div>

              {/* Settings Card with Price and Admin Email side by side */}
              <Card className="bg-[#1e1e1e] border-[#2d2d2d] mb-6">
                <CardContent className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Price Setting */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Cenové nastavenia</h3>
                      <div className="max-w-md">
                        <Label htmlFor="price" className="text-white mb-2 block">
                          Cena služby (€)
                        </Label>
                        <div className="flex space-x-3">
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            min="0"
                            value={priceValue}
                            onChange={(e) => setPriceValue(e.target.value)}
                            className="bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                            placeholder="4.90"
                          />
                          <Button
                            onClick={savePrice}
                            disabled={isSavingPrice || settingsLoading}
                            className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold px-6"
                          >
                            {isSavingPrice ? (
                              <>
                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                Ukládá...
                              </>
                            ) : (
                              <>
                                <Save className="h-4 w-4 mr-2" />
                                Uložiť
                              </>
                            )}
                          </Button>
                        </div>
                        <p className="text-gray-400 text-sm mt-2">
                          Táto cena sa použije vo všetkých častiach aplikácie kde sa zobrazuje cena služby.
                        </p>
                        {settings && settings.price && (
                          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-md">
                            <p className="text-blue-400 text-sm">
                              Aktuálna cena: €{settings.price}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Admin Email Setting */}
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                        <Mail className="h-5 w-5 mr-2 text-[#ff9500]" />
                        Administrátorské nastavenia
                      </h3>
                      <div className="max-w-md">
                        <Label htmlFor="adminEmail" className="text-white mb-2 block">
                          Admin e-mail
                        </Label>
                        <div className="flex space-x-3">
                          <Input
                            id="adminEmail"
                            type="email"
                            value={adminEmailValue}
                            onChange={(e) => setAdminEmailValue(e.target.value)}
                            className="bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                            placeholder="admin@example.com"
                          />
                          <Button
                            onClick={saveAdminEmail}
                            disabled={isSavingAdminEmail || settingsLoading}
                            className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold px-6"
                          >
                            {isSavingAdminEmail ? (
                              <>
                                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                                Ukládá...
                              </>
                            ) : (
                              <>
                                <Save className="h-4 w-4 mr-2" />
                                Uložiť
                              </>
                            )}
                          </Button>
                        </div>
                        <p className="text-gray-400 text-sm mt-2">
                          Tento e-mail sa použije pre admin notifikácie a dôležité správy o systéme.
                        </p>
                        {settings && settings.adminEmail && (
                          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/30 rounded-md">
                            <p className="text-blue-400 text-sm">
                              Aktuálny admin e-mail: {settings.adminEmail}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}