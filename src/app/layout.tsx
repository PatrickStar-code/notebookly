import type { Metadata } from "next";
import { Edu_NSW_ACT_Foundation } from "next/font/google";
import "./globals.css";
import ToggleButtom from "./_components/toggleButtom";
import SketchToastProvider from "./_components/sketchToastProvider";
import "react-toastify/dist/ReactToastify.css";

export const metadata: Metadata = {
  title: "Notebookly",
  description:
    "Seu caderno digital e diário pessoal com identidade desenhada à mão — organize cadernos personalizados, escreva notas com texto rico ou escrita livre à caneta e acompanhe seu diário emocional.",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

const edu = Edu_NSW_ACT_Foundation({
  subsets: ["latin"],
  variable: "--font-edu",
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      <body className={`${edu.variable} antialiased h-screen`}>
        {children}
        <SketchToastProvider />
        <div className="h-12 fixed right-2 lg:right-8 bottom-2 z-50">
          <ToggleButtom />
        </div>
      </body>
    </html>
  );
}
