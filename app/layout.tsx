import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Toaster } from "sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Terminal Starter",
  description: "Real-time analysis dashboard",
};

export const dynamic = "force-dynamic";

const themeScript = `
(function(){
  try {
    var t = localStorage.getItem('theme');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorBackground: "#ffffff",
          colorPrimary: "#00BB3B",
          colorText: "#111827",
        },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        </head>
        <body
          className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased bg-panel text-ink min-h-screen`}
        >
          <Header />
          <main className="max-w-[1600px] mx-auto px-3 py-2">{children}</main>
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--panel-alt)",
                border: "1px solid var(--stroke)",
                color: "var(--ink)",
                fontFamily: "var(--font-inter)",
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
