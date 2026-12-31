import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", weight: ["400", "500", "600", "700", "800"] });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", weight: ["500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "ResQPlate — BVDU IMED, Pune",
  description: "Claim fresh surplus meals from BVDU IMED Pune events, cut food waste, and track real-time carbon impact.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body suppressHydrationWarning className="font-sans antialiased bg-[#F3F6FB] text-[#0E1B33]">{children}</body>
    </html>
  );
}



