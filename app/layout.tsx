import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CeloTip — Community Tipping on Celo",
  description: "Send USDm tips to community members. Powered by MiniPay.",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  other: {
    "talentapp:project_verification":
      "927b3b904c016394c8974f5123cfb063072ae80a9de4d2baef93dd3d2777570596762f051a922543de7a8e37d1249c4144962c0d999e54b4bd3b696f4209ddbb",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#FCFAF7] text-gray-900 min-h-screen`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
