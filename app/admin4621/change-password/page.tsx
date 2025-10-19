"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Phone,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Settings,
  CheckCircle,
  ArrowLeft,
} from "lucide-react"

interface ChangePasswordForm {
  adminEmail: string
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export default function ChangePasswordPage() {
  const [form, setForm] = useState<ChangePasswordForm>({
    adminEmail: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)
    
    if (!form.adminEmail || !form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError("Všetky polia sú povinné")
      return
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("Nové heslá sa nezhodujú")
      return
    }

    if (form.newPassword.length < 8) {
      setError("Nové heslo musí mať aspoň 8 znakov")
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail: form.adminEmail,
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Chyba pri zmene hesla')
      }

      setSuccess(true)
      setForm({
        adminEmail: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      })
      
      // Auto redirect after 3 seconds
      setTimeout(() => {
        router.push('/admin4621/login')
      }, 3000)
      
    } catch (error: any) {
      console.error('Change password error:', error)
      setError(
        error.message === 'Current password is incorrect'
          ? 'Súčasné heslo je nesprávne'
          : error.message || 'Chyba pri zmene hesla'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof ChangePasswordForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }))
    if (error) setError("")
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] opacity-50"></div>
      
      <div className="relative w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Phone className="h-8 w-8 text-[#ff9500]" />
            <h1 className="text-2xl font-bold text-white">PhoneFinder</h1>
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Zmena hesla</h2>
          <p className="text-[#b3b3b3]">Zmeňte svoje administrátorské heslo</p>
        </div>

        {/* Back Button */}
        <div className="mb-4">
          <Button
            onClick={() => router.push('/admin4621/login')}
            variant="outline"
            size="sm"
            className="border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Späť na prihlásenie
          </Button>
        </div>

        {/* Change Password Form */}
        <Card className="bg-[#1e1e1e] border-[#2d2d2d] shadow-xl">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Settings className="h-5 w-5 mr-2 text-[#ff9500]" />
              Zmena hesla
            </CardTitle>
            <CardDescription className="text-[#b3b3b3]">
              Zadajte súčasné heslo a nové heslo
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="flex flex-col items-center justify-center py-8">
                <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                <p className="text-green-400 text-center font-medium mb-2">
                  Heslo bolo úspešne zmenené!
                </p>
                <p className="text-gray-400 text-center text-sm">
                  Budete presmerovaný na prihlasovaciu stránku...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Error Alert */}
                {error && (
                  <Alert variant="destructive" className="border-red-500/30 bg-red-500/10">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* Admin Email */}
                <div>
                  <Label htmlFor="adminEmail" className="text-white font-medium">
                    Admin e-mail
                  </Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="adminEmail"
                      type="email"
                      value={form.adminEmail}
                      onChange={(e) => handleInputChange('adminEmail', e.target.value)}
                      placeholder="admin@phonefinder.sk"
                      className="pl-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>

                {/* Current Password */}
                <div>
                  <Label htmlFor="currentPassword" className="text-white font-medium">
                    Súčasné heslo
                  </Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      value={form.currentPassword}
                      onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 pr-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      disabled={isSubmitting}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={isSubmitting}
                    >
                      {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <Label htmlFor="newPassword" className="text-white font-medium">
                    Nové heslo
                  </Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      value={form.newPassword}
                      onChange={(e) => handleInputChange('newPassword', e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 pr-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      disabled={isSubmitting}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      disabled={isSubmitting}
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    Minimálne 8 znakov
                  </p>
                </div>

                {/* Confirm Password */}
                <div>
                  <Label htmlFor="confirmPassword" className="text-white font-medium">
                    Potvrdiť nové heslo
                  </Label>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={form.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                      disabled={isSubmitting}
                    />
                  </div>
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
                      Mení sa...
                    </>
                  ) : (
                    <>
                      <Settings className="h-4 w-4 mr-2" />
                      Zmeniť heslo
                    </>
                  )}
                </Button>

                {/* Security Info */}
                <div className="pt-4 border-t border-[#2d2d2d]">
                  <p className="text-xs text-[#666666] text-center">
                    Po zmene hesla sa automaticky odhlásite.
                    <br />
                    Budete sa musieť prihlásiť s novým heslom.
                  </p>
                </div>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-[#666666] text-sm">
            © 2025 PhoneFinder. Všetky práva vyhradené.
          </p>
        </div>
      </div>
    </div>
  )
}