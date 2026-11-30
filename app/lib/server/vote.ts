import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { EDITION } from "@/app/lib/contest";
import type { VoteProject } from "@/app/lib/vote";
import { Registration, VoteOrder, type VoteOrderDoc } from "./models";
import { getOrder, type OmniOrder } from "./omni";

export async function voteTotals(): Promise<Map<string, { votes: number; amount: number }>> {
  const rows = await VoteOrder.aggregate<{ _id: unknown; votes: number; amount: number }>([
    { $match: { edition: EDITION, status: "paid" } },
    { $group: { _id: "$registrationId", votes: { $sum: "$votes" }, amount: { $sum: "$amount" } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), { votes: row.votes, amount: row.amount }]));
}

/** The projects an admin published, most votes first. */
export async function publishedProjects(): Promise<VoteProject[]> {
  const [docs, totals] = await Promise.all([
    Registration.find(
      { edition: EDITION, votePublishedAt: { $ne: null } },
      { groupName: 1, project: 1, "members.etablissement": 1 },
    )
      .sort({ createdAt: 1 })
      .lean(),
    voteTotals(),
  ]);
  return docs
    .map((doc) => ({
      id: String(doc._id),
      titre: doc.project?.titre ?? "",
      descriptif: doc.project?.descriptif ?? "",
      langages: doc.project?.langages ?? "",
      groupName: doc.groupName,
      schools: [...new Set(doc.members.map((m) => m.etablissement ?? "").filter(Boolean))],
      votes: totals.get(String(doc._id))?.votes ?? 0,
    }))
    .sort((a, b) => b.votes - a.votes);
}

/** What was ordered is exactly what this vote is worth: the vote product, the quantity, the total, in XAF. */
export function orderMatches(vote: Pick<VoteOrderDoc, "amount" | "votes">, order: OmniOrder): boolean {
  return (
    order.total === vote.amount &&
    order.currencyCode === "XAF" &&
    order.items.length === 1 &&
    order.items[0].productId === process.env.OMNI_VOTE_PRODUCT &&
    order.items[0].quantity === vote.votes
  );
}

/**
 * Re-reads the order and applies what OmniManager says. Safe to repeat: every
 * update names the state it leaves, so a vote is counted once and a refund
 * takes it back once. A failed payment attempt stays `pending`: the voter can
 * try again on the payment page.
 */
export async function settleVote(vote: Pick<VoteOrderDoc, "token" | "amount" | "votes" | "omniOrderId">) {
  if (!vote.omniOrderId) return;
  const order = await getOrder(vote.omniOrderId);
  if (order.paymentStatus === "paid") {
    if (!orderMatches(vote, order)) {
      console.error("vote: paid order does not match the vote", vote.token.slice(0, 6), order.id);
      return;
    }
    await VoteOrder.updateOne(
      { token: vote.token, status: { $in: ["pending", "failed"] } },
      { $set: { status: "paid", paidAt: new Date() } },
    );
  } else if (order.paymentStatus === "refunded") {
    await VoteOrder.updateOne({ token: vote.token, status: { $ne: "refunded" } }, { $set: { status: "refunded" } });
  } else if (order.status === "cancelled") {
    await VoteOrder.updateOne({ token: vote.token, status: "pending" }, { $set: { status: "failed" } });
  }
}

const TOLERANCE_S = 5 * 60;

/** `X-Omni-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256(secret, "<t>.<raw body>")>` */
export function validSignature(header: string | null, rawBody: string, now = Date.now()): boolean {
  const secret = process.env.OMNI_WEBHOOK_SECRET;
  const match = /^t=(\d{1,12}),v1=([0-9a-f]{64})$/.exec(header ?? "");
  if (!secret || !match) return false;
  if (Math.abs(now / 1000 - Number(match[1])) > TOLERANCE_S) return false;
  const expected = createHmac("sha256", secret).update(`${match[1]}.${rawBody}`).digest();
  return timingSafeEqual(expected, Buffer.from(match[2], "hex"));
}
