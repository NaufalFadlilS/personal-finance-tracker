import type { Metadata, Viewport } from "next";
import "./globals.css";
import { FinanceProvider } from "@/lib/context/FinanceContext";
import { AppShell } from "@/components/ui/AppShell";

export const metadata: Metadata = {
  title: "FinTrack — Manajemen Keuangan Pribadi Offline-First",
  description:
    "Aplikasi pencatatan keuangan pribadi modern dengan dukungan multi-wallet, offline-first, sinkronisasi otomatis, budget, hutang piutang, dan target tabungan.",
  manifest: "/manifest.json",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#0284c7",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 min-h-screen">
        <FinanceProvider>
          <AppShell>{children}</AppShell>
        </FinanceProvider>
      </body>
    </html>
  );
}
