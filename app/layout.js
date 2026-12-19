import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import Header from "@/components/header";
import { ThemeProvider } from "@/components/theme-provider";
import { dark } from "@clerk/themes";
import GuidedTour from "@/components/guided-tour";

export const metadata = {
  title: "Optiviz - AI Career Coach",
  description:
    "AI-powered career intelligence, ATS resume builder, cover letter studio, and interview prep.",
};

export default function RootLayout({ children }) {
  const hasClerk = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim()
  );

  const content = (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <Header />

      <main className="min-h-screen">{children}</main>

      <Toaster richColors />
      <GuidedTour />

      <footer className="bg-muted/50 py-12">
        <div className="container mx-auto px-4 text-center text-gray-200">
          <p>MADE BY DEVELOPERS OF LOVELY PROFESSIONAL UNIVERSITY</p>
        </div>
      </footer>
    </ThemeProvider>
  );

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/logo.png" sizes="any" />
      </head>

      <body className="font-sans antialiased">
        {hasClerk ? (
          <ClerkProvider
            appearance={{
              baseTheme: dark,
            }}
          >
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}
