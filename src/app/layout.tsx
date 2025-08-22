import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AgriflowProvider } from "@/lib/state";
import { AppShell } from "@/components/AppShell";
import { AuthWrapped } from "@/components/AuthWrapped";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AgriFlow",
  description: "AgriFlow",
  icons: {
    icon: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <AuthWrapped>
          <AgriflowProvider>
            <AppShell>{children}</AppShell>
          </AgriflowProvider>
        </AuthWrapped>
      </body>
    </html>
  );
}
