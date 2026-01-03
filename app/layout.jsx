import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import SiteShell from "./_components/SiteShell";

export const metadata = {
  title: "AdamAngler — Your AI Fishing Companion",
  description: "AI-powered fishing companion."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider>
          <SiteShell>{children}</SiteShell>
          <Toaster />
          <SonnerToaster richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
