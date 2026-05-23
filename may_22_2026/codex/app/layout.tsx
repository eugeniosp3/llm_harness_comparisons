import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CODEX_CLI",
  description: "Turn still images into cinematic background videos."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
