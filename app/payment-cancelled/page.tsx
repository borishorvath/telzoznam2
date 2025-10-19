"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { XCircle, Home, CreditCard, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useTheme } from "@/contexts/ThemeContext"

const translations = {
  en: {
    title: "Payment Cancelled",
    subtitle: "Your payment was not completed. No charges have been made to your account.",
    paymentCancelled: "Payment Cancelled",
    noCharge: "No charge was made to your account.",
    tryAgain: "You can try again to complete your payment.",
    alternativePayment: "Alternative Payment Method",
    smsPayment: "SMS Payment",
    smsInstructions: "Send an SMS with text 'PHONE' to number:",
    smsNumber: "+421 7777",
    smsPrice: "Cost: €4.90 (standard SMS rates apply)",
    smsNote: "After sending the SMS, you will receive the phone owner's name within 5 minutes via email.",
    backToHome: "Back to Home",
    tryCreditCard: "Try Credit Card Payment",
    copyright: "© 2025 PhoneFinder. All rights reserved.",
  },
  sk: {
    title: "Platba zrušená",
    subtitle: "Vaša platba nebola dokončená. Na váš účet neboli účtované žiadne poplatky.",
    paymentCancelled: "Platba zrušená",
    noCharge: "Na váš účet neboli účtované žiadne poplatky.",
    tryAgain: "Môžete skúsiť znova dokončiť platbu.",
    alternativePayment: "Alternatívny spôsob platby",
    smsPayment: "Platba cez SMS",
    smsInstructions: "Pošlite SMS s textom 'PHONE' na číslo:",
    smsNumber: "+421 7777",
    smsPrice: "Cena: €4,90 (platia štandardné sadzby za SMS)",
    smsNote: "Po odoslaní SMS dostanete meno majiteľa telefónu do 5 minút e-mailom.",
    backToHome: "Späť domov",
    tryCreditCard: "Skúsiť platbu kartou",
    copyright: "© 2025 PhoneFinder. Všetky práva vyhradené.",
  },
}

export default function PaymentCancelledPage() {
  const router = useRouter()
  // Force rebuild v2.4 - 2025-01-11
  // Use global theme context
  const { theme, language } = useTheme()
  
  const t = translations[language]

  const goHome = () => {
    router.push('/')
  }

  const tryCreditCardPayment = () => {
    // Redirect back to the home page where they can initiate the payment process again
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pt-20">
      {/* Deployment Version Indicator - v2.4 */}
      <div className="fixed top-16 right-4 z-50 bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold">
        v2.4
      </div>
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#1a1a1a] border-b border-[#2d2d2d] backdrop-blur-md bg-opacity-90">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <XCircle className="h-8 w-8 text-red-500" />
              <h1 className="text-xl font-bold text-white">PhoneFinder</h1>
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
                <XCircle className="h-6 w-6 text-red-500 mr-2" />
                {t.title}
              </CardTitle>
              <CardDescription className="text-[#b3b3b3]">
                {t.subtitle}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-md">
                <div className="flex items-center">
                  <XCircle className="h-5 w-5 text-red-500 mr-2" />
                  <span className="text-red-500 font-medium">{t.paymentCancelled}</span>
                </div>
                <p className="text-red-500 mt-2">
                  {t.noCharge}
                </p>
                <p className="text-red-500 mt-1">
                  {t.tryAgain}
                </p>
              </div>

              <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-md">
                <h3 className="font-semibold text-white mb-4">
                  {t.alternativePayment}
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Credit Card Payment */}
                  <Card className="bg-[#1e1e1e] border-[#2d2d2d] border rounded-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center text-white">
                        <CreditCard className="h-5 w-5 mr-2 text-[#ff9500]" />
                        {t.tryCreditCard}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Button
                        onClick={tryCreditCardPayment}
                        className="w-full bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
                      >
                        {t.tryCreditCard}
                      </Button>
                    </CardContent>
                  </Card>

                  {/* SMS Payment */}
                  <Card className="bg-[#1e1e1e] border-[#2d2d2d] border rounded-lg">
                    <CardHeader>
                      <CardTitle className="flex items-center text-white">
                        <Phone className="h-5 w-5 mr-2 text-[#ff9500]" />
                        {t.smsPayment}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div>
                        <p className="text-[#b3b3b3]">{t.smsInstructions}</p>
                        <p className="text-xl font-bold text-white mt-2">
                          {t.smsNumber}
                        </p>
                      </div>
                      <div className="p-3 rounded-md bg-[#2d2d2d] border border-[#404040] mt-3">
                        <p className="text-[#b3b3b3]">{t.smsPrice}</p>
                      </div>
                      <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-md mt-3">
                        <p className="text-blue-500 text-sm">
                          {t.smsNote}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <Button
                onClick={goHome}
                className="w-full bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
              >
                <Home className="h-4 w-4 mr-2" />
                {t.backToHome}
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#1a1a1a] border-t border-[#2a2a2a] py-12">
        <div className="container mx-auto px-4">
          <div className="text-center text-[#666666]">
            <p>{t.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}