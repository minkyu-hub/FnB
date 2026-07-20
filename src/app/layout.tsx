import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "매장 정산 대시보드",
  description: "5개 직영 매장 매출·지출·인건비 정산 및 운영 현황 대시보드",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-neutral-50 text-neutral-900">
        <Nav />
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-6">
          {children}
        </main>
      </body>
    </html>
  );
}
