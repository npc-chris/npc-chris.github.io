import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Chris Udonsi — Software, Embedded Firmware & Physical Hardware",
  description:
    "Portfolio of Chris Udonsi, First Class Computer Engineering student (Covenant University) building across full-stack TypeScript, embedded C/C++ firmware, and physical hardware.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="min-h-screen bg-[#F4F2EC] text-[#141413] antialiased selection:bg-[#141413] selection:text-[#F4F2EC]">
        <div
          role="status"
          className="w-full bg-[#141413] px-4 py-2 text-center font-mono text-xs tracking-wide text-[#F4F2EC]"
        >
          🚧 Work in progress — this portfolio is still being built.
        </div>
        {children}
      </body>
    </html>
  );
}
