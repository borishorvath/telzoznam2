"use client"

import React, { useState, useEffect } from "react"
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
} from "lucide-react"
import { getBrowserSupabase } from "@/lib/supabase/client"

interface LoginForm {
  email: string
  password: string
}

export default function AdminLoginPage() {
  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: ""
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  
  const router = useRouter()
  const supabase = getBrowserSupabase()

  useEffect(() => {
    setIsMounted(true)
    // Check if user is already logged in
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        router.push('/admin4621')
      }
    }
    checkAuth()
  }, [supabase.auth, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    
    if (!form.email || !form.password) {
      setError("Všetky polia sú povinné")
      return
    }

    setIsSubmitting(true)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      })

      if (error) {
        throw error
      }

      if (data.session) {
        // Set auth cookie for middleware
        document.cookie = `supabase-auth-token=${data.session.access_token}; path=/; max-age=3600; secure; samesite=strict`
        
        // Redirect to admin dashboard
        router.push('/admin4621')
      }
    } catch (error: any) {
      console.error('Login error:', error)
      setError(
        error.message === 'Invalid login credentials' 
          ? 'Neplatné prihlasovacie údaje'
          : error.message || 'Chyba pri prihlasovaní'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: keyof LoginForm, value: string) => {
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
          <h2 className="text-xl font-semibold text-white mb-2">Admin Prihlásenie</h2>
          <p className="text-[#b3b3b3]">Prihláste sa do administratívneho panela</p>
        </div>

        {/* Login Form */}
        <Card className="bg-[#1e1e1e] border-[#2d2d2d] shadow-xl">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Lock className="h-5 w-5 mr-2 text-[#ff9500]" />
              Prihlásenie
            </CardTitle>
            <CardDescription className="text-[#b3b3b3]">
              Zadajte svoje prihlasovacie údaje
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Alert */}
              {error && (
                <Alert variant="destructive" className="border-red-500/30 bg-red-500/10">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Email Field */}
              <div>
                <Label htmlFor="email" className="text-white font-medium">
                  E-mailová adresa
                </Label>
                <div className="relative mt-2">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="admin@example.com"
                    className="pl-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                    disabled={isSubmitting}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <Label htmlFor="password" className="text-white font-medium">
                  Heslo
                </Label>
                <div className="relative mt-2">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 pr-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                    disabled={isSubmitting}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    disabled={isSubmitting}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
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
                    Prihlasuje sa...
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4 mr-2" />
                    Prihlásiť sa
                  </>
                )}
              </Button>

              {/* Change Password Button - Only render on client side */}
              {isMounted && (
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      router.push('/admin4621/change-password')
                    }}
                    className="w-full border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Zmeniť heslo
                  </Button>
                </div>
              )}

              {/* Security Info */}
              <div className="pt-4 border-t border-[#2d2d2d]">
                <p className="text-xs text-[#666666] text-center">
                  Administrátorský prístup je zabezpečený a monitorovaný.
                  <br />
                  Všetky aktivity sú zaznamenávané.
                </p>
              </div>
            </form>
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