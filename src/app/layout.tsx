import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { QueryProvider } from "@/components/providers/query-provider";
import { RouteTransitionLoader } from "@/components/layout/route-transition-loader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-heading",
});

export const metadata: Metadata = {
  title: "TextileOps — Fabric Sampling & Workflow OS",
  description: "Stop chasing emails and lost samples. Manage requests, approvals, and revisions in one place — and close deals faster with TextileOps.",
  icons: {
    icon: "/TextileOps_Favicon.svg",
  },
};

import { ToastContainer } from "@/components/ui/toast-container";
import { auth } from "@/lib/auth";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <QueryProvider session={session}>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                "name": "Archenos",
                "url": "https://www.archenos.com"
              })
            }}
          />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "WebSite",
                "name": "TextileOps",
                "url": "https://www.textileops.com",
                "publisher": {
                  "@type": "Organization",
                  "name": "Archenos",
                  "url": "https://www.archenos.com"
                }
              })
            }}
          />
          <Suspense fallback={null}>
            <RouteTransitionLoader />
          </Suspense>
          {children}
          <ToastContainer />
        </QueryProvider>
      </body>
    </html>
  );
}
