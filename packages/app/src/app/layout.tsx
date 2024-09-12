import type { Metadata } from "next"
import "./globals.css"
import { APP_HOST } from "@/config"

import "@/services/firebase"

import Provider from "@/context/provider"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Analytics } from "@vercel/analytics/next"
import { GeistSans } from "geist/font/sans"

const APP_NAME = "Mammoth | Solana’s #1 Prediction Market"
const APP_DEFAULT_TITLE = "Mammoth | Solana’s #1 Prediction Market"
const APP_TITLE_TEMPLATE = "%s - App"
const APP_DESCRIPTION = "Mammoth Prediction APP"
const APP_IMAGE_URL = `${APP_HOST}/about.png`
const APP_URL = `${APP_HOST}`

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DEFAULT_TITLE,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_DEFAULT_TITLE,
    startupImage: [APP_IMAGE_URL],
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: APP_DESCRIPTION,
    url: APP_URL,
    images: [
      {
        url: APP_IMAGE_URL,
        width: 1240,
        height: 600,
        alt: "App Image",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: {
      default: APP_DEFAULT_TITLE,
      template: APP_TITLE_TEMPLATE,
    },
    description: APP_DESCRIPTION,
    images: [
      {
        url: APP_IMAGE_URL,
        alt: "App Image",
      },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="./favicon.svg" />
      </head>
      <body className={GeistSans.className} style={{ position: "relative" }}>
        <Provider>{children}</Provider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  )
}
