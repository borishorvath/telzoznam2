import type { Metadata } from "next"

export const metadata: Metadata = {
  robots: 'noindex, nofollow',
  title: "Admin Change Password - PhoneFinder",
  description: "Change admin password",
}

export default function ChangePasswordLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}