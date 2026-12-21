import type { Metadata, Viewport } from "next";
import { PwaRegister } from "@/components/PwaRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mosslight",
  description: "A quiet forest companion for your inner weather. Local-first, zero-judgment.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Mosslight",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d1110",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-dvh w-full bg-[var(--bg-forest)] text-[var(--text-primary)] md:flex md:items-center md:justify-center md:p-6">
        <PwaRegister />
        <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-[var(--bg-frame)] md:min-h-[844px] md:max-w-[430px] md:rounded-[32px] md:border md:border-[var(--border-subtle)] md:shadow-2xl">
          {children}
        </div>
      </body>
    </html>
  );
}
