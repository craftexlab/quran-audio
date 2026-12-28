import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Bengali, Amiri } from "next/font/google";
import "./globals.css";
import { PlayerProvider } from "@/lib/player";
import Chrome from "@/components/chrome";

const inter = Inter({ subsets:["latin"], variable:"--font-inter", display:"swap" });
const bengali = Noto_Sans_Bengali({ subsets:["bengali"], variable:"--font-bn", display:"swap" });
const amiri = Amiri({ subsets:["arabic"], weight:["400","700"], variable:"--font-ar", display:"swap" });

export const metadata: Metadata = {
  title: "Quran Audio — Listen to the Quran",
  description: "Listen to all 114 Surahs by 19 reciters, with Bangla translation and Bangla tafsir.",
  manifest: "/manifest.json",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Quran Audio" },
};
export const viewport: Viewport = { themeColor: "#0e0f0e", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className={`${inter.variable} ${bengali.variable} ${amiri.variable}`}>
        <script dangerouslySetInnerHTML={{ __html:
          `try{var t=JSON.parse(localStorage.getItem('quran_audio_theme')||'"dark"');document.documentElement.dataset.theme=t==='light'?'light':'dark';}catch(e){}` }} />
        <PlayerProvider>
          <Chrome>{children}</Chrome>
        </PlayerProvider>
      </body>
    </html>
  );
}
