import { NextResponse } from "next/server";
import connectDB from "@/app/lib/server/mongodb";
import { Registration, VoteOrder } from "@/app/lib/server/models";
import { settleVote } from "@/app/lib/server/vote";

const RECHECK_MS = 10_000;

/** State of one vote, for its waiting page. Works after the vote has closed: a late payment still counts. */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const unknown = NextResponse.json({ message: "Vote introuvable." }, { status: 404 });
  if (!/^[A-Za-z0-9_-]{24}$/.test(token)) return unknown;
  try {
    await connectDB();
    const now = Date.now();
    // Covers a webhook that did not arrive. One caller per 10 s gets to ask.
    const claimed = await VoteOrder.findOneAndUpdate(
      {
        token,
        status: "pending",
        omniOrderId: { $type: "string" },
        $or: [{ checkedAt: null }, { checkedAt: { $lt: new Date(now - RECHECK_MS) } }],
      },
      { $set: { checkedAt: new Date(now) } },
    ).lean();
    if (claimed) await settleVote(claimed).catch((error) => console.error("vote recheck:", error));

    const vote = await VoteOrder.findOne({ token }).lean();
    if (!vote) return unknown;
    const registration = await Registration.findById(vote.registrationId, { "project.titre": 1 }).lean();
    return NextResponse.json(
      {
        status: vote.status,
        amount: vote.amount,
        votes: vote.votes,
        titre: registration?.project?.titre ?? "",
        paymentUrl: vote.status === "pending" ? (vote.paymentUrl ?? null) : null,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("vote status:", error);
    return NextResponse.json({ message: "Statut momentanément indisponible." }, { status: 503 });
  }
}
