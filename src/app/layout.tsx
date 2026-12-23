import type { Metadata } from "next";
import { Noto_Serif_Display, Space_Grotesk } from "next/font/google";
import "./globals.css";

const sans = Space_Grotesk({
  variable: "--font-sans",
  subsets: ["latin"],
});

const serif = Noto_Serif_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  style: "italic",
  weight: "400",
});

export const metadata: Metadata = {
  title: "Sital Nagarkoti, software developer",
  description: "Sital Nagarkoti builds web applications, decentralized applications and reliable testing workflows.",
};

// Runs before first paint so the scroll-driven layout never flashes its static fallback.
// Keep the condition in step with shouldAnimate() in src/lib/scroll-story.ts.
const motionInitScript = `try{if(innerHeight>=520&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
