"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  Settings,
  CheckCircle,
} from "lucide-react"

interface ChangePasswordForm {
  adminEmail: string
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export default function ChangePasswordDialog() {
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [changePasswordForm, setChangePasswordForm] = useState<ChangePasswordForm>({
    adminEmail: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [changePasswordError, setChangePasswordError] = useState("")
  const [changePasswordSuccess, setChangePasswordSuccess] = useState(false)
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setChangePasswordError("")
    setChangePasswordSuccess(false)
    
    if (!changePasswordForm.adminEmail || !changePasswordForm.currentPassword || !changePasswordForm.newPassword || !changePasswordForm.confirmPassword) {
      setChangePasswordError("Všetky polia sú povinné")
      return
    }

    if (changePasswordForm.newPassword !== changePasswordForm.confirmPassword) {
      setChangePasswordError("Nové heslá sa nezhodujú")
      return
    }

    if (changePasswordForm.newPassword.length < 8) {
      setChangePasswordError("Nové heslo musí mať aspoň 8 znakov")
      return
    }

    setIsChangingPassword(true)

    try {
      const response = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          adminEmail: changePasswordForm.adminEmail,
          currentPassword: changePasswordForm.currentPassword,
          newPassword: changePasswordForm.newPassword,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Chyba pri zmene hesla')
      }

      setChangePasswordSuccess(true)
      setChangePasswordForm({
        adminEmail: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      })
      
      // Auto close dialog after 2 seconds
      setTimeout(() => {
        setIsChangePasswordOpen(false)
        setChangePasswordSuccess(false)
      }, 2000)
      
    } catch (error: any) {
      console.error('Change password error:', error)
      setChangePasswordError(
        error.message === 'Current password is incorrect'
          ? 'Súčasné heslo je nesprávne'
          : error.message || 'Chyba pri zmene hesla'
      )
    } finally {
      setIsChangingPassword(false)
    }
  }

  const handleChangePasswordInputChange = (field: keyof ChangePasswordForm, value: string) => {
    setChangePasswordForm(prev => ({ ...prev, [field]: value }))
    if (changePasswordError) setChangePasswordError("")
  }

  return (
    <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full border-[#404040] text-white hover:bg-[#ff9500] hover:text-black bg-transparent"
        >
          <Settings className="h-4 w-4 mr-2" />
          Zmeniť heslo
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-[#1e1e1e] border-[#2d2d2d] text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Settings className="h-5 w-5 mr-2 text-[#ff9500]" />
            Zmena hesla
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Zmeňte svoje administrátorské heslo
          </DialogDescription>
        </DialogHeader>
        
        {changePasswordSuccess ? (
          <div className="flex flex-col items-center justify-center py-8">
            <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
            <p className="text-green-400 text-center font-medium">
              Heslo bolo úspešne zmenené!
            </p>
          </div>
        ) : (
          <form onSubmit={handleChangePassword} className="space-y-4">
            {/* Error Alert */}
            {changePasswordError && (
              <Alert variant="destructive" className="border-red-500/30 bg-red-500/10">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{changePasswordError}</AlertDescription>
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
                  value={changePasswordForm.adminEmail}
                  onChange={(e) => handleChangePasswordInputChange('adminEmail', e.target.value)}
                  placeholder="admin@phonefinder.sk"
                  className="pl-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                  disabled={isChangingPassword}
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
                  value={changePasswordForm.currentPassword}
                  onChange={(e) => handleChangePasswordInputChange('currentPassword', e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 pr-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                  disabled={isChangingPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={isChangingPassword}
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
                  value={changePasswordForm.newPassword}
                  onChange={(e) => handleChangePasswordInputChange('newPassword', e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 pr-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                  disabled={isChangingPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  disabled={isChangingPassword}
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
                  value={changePasswordForm.confirmPassword}
                  onChange={(e) => handleChangePasswordInputChange('confirmPassword', e.target.value)}
                  placeholder="••••••••"
                  className="pl-10 bg-white text-gray-900 border-gray-300 focus:border-[#ff9500] focus:ring-[#ff9500]"
                  disabled={isChangingPassword}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsChangePasswordOpen(false)}
                disabled={isChangingPassword}
                className="border-[#404040] text-white hover:bg-gray-600 bg-transparent"
              >
                Zrušiť
              </Button>
              <Button
                type="submit"
                disabled={isChangingPassword}
                className="bg-[#ff9500] hover:bg-[#ffb84d] text-black font-semibold"
              >
                {isChangingPassword ? (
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
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}