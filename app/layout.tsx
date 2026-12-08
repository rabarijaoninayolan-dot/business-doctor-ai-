
import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "BUSINESS DOCTOR AI",
  description:
    "AI-powered platform that detects business problems and provides intelligent solutions worldwide.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
