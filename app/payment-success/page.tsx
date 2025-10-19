"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { CheckCircle, X, XCircle, Home, Download, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useTheme } from "@/contexts/ThemeContext"

const translations = {
  en: {
    title: "Payment Successful!",
    subtitle: "Thank you for your payment. Your order has been processed successfully.",
    paymentConfirmed: "Payment Confirmed",
    paymentAmount: "Amount Paid:",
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
    copyright: "© 2025 PhoneFinder. All rights reserved.",
    sendingEmail: "Sending owner information to your email...",
    emailSentSuccess: "Owner information has been sent to your email!",
    failedToSendEmail: "Failed to send email",
    tryAgain: "Try Again",
    retrying: "Retrying...",
  },
  sk: {
    title: "Platba úspešná!",
    subtitle: "Ďakujeme za vašu platbu. Vaša objednávka bola úspešne spracovaná.",
    paymentConfirmed: "Platba potvrdená",
    paymentAmount: "Zaplatená suma:",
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
    copyright: "© 2025 PhoneFinder. Všetky práva vyhradené.",
    sendingEmail: "Odosielame informácie o majiteľovi na váš e-mail...",
    emailSentSuccess: "Informácie o majiteľovi boli odoslané na váš e-mail!",
    failedToSendEmail: "E-mail sa nepodarilo odoslať",
    tryAgain: "Skúsiť znova",
    retrying: "Opakujem...",
  },
}

