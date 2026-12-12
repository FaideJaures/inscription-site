/**
 * Root layout of the survey. Separate from the contest site's (route groups): its
 * own small stylesheet, in the style of OmniCar /terrain, and nothing else.
 */
import type { Metadata, Viewport } from "next";
import "./survey.css";

const TITLE = "Enquête : le numérique au Gabon et MBAYA CODE CONTEST";
const DESCRIPTION = "Développeurs, étudiants, enseignants et personnels administratifs : donnez votre avis sur le numérique au Gabon. Environ 10 minutes.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { type: "website", locale: "fr_FR", title: TITLE, description: DESCRIPTION },
  icons: { icon: "/icon.png" },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#111827" }],
};

export default function SurveyLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="body">{children}</body>
    </html>
  );
}
