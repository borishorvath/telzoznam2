import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin Login - PhoneFinder',
  description: 'Admin login page for PhoneFinder dashboard',
  robots: 'noindex, nofollow', // Prevent search engines from indexing admin pages
}

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}