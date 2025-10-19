"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Phone,
  Mail,
  Send,
  CheckCircle,
  AlertCircle,
  Sun,
  Moon,
  Loader2,
  Globe,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { useTheme } from "@/contexts/ThemeContext"

interface ContactForm {
  name: string
  email: string
  message: string
}

const translations = {
  en: {
    // Header
    home: "Home",
    howItWorks: "How it works",
    contact: "Contact",
    admin: "Admin",

    // Contact Page
    contactTitle: "Contact Us",
    contactSubtitle: "Get in touch with our support team",
    contactDescription: "Have a question or need help? Send us a message and we'll get back to you as soon as possible.",
    
    // Form
    nameLabel: "Full Name",
    namePlaceholder: "Enter your full name",
    emailLabel: "Email Address", 
    emailPlaceholder: "Enter your email address",
    messageLabel: "Message",
    messagePlaceholder: "Enter your message here...",
    sendButton: "Send Message",
    sendingButton: "Sending...",
    
    // Validation
    nameRequired: "Name is required",
    emailRequired: "Email is required",
    emailInvalid: "Please enter a valid email address",
    messageRequired: "Message is required",
    
    // Success/Error
    successTitle: "Message Sent Successfully! ✅",
    successMessage: "Thank you for contacting us! We'll get back to you within 24 hours.",
    errorTitle: "Error Sending Message ❌",
    errorMessage: "Something went wrong. Please try again later or contact us directly.",
    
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
  },
  sk: {
    // Header
    home: "Domov",
    howItWorks: "Ako to funguje",
    contact: "Kontakt",
    admin: "Admin",

    // Contact Page
    contactTitle: "Kontaktujte nás",
    contactSubtitle: "Spojte sa s naším podporným tímom",
    contactDescription: "Máte otázku alebo potrebujete pomoc? Pošlite nám správu a ozveme sa vám čo najskôr.",
    
    // Form
    nameLabel: "Celé meno",
    namePlaceholder: "Zadajte svoje celé meno",
    emailLabel: "E-mailová adresa",
    emailPlaceholder: "Zadajte svoju e-mailovú adresu",
    messageLabel: "Správa",
    messagePlaceholder: "Zadajte svoju správu sem...",
    sendButton: "Odoslať správu",
    sendingButton: "Odosielam...",
    
    // Validation
    nameRequired: "Meno je povinné",
    emailRequired: "E-mail je povinný",
    emailInvalid: "Zadajte platnú e-mailovú adresu",
    messageRequired: "Správa je povinná",
    
    // Success/Error
    successTitle: "Správa úspešne odoslaná! ✅",
    successMessage: "Ďakujeme za kontaktovanie! Ozveme sa vám do 24 hodín.",
    errorTitle: "Chyba pri odosielaní správy ❌",
    errorMessage: "Niečo sa pokazilo. Skúste to prosím neskôr alebo nás kontaktujte priamo.",
    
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
    cookiePolicy: "Zásady súborov cookie",
    copyright: "© 2025 PhoneFinder. Všetky práva vyhradené.",
  },
}

