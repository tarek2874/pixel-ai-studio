import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pixel AI Studio | Create, Learn & Design",
  description: "An AI-powered creative and study workspace for image generation and editing, structured notes, engineering sketches, revision tools and social content drafts.",
  applicationName: "Pixel AI Studio",
  keywords: ["AI photo editor", "AI image generation", "study notes", "engineering diagrams", "flashcards", "social media content"]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}