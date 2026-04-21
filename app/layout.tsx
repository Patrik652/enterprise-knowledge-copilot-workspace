import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Enterprise Knowledge Copilot Workspace",
  description:
    "Lokálne MVP pre enterprise knowledge copilota s citáciami, workflow akciou a správou zdrojov.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sk">
      <body>{children}</body>
    </html>
  );
}
