import type { Metadata, Viewport } from "next";
import { Golos_Text } from "next/font/google";
import "./globals.css";

const golos = Golos_Text({
  variable: "--font-golos",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AVTOMASTER PRO — Автосервис и диагностика в Ташкенте",
  description:
    "Компьютерная диагностика, ТО, ремонт двигателя, ходовой и гибридов в Ташкенте. Честный прайс в сумах и AI-консультант.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f3f4f6",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${golos.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#f3f4f6] text-[#14171c] selection:bg-[#c43129]/15 selection:text-[#14171c]">
        {children}
      </body>
    </html>
  );
}
