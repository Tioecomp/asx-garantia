import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ASX Garantia - Sistema de Garantia",
  description: "Sistema de abertura de chamados de garantia ASX Iluminação",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
