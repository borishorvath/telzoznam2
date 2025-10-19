"use client"

import React, { createContext, useContext, useState, useEffect } from 'react'

type Theme = "light" | "dark"
type Language = "en" | "sk"

interface ThemeContextType {
  theme: Theme
  language: Language
  toggleTheme: () => void
  toggleLanguage: () => void
  setTheme: (theme: Theme) => void
  setLanguage: (language: Language) => void
  isLoaded: boolean
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

// Function to get initial theme synchronously for SSR safety
function getInitialThemeSync(): Theme {
  // Default to light for SSR consistency
  return 'light'
}

// Function to get initial language synchronously for SSR safety  
function getInitialLanguageSync(): Language {
  // Always return sk for SSR consistency
  return 'sk'
}

// Function to get initial theme from localStorage (client-side only)
function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  
  try {
    const saved = localStorage.getItem('phone-finder-theme') as Theme
    if (saved === 'light' || saved === 'dark') return saved
  } catch {}
  
  return 'light'
}

// Function to get initial language from localStorage (client-side only)
function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'sk'
  
  try {
    const saved = localStorage.getItem('phone-finder-language') as Language
    if (saved === 'en' || saved === 'sk') return saved
  } catch {}
  
  return 'sk'
}

// Function to apply theme to DOM safely
function applyThemeToDOM(theme: Theme) {
  if (typeof window === 'undefined') return
  
  try {
    // Use data attribute instead of classes to avoid hydration mismatch
    document.body.setAttribute('data-theme', theme)
    document.body.style.setProperty('--theme-bg', theme === 'dark' ? '#0a0a0a' : '#ffffff')
    document.body.style.setProperty('--theme-text', theme === 'dark' ? '#ffffff' : '#000000')
  } catch (e) {
    console.warn('Failed to apply theme to DOM:', e)
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Use synchronous functions for initial state to prevent hydration mismatch
  const [theme, setTheme] = useState<Theme>(getInitialThemeSync)
  const [language, setLanguage] = useState<Language>(getInitialLanguageSync)
  const [isLoaded, setIsLoaded] = useState(false)

  // Initialize theme immediately on mount
  useEffect(() => {
    const initialTheme = getInitialTheme()
    const initialLanguage = getInitialLanguage()
    
    // Apply theme immediately to prevent flash
    setTheme(initialTheme)
    setLanguage(initialLanguage)
    applyThemeToDOM(initialTheme)
    
    // Use requestAnimationFrame to ensure DOM is updated before showing content
    requestAnimationFrame(() => {
      setIsLoaded(true)
    })
  }, [])

  // Save to localStorage and update DOM when theme changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('phone-finder-theme', theme)
      applyThemeToDOM(theme)
    }
  }, [theme, isLoaded])

  // Save to localStorage when language changes
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('phone-finder-language', language)
    }
  }, [language, isLoaded])

  const toggleTheme = () => {
    setTheme(prev => prev === "dark" ? "light" : "dark")
  }

  const toggleLanguage = () => {
    setLanguage(prev => prev === "en" ? "sk" : "en")
  }

  const value = {
    theme,
    language,
    toggleTheme,
    toggleLanguage,
    setTheme,
    setLanguage,
    isLoaded
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}