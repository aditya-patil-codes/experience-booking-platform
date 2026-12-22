import type { Metadata } from "next";
import { Bricolage_Grotesque, Familjen_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

// Headings: warm and a little playful. Body: calm and very readable.
// next/font downloads both at build time and serves them from our own domain.
const heading = Bricolage_Grotesque({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

const body = Familjen_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export const metadata: Metadata = {
  // Share images need a full address. SITE_URL wins. Without it, Vercel tells every build its
  // production address in VERCEL_PROJECT_PRODUCTION_URL (without https://).
  metadataBase: new URL(siteUrl()),
  title: { default: "Wonderly", template: "%s · Wonderly" },
  description: "Book small group tours and classes from local hosts.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${heading.variable} ${body.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper font-sans text-ink">
        <Providers>
          <Navbar />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
