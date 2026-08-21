import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "UrbanPulse AI — Civic Command Center",
  description: "AI powered urban intelligence and civic infrastructure management platform. Transform citizen reports into AI-scored municipal tasks with repair verification and government analytics.",
  keywords: ["urban", "civic", "infrastructure", "AI", "municipal", "government", "complaint management"],
  openGraph: {
    title: "UrbanPulse AI — Civic Command Center",
    description: "AI powered urban intelligence and civic infrastructure management platform.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: "12px",
              padding: "12px 16px",
              fontSize: "14px",
              fontWeight: "600",
              boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            },
            success: {
              iconTheme: { primary: "#10b981", secondary: "white" },
            },
            error: {
              iconTheme: { primary: "#ef4444", secondary: "white" },
            },
          }}
        />
      </body>
    </html>
  );
}