import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Nota — Akıllı Ders Notu Çıkarıcı",
  description: "Yapay zeka destekli ders notu çıkarma, flashcard ve quiz platformu",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body className="antialiased">
        {children}
        <Toaster position="top-right"
          toastOptions={{ success: { iconTheme: { primary: "#15803d", secondary: "white" } } }} />
      </body>
    </html>
  );
}
