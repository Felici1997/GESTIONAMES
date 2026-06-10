import type { Metadata } from "next"
import "./globals.css"
import { ClerkProvider } from "@clerk/nextjs"

export const metadata: Metadata = {
  title: "Gestion d'Âme",
  description: "Application de gestion pastorale et de suivi spirituel",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
      <html lang="fr" data-theme="light">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