export default function ContactPage() {
  // Force rebuild v2.4 - 2025-01-11
  // Use global theme context
  const { theme, language, toggleTheme, toggleLanguage, isLoaded } = useTheme()
  
  const [form, setForm] = useState<ContactForm>({
    name: "",
    email: "",
    message: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Partial<ContactForm>>({})
  const { toast } = useToast()

  const t = translations[language]

  const themeStyles = {
    dark: {
      bg: "bg-[#262733]",
      headerBg: "bg-[#2e2f3d]",
      footerBg: "bg-[#2e2f3d]",
      cardBg: "bg-[#2e2f3d]",
      cardBorder: "border-[#3d3e4f]",
      inputBg: "bg-[#3d3e4f]",
      inputBorder: "border-[#4a4b5e]",
      text: "text-[#e8e9f0]",
      textSecondary: "text-[#b4b5c5]",
      textMuted: "text-[#b4b5c5]",
      border: "border-[#4a4b5e]",
      hoverBg: "hover:bg-[#3d3e4f]",
    },
    light: {
      bg: "bg-[#f5f5f8]",
      headerBg: "bg-[#fcfcfe]",
      footerBg: "bg-[#fcfcfe]",
      cardBg: "bg-[#fcfcfe]",
      cardBorder: "border-[#e5e6ea]",
      inputBg: "bg-white",
      inputBorder: "border-[#e5e6ea]",
      text: "text-[#3a3b45]",
      textSecondary: "text-[#7a7b8a]",
      textMuted: "text-[#7a7b8a]",
      border: "border-[#e5e6ea]",
      hoverBg: "hover:bg-white",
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

  const validateForm = (): boolean => {
    const newErrors: Partial<ContactForm> = {}

    // Validate name
    if (!form.name.trim()) {
      newErrors.name = t.nameRequired
    }

    // Validate email
    if (!form.email.trim()) {
      newErrors.email = t.emailRequired
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = t.emailInvalid
    }

    // Validate message
    if (!form.message.trim()) {
      newErrors.message = t.messageRequired
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      })

      const data = await response.json()

      if (response.ok) {
        toast({
          title: t.successTitle,
          description: t.successMessage,
          variant: "default",
        })
        
        // Reset form
        setForm({
          name: "",
          email: "",
          message: ""
        })
        setErrors({})
      } else {
        // Log the error details for debugging
        console.error('API Error Response:', {
          status: response.status,
          statusText: response.statusText,
          error: data.error
        })
        
        toast({
          title: t.errorTitle,
          description: data.error || t.errorMessage,
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('Contact form error:', error)
      toast({
        title: t.errorTitle,
        description: t.errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof ContactForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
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
            ? 'rgba(46, 47, 61, 0.8)'
            : 'rgba(252, 252, 254, 0.8)'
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
                <a href="/" className={`${styles.text} hover:text-[#ff9500] transition-colors`}>
                  {t.home}
                </a>
                <a href="#" className={`${styles.text} hover:text-[#ff9500] transition-colors`}>
                  {t.howItWorks}
                </a>
                <a href="/contact" className={`text-[#ff9500] font-semibold`}>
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
              <Button
                onClick={toggleLanguage}
                variant="outline"
                size="sm"
                className={`${styles.inputBorder} ${styles.text} hover:bg-[#ff9500] hover:text-white bg-transparent`}
              >
                <Globe className="h-4 w-4 mr-2" />
                {language === "en" ? "SK" : "EN"}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          {/* Page Header */}
          <div className="text-center mb-12">
            <h1 className={`text-4xl font-bold mb-4 ${styles.text}`}>
              {t.contactTitle}
            </h1>
            <p className={`text-xl mb-6 ${styles.textSecondary}`}>
              {t.contactSubtitle}
            </p>
            <p className={`${styles.textMuted}`}>
              {t.contactDescription}
            </p>
          </div>

          {/* Contact Form */}
          <Card className={`${styles.cardBg} ${styles.cardBorder} shadow-lg`}>
            <CardHeader>
              <CardTitle className={`${styles.text} flex items-center`}>
                <Mail className="h-5 w-5 mr-2 text-[#ff9500]" />
                {t.contactTitle}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field */}
                <div>
                  <Label htmlFor="name" className={`${styles.text} font-medium`}>
                    {t.nameLabel}
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder={t.namePlaceholder}
                    className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500] ${
                      errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
                    }`}
                    disabled={isSubmitting}
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* Email Field */}
                <div>
                  <Label htmlFor="email" className={`${styles.text} font-medium`}>
                    {t.emailLabel}
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder={t.emailPlaceholder}
                    className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500] ${
                      errors.email ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
                    }`}
                    disabled={isSubmitting}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Message Field */}
                <div>
                  <Label htmlFor="message" className={`${styles.text} font-medium`}>
                    {t.messageLabel}
                  </Label>
                  <Textarea
                    id="message"
                    value={form.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    placeholder={t.messagePlaceholder}
                    rows={6}
                    className={`mt-2 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500] resize-none ${
                      errors.message ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''
                    }`}
                    disabled={isSubmitting}
                  />
                  {errors.message && (
                    <p className="mt-1 text-sm text-red-500 flex items-center">
                      <AlertCircle className="h-4 w-4 mr-1" />
                      {errors.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold py-3"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t.sendingButton}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      {t.sendButton}
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className={`${styles.footerBg} ${styles.border} border-t py-12 mt-16`}>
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
      <Toaster />
    </div>
  )
}