import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/caveat";
import "@fontsource-variable/inter";
import "./globals.css";
import { MotionProvider } from "@/components/motion-provider";
import { RailPulse } from "@/components/motion";
import { SmoothScroll } from "@/components/smooth-scroll";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/data/site";
import { themeScript } from "@/lib/theme";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Yash Gawade — Frontend Developer",
    template: "%s — Yash Gawade",
  },
  description:
    "I design and build thoughtful digital experiences. Frontend and full-stack developer based in Pune, India.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="relative flex min-h-dvh flex-col bg-background text-foreground">
        {/* A thin light runs down the dashed rails now and then. */}
        <RailPulse />
        <SmoothScroll />
        <MotionProvider>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
