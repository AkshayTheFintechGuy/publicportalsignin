import type { Metadata } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Request Portal MVP",
  description: "Email-only login MVP for a public request portal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {/* SessionProvider makes NextAuth session state available to client pages. */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
