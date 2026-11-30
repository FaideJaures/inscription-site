import { NextResponse } from "next/server";
import connectDB from "@/app/lib/server/mongodb";
import { VoteOrder } from "@/app/lib/server/models";
import { settleVote, validSignature } from "@/app/lib/server/vote";

/**
 * OmniManager says an order's payment changed. Only a wake-up call: the state
 * is re-read from the API, never taken from this body. Anything but a 2xx is
 * retried by OmniManager.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!validSignature(req.headers.get("x-omni-signature"), raw)) {
    return NextResponse.json({ message: "Signature invalide." }, { status: 401 });
  }
  let orderId: unknown;
  try {
    const payload = JSON.parse(raw);
    orderId = payload?.data?.order?.id ?? payload?.order?.id;
  } catch {
    // handled below: no id
  }
  if (typeof orderId !== "string") return NextResponse.json({ ignored: true });
  try {
    await connectDB();
    const vote = await VoteOrder.findOne({ omniOrderId: orderId }).lean();
    if (!vote) return NextResponse.json({ ignored: true });
    await settleVote(vote);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("omni webhook:", error);
    return NextResponse.json({ message: "Réessayez." }, { status: 503 });
  }
}
