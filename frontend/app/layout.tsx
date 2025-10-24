import type { Metadata } from "next";
import "./globals.css";
import { AuthSessionProvider } from "@/providers/auth-session-provider";
import { Navbar } from "@/components/layout/navbar";

export const metadata: Metadata = {
  title: "Stacks AMM",
  description: "Trade any token on Stacks",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthSessionProvider>
          <Navbar />
          {children}
        </AuthSessionProvider>
      </body>
    </html>
  );
}
