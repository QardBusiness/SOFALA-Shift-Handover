import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SOFALA – Passagem de Turno",
  description: "Dashboard de Handover de Turno Operacional",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        {children}
      </body>
    </html>
  );
}
