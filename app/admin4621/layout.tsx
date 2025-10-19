import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin Dashboard - PhoneFinder',
  description: 'Admin dashboard for managing phone searches and transactions',
  robots: 'noindex, nofollow', // Prevent search engines from indexing admin pages
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}