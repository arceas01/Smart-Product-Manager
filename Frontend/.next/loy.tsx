import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Smart PM — AI Product Manager",
    template: "%s | Smart PM",
  },
  description:
    "AI-assisted product management workspace with a project command center for delivery health, requirements, sprint planning, team workload, roadmap milestones, release planning, and analytics.",
  applicationName: "Smart PM",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Smart PM",
  },
  category: "productivity",
  creator: "Smart PM Team",
  publisher: "Smart PM",
  robots: {
    index: true,
    follow: true,
  },
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  keywords: [
    "AI Product Manager",
    "Project Management",
    "Sprint Planning",
    "Requirements",
    "User Stories",
    "PRD Generator",
    "Product Roadmap",
    "Release Planning",
    "Milestone Tracking",
    "Project Risk Register",
    "Decision Log",
    "Project Planning",
    "Team Workload",
    "Project Intelligence",
  ],
  authors: [{ name: "Smart PM Team" }],
  twitter: {
    card: "summary",
    title: "Smart PM — AI Product Manager",
    description:
      "Plan project delivery, manage requirements and sprints, track risks and decisions, coordinate teams, and review project intelligence in one workspace.",
  },
  openGraph: {
    title: "Smart PM — AI Product Manager",
    description:
      "An AI-assisted project command center for planning, requirements, sprint delivery, risk management, decision tracking, team coordination, and project intelligence.",
    siteName: "Smart PM",
    type: "website",
  },
  icons: {
    icon: "/logo1.png",
    shortcut: "/logo1.png",
    apple: "/logo1.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col antialiased">{children}</body>
    </html>
  );
}
