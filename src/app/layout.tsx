import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "Sai Krishna Bykani | Automation, Performance & AI Test Engineer";
const description =
  "Test engineer for payment systems in Hyderabad. Automation with Selenium and REST Assured, load testing with JMeter, and AI evaluation. Watch a payment get tested live.";

export const metadata: Metadata = {
  metadataBase: new URL("https://saibykani-portfolio.vercel.app"),
  title,
  description,
  keywords: [
    "Sai Krishna Bykani", "Automation Test Engineer", "Performance Test Engineer", "AI Test Engineer", "SDET",
    "Selenium", "REST Assured", "JMeter", "Cucumber BDD", "Payment testing", "UPI testing",
  ],
  authors: [{ name: "Sai Krishna Bykani" }],
  openGraph: { type: "website", locale: "en_US", url: "/", title, description, siteName: "Sai Krishna Bykani", images: ["/og.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0b0812" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/bricolage.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/kalnia.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* Reveal animations only hide content when scripts can bring it back */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');window.__errors=[];addEventListener('error',function(e){if(e.message)window.__errors.push(e.message)})" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
