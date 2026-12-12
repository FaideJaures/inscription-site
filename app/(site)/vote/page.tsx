import type { Metadata } from "next";
import Footer from "@/app/components/Footer";
import SectionHeading from "@/app/components/SectionHeading";
import VoteBoard from "@/app/components/VoteBoard";
import { VOTE_OPEN, VOTE_UNIT } from "@/app/lib/contest";
import { formatAmount } from "@/app/lib/vote";

export const metadata: Metadata = {
  title: "Vote du public",
  description: "Soutenez votre projet préféré du MBAYA CODE CONTEST.",
};

export default function VotePage() {
  return (
    <main id="top">
      <section className="page-intro page-wrap">
        <SectionHeading
          level={1}
          label="vote"
          title="Vote du public"
          lead={VOTE_OPEN ? `${formatAmount(VOTE_UNIT)} = 1 vote, payé par Airtel Money ou Moov Money.` : "Le vote n'est pas ouvert."}
        />
      </section>
      {VOTE_OPEN && (
        <section className="zone zone-tight page-wrap">
          <VoteBoard />
        </section>
      )}
      <Footer />
    </main>
  );
}
