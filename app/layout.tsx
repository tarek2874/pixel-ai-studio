import type { Metadata } from "next";
import { Geist, Geist_Mono, Patrick_Hand } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const patrickHand = Patrick_Hand({ variable: "--font-handwriting", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: "Pixel AI Studio | Create, Learn & Design",
  description: "An AI-powered creative and study workspace for image generation and editing, structured notes, engineering sketches, revision tools and social content drafts.",
  applicationName: "Pixel AI Studio",
  keywords: ["AI photo editor", "AI image generation", "study notes", "engineering diagrams", "flashcards", "social media content"]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${patrickHand.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
