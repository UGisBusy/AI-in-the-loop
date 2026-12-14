import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Comb | NYCU Group 24",
  description: "Editable poster draft for the AI-in-the-Loop project.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
