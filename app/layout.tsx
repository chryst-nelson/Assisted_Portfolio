import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cornelius — AI Portfolio",
  description: "Ask the AI about my skills, projects, and experience.",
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
