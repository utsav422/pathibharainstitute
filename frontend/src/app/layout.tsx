import type { Metadata, Viewport } from "next";
import { Playfair_Display, Poppins } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { AppProviders } from "@/providers/app-providers";

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://pathibharainstitute.org.np";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pathibhara Institute of Training and Skills | Caregiver Training in Nepal",
    template: "%s | Pathibhara Institute",
  },
  description:
    "Pathibhara Institute of Training and Skills in Damak-6, Jhapa, Nepal, offers practical caregiver training, nursing assistant courses and compassionate, person-centred care education.",
  keywords: [
    "caregiver training Nepal",
    "nursing assistant course Jhapa",
    "caregiving institute Damak",
    "elderly care training Nepal",
  ],
  applicationName: "Pathibhara Institute of Training and Skills",
  authors: [{ name: "Pathibhara Institute of Training and Skills" }],
  creator: "Pathibhara Institute of Training and Skills",
  openGraph: {
    type: "website",
    locale: "en_NP",
    url: siteUrl,
    siteName: "Pathibhara Institute of Training and Skills",
    title: "Building Skilled Caregivers. Creating Compassionate Futures.",
    description:
      "Practical caregiver training, nursing assistant education and compassionate care learning in Damak-6, Jhapa, Nepal.",
    images: [
      {
        url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "Caregiver training at Pathibhara Institute",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pathibhara Institute of Training and Skills",
    description:
      "Practical caregiver training, nursing assistant education and compassionate care learning in Nepal.",
  },
  icons: {
    icon: "/brand-mark-logo.png",
    shortcut: "/brand-mark-logo.png",
    apple: "/brand-mark-logo.png",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: siteUrl },
};

export const viewport: Viewport = {
  themeColor: "#1B3A8C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${playfair.variable}`}>
      <body className="min-h-screen bg-bg text-body">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
