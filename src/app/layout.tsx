import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Last-Minute Life Saver — AI productivity companion",
  description:
    "An AI-powered productivity companion that proactively helps you plan, prioritize and finish tasks before deadlines are missed. Powered by Google Gemini.",
};

export const viewport: Viewport = {
  themeColor: "#0a0a12",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
