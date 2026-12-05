import type { Metadata, Viewport } from "next";
import { Barlow, Big_Shoulders_Stencil } from "next/font/google";
import "./globals.css";
import RegisterSW from "./RegisterSW";

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const stencil = Big_Shoulders_Stencil({
  variable: "--font-stencil-face",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MyFit",
  description: "Bodyweight workout tracker. Get a plan from your max push-ups, log your sets and keep a streak going.",
  applicationName: "MyFit",
  appleWebApp: { capable: true, title: "MyFit", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f4efe4",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${barlow.variable} ${stencil.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
