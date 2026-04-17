import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Kanban Board",
  description: "A premium dark Kanban board built with Next.js, Zustand, Tailwind CSS, Framer Motion, and dnd-kit.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className="min-h-full bg-neutral-950 text-neutral-50 antialiased">
        {children}
      </body>
    </html>
  );
}
