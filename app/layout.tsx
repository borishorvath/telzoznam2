import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import Script from 'next/script'
import { ThemeProvider } from '@/contexts/ThemeContext'
// Force rebuild v2.1 - 2025-01-09
import './globals.css'

export const metadata: Metadata = {
  title: 'PhoneFinder',
  description: 'Created with creativity',
  generator: '',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        {/* Theme initialization script - prevent FOUC without hydration mismatch */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            (function() {
              try {
                const savedTheme = localStorage.getItem('phone-finder-theme');
                const theme = (savedTheme === 'light' || savedTheme === 'dark') ? savedTheme : 'dark';
                
                // Use CSS custom properties on body instead of html to avoid hydration mismatch
                document.addEventListener('DOMContentLoaded', function() {
                  document.body.style.setProperty('--theme-bg', theme === 'dark' ? '#0a0a0a' : '#ffffff');
                  document.body.style.setProperty('--theme-text', theme === 'dark' ? '#ffffff' : '#000000');
                  document.body.setAttribute('data-theme', theme);
                });
              } catch (e) {
                // Fallback to dark theme
                document.addEventListener('DOMContentLoaded', function() {
                  document.body.style.setProperty('--theme-bg', '#0a0a0a');
                  document.body.style.setProperty('--theme-text', '#ffffff');
                  document.body.setAttribute('data-theme', 'dark');
                });
              }
            })()
          `}
        </Script>
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        {/* Initialize portal container early to prevent dialog issues */}
        <Script id="init-portal" strategy="beforeInteractive">
          {`
            if (typeof document !== 'undefined' && !document.getElementById('radix-portal-container')) {
              const container = document.createElement('div');
              container.id = 'radix-portal-container';
              container.style.position = 'relative';
              container.style.zIndex = '1';
              document.body.appendChild(container);
            }
          `}
        </Script>
        <ThemeProvider>
          {children}
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