export default function PaymentSuccessPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Force rebuild v2.4 - 2025-01-11
  // Use global theme context
  const { theme, language, isLoaded } = useTheme()
  
  const [orderNumber, setOrderNumber] = useState("")
  const [transactionId, setTransactionId] = useState("")
  const [email, setEmail] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [searchId, setSearchId] = useState("")
  const [isSendingEmail, setIsSendingEmail] = useState(false)
  const [emailSent, setEmailSent] = useState(false)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [currentPrice, setCurrentPrice] = useState("4.90")
  
  const t = translations[language]
  
  // Theme-based styles
  const themeStyles = {
    dark: {
      bg: "bg-[#262733]",
      headerBg: "bg-[#2e2f3d]",
      cardBg: "bg-[#2e2f3d]",
      cardBorder: "border-[#3d3e4f]",
      text: "text-[#e8e9f0]",
      textSecondary: "text-[#b4b5c5]",
      textMuted: "text-[#b4b5c5]",
      border: "border-[#4a4b5e]",
    },
    light: {
      bg: "bg-[#f5f5f8]",
      headerBg: "bg-[#fcfcfe]",
      cardBg: "bg-[#fcfcfe]",
      cardBorder: "border-[#e5e6ea]",
      text: "text-[#3a3b45]",
      textSecondary: "text-[#7a7b8a]",
      textMuted: "text-[#7a7b8a]",
      border: "border-[#e5e6ea]",
    },
  }

  const styles = themeStyles[theme]
  
  // Do not early-return before all hooks are called; hide content instead
  
  // Get session ID and other parameters from URL
  const sessionId = searchParams.get('session_id')
  
  useEffect(() => {
    // Retrieve the phone number, email, and searchId from localStorage
    let storedEmail = "";
    let storedPhoneNumber = "";
    let storedSearchId = "";
    
    if (typeof window !== 'undefined') {
      storedEmail = localStorage.getItem('email') || "";
      storedPhoneNumber = localStorage.getItem('phoneNumber') || "";
      storedSearchId = localStorage.getItem('searchId') || "";
      
      console.log('Retrieved from localStorage:', { storedEmail, storedPhoneNumber, storedSearchId });
      console.log('SearchId type:', typeof storedSearchId, 'SearchId value:', storedSearchId);
      
      setEmail(storedEmail);
      setPhoneNumber(storedPhoneNumber);
      setSearchId(storedSearchId);
    }
    
    // In a real implementation, you would fetch the actual order data from your database
    // based on the session ID or order number
    console.log("Payment successful with session ID:", sessionId);
    
    // Generate order and transaction IDs
    setOrderNumber(`ORD-${Date.now().toString().slice(-8)}`);
    setTransactionId(`TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`);
    
    // Send the owner information email automatically after a short delay to ensure state is updated
    if (storedEmail && storedPhoneNumber) {
      setTimeout(() => {
        sendOwnerInfoEmail(storedEmail, storedPhoneNumber, storedSearchId);
      }, 100);
    }
    
    // Load current price
    loadCurrentPrice();
  }, [sessionId]);
  
  // Load current price from API
  const loadCurrentPrice = async () => {
    try {
      const response = await fetch('/api/price')
      if (response.ok) {
        const data = await response.json()
        setCurrentPrice(data.price.toFixed(2))
      } else {
        console.warn('Failed to load current price, using default')
      }
    } catch (error) {
      console.error('Error loading current price:', error)
    }
  }

  const sendOwnerInfoEmail = async (emailToSend?: string, phoneNumberToSend?: string, searchIdToSend?: string) => {
    try {
      setIsSendingEmail(true);
      setEmailError(null); // Clear any previous errors
      
      // Use the passed parameters or the state variables
      const emailToUse = emailToSend || email;
      const phoneNumberToUse = phoneNumberToSend || phoneNumber;
      const searchIdToUse = searchIdToSend || searchId;
      
      console.log('Sending email with data:', { emailToUse, phoneNumberToUse, searchIdToUse });
      
      // Validate email before sending
      if (!emailToUse || !emailToUse.includes('@')) {
        throw new Error('Invalid email address');
      }
      
      // Additional validation for searchId
      if (searchIdToUse) {
        console.log('Search ID type:', typeof searchIdToUse, 'Search ID value:', searchIdToUse);
      } else {
        console.log('No searchId provided to email function');
      }
      
      // Call our API to send the email with owner information
      const response = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: emailToUse,
          phoneNumber: phoneNumberToUse,
          orderNumber,
          searchId: searchIdToUse,
          language: language
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      console.log("Email sent successfully:", data);
      setEmailSent(true);
    } catch (error: any) {
      console.error("Error sending owner information email:", error);
      const errorMessage = error.message || 'Unknown error occurred';
      setEmailError(errorMessage);
      // Don't show alert immediately, let the user see the error in the UI
    } finally {
      setIsSendingEmail(false);
    }
  }

  const startNewSearch = () => {
    router.push('/')
  }

  const downloadReceipt = () => {
    // In a real implementation, this would download an actual receipt
    alert(t.downloadReceipt + " functionality would be implemented here")
  }

  return (
    <div className={`min-h-screen ${styles.bg} ${styles.text} pt-20`} style={{ opacity: !isLoaded ? 0 : 1 }}>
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
              <CheckCircle className="h-8 w-8 text-green-500" />
              <h1 className={`text-xl font-bold ${styles.text}`}>PhoneFinder</h1>
            </div>
            {/* Language switcher hidden */}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <section className="mb-16">
          <Card className="bg-[#1e1e1e] border-[#2d2d2d] border rounded-lg shadow-lg max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center text-white">
                <CheckCircle className="h-6 w-6 text-green-500 mr-2" />
                {t.title}
              </CardTitle>
              <CardDescription className="text-[#b3b3b3]">
                {t.subtitle}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-md">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                  <span className="text-green-500 font-medium">{t.paymentConfirmed}</span>
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-white">{t.paymentAmount}</span>
                  <span className="text-green-500">€{currentPrice}</span>
                </div>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-md">
                <h3 className="font-semibold text-white mb-2">
                  {t.emailSentTitle}
                </h3>
                <p className="text-[#b3b3b3]">
                  {t.emailSentMessage}
                </p>
                <p className="text-sm mt-2 text-[#b3b3b3]">
                  {t.checkEmailNote}
                </p>
                
                {isSendingEmail && (
                  <div className="mt-4 p-3 bg-orange-500/10 border border-orange-500/30 rounded-md">
                    <p className="text-[#ff9500] text-center">
                      {t.sendingEmail}
                    </p>
                  </div>
                )}
                
                {emailSent && (
                  <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-md">
                    <p className="text-green-500 text-center">
                      {t.emailSentSuccess}
                    </p>
                  </div>
                )}
                
                {emailError && (
                  <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-md">
                    <p className="text-red-500 text-center text-sm mb-2">
                      {t.failedToSendEmail}: {emailError}
                    </p>
                    <Button
                      onClick={() => sendOwnerInfoEmail()}
                      variant="outline"
                      size="sm"
                      className="w-full border-red-500 text-red-500 hover:bg-red-500/10"
                      disabled={isSendingEmail}
                    >
                      {isSendingEmail ? t.retrying : t.tryAgain}
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-white">{t.orderNumber}</span>
                  <span className="text-white">{orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white">{t.transactionId}</span>
                  <span className="text-white">{transactionId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white">{t.estimatedDelivery}</span>
                  <span className="text-white">{t.deliveryTime}</span>
                </div>
              </div>

              <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-md">
                <p className="text-[#ff9500] text-sm text-center">
                  {t.supportNote}
                </p>
              </div>

              <div className="flex justify-center space-x-3">
                <Button
                  onClick={startNewSearch}
                  variant="outline"
                  className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                >
                  <Home className="h-4 w-4 mr-2" />
                  {t.newSearch}
                </Button>
                <Button
                  onClick={downloadReceipt}
                  className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {t.downloadReceipt}
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className={`${styles.border} border-t py-12 ${theme === 'dark' ? 'bg-[#1a1a1a]' : 'bg-[#fcfcfe]'}`}>
        <div className="container mx-auto px-4">
          <div className={`text-center ${theme === 'dark' ? 'text-[#666666]' : 'text-[#7a7b8a]'}`}>
            <p>{t.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}