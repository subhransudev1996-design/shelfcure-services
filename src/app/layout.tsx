import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import CustomCursor from "@/components/CustomCursor/CustomCursor";
import { Agentation } from "agentation";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ShelfCure | The Digital Nervous System for Healthcare",
  description: "Rebuilding healthcare operations for the AI era. ShelfCure is a futuristic operating ecosystem connecting pharmacies, hospitals, diagnostics, and distribution networks with real-time AI and automated workflow infrastructure.",
  keywords: ["ShelfCure", "healthcare operating system", "pharmacy management software", "hospital management", "medical AI", "healthcare distribution", "india healthcare"],
  openGraph: {
    title: "ShelfCure | The Digital Nervous System for Healthcare",
    description: "Rebuilding healthcare operations for the AI era. ShelfCure is a futuristic operating ecosystem connecting pharmacies, hospitals, diagnostics, and distribution networks.",
    type: "website",
    locale: "en_US",
  },
};

export const viewport: Viewport = {
  themeColor: "#050816",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${spaceGrotesk.variable}`}>
      <body>
        {/* Custom cursor element */}
        <CustomCursor />
        
        {/* Persistent Futuristic Background System */}
        <div className="ambient-bg">
          <div className="grid-overlay" />
          <div className="glow-mesh-1" />
          <div className="glow-mesh-2" />
          <div className="glow-mesh-3" />
        </div>

        {/* Content Wrapper */}
        <div style={{ position: "relative", zIndex: 1 }}>
          {children}
        </div>

        {process.env.NODE_ENV === "development" && <Agentation />}
      </body>
    </html>
  );
}
