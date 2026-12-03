import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Rajdhani, Plus_Jakarta_Sans, Exo_2 } from "next/font/google";
import "./globals.css";
const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
});
const exo = Exo_2({ variable: "--font-exo", subsets: ["latin"] });
export const metadata: Metadata = {
  title: "EXAJUN — Robot Management System",
  description:
    "Robot fleet command center and EXAJUN design system. Control, monitor, optimize.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${rajdhani.variable} ${jakarta.variable} ${exo.variable}`}
    >
      <body>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}