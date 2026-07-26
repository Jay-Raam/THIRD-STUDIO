import type { Metadata } from "next";
import "./globals.css";
import AppLayout from "@/components/AppLayout";

export const metadata: Metadata = {
  title: "THIRD — Furniture & Collectible Design",
  description:
    "Sculptural forms carved from single stones and premium raw materials by Third Studio, designed to blur the line between furniture and art. Handcrafted in Mexico.",
  keywords: ["Third", "Third Studio", "Furniture", "Collectible Design", "Travertine", "Lava Rock"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
