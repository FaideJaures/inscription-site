import type { Metadata } from "next";
import Footer from "@/app/components/Footer";
import VoteTracker from "@/app/components/VoteTracker";

export const metadata: Metadata = {
  title: "Votre vote",
  robots: { index: false },
  referrer: "no-referrer",
};

export default async function VoteStatusPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main id="top">
      <section className="page-wrap receipt-page">
        <VoteTracker token={token} />
      </section>
      <Footer />
    </main>
  );
}
