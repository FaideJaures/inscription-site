import { randomBytes } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/app/lib/server/mongodb";
import { Registration, VoteOrder } from "@/app/lib/server/models";
import { createVoteOrder, OmniError, voteConfigured } from "@/app/lib/server/omni";
import { clientIp, hit, HOUR } from "@/app/lib/server/rateLimit";
import { orderMatches, publishedProjects } from "@/app/lib/server/vote";
import { EDITION, VOTE_OPEN } from "@/app/lib/contest";
import { isVoteAmount, isVoteOperator, normalizePayer, votesFor } from "@/app/lib/vote";

const refuse = (message: string, status: number) => NextResponse.json({ message }, { status });
const CLOSED = "Le vote n'est pas ouvert.";

export async function GET() {
  if (!VOTE_OPEN) return refuse(CLOSED, 403);
  try {
    await connectDB();
    return NextResponse.json(
      { projects: await publishedProjects() },
      { headers: { "Cache-Control": "public, s-maxage=10, stale-while-revalidate=20" } },
    );
  } catch (error) {
    console.error("vote list:", error);
    return refuse("Le vote est momentanément indisponible.", 503);
  }
}

/** Opens a paid vote: our row first, then the order the voter will pay. */
export async function POST(req: Request) {
  if (!VOTE_OPEN) return refuse(CLOSED, 403);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const projectId = body?.projectId;
  const amount = body?.amount;
  const operator = body?.operator;
  const payer = normalizePayer(body?.phone);
  if (typeof projectId !== "string" || !isValidObjectId(projectId)) return refuse("Projet inconnu.", 400);
  if (!isVoteAmount(amount)) return refuse("Choisissez un des montants proposés.", 400);
  if (!isVoteOperator(operator)) return refuse("Choisissez Airtel Money ou Moov Money.", 400);
  if (!payer) return refuse("Ce numéro n'est pas un numéro mobile money gabonais valide.", 400);
  if (!voteConfigured()) {
    console.error("vote: OMNI_* settings are missing");
    return refuse("Le paiement est momentanément indisponible.", 503);
  }

  try {
    await connectDB();
    const allowed = await hit([
      { name: "vote-ip", id: clientIp(req), max: 60, windowMs: HOUR },
      { name: "vote-phone", id: payer, max: 20, windowMs: HOUR },
    ]);
    if (!allowed) return refuse("Trop de demandes. Réessayez plus tard.", 429);

    const project = await Registration.findOne(
      { _id: projectId, edition: EDITION, votePublishedAt: { $ne: null } },
      { project: 1 },
    ).lean();
    if (!project) return refuse("Ce projet ne participe pas au vote.", 404);

    const token = randomBytes(18).toString("base64url");
    const vote = { token, amount, votes: votesFor(amount) };
    await VoteOrder.create({ ...vote, edition: EDITION, registrationId: projectId, voterPhone: payer });

    try {
      const order = await createVoteOrder({
        token,
        quantity: vote.votes,
        operator,
        payerPhone: payer,
        note: `Vote : ${project.project?.titre ?? projectId}`.slice(0, 300),
      });
      // A promotion, a tax or a changed price in OmniManager would charge
      // something other than what the voter chose: never send them to pay it.
      if (!orderMatches(vote, order) || !order.paymentUrl) {
        throw new OmniError(502, "ORDER_MISMATCH", `order ${order.id}: ${order.total} ${order.currencyCode}, expected ${amount} XAF`);
      }
      await VoteOrder.updateOne({ token }, { $set: { omniOrderId: order.id, paymentUrl: order.paymentUrl } });
    } catch (error) {
      await VoteOrder.updateOne({ token }, { $set: { status: "failed" } });
      console.error("vote: order failed", error instanceof OmniError ? `${error.status} ${error.code} ${error.message}` : error);
      if (error instanceof OmniError && error.code === "PAYMENT_METHOD_DISABLED") {
        return refuse("Cet opérateur n'est pas disponible pour le moment. Essayez l'autre.", 409);
      }
      return refuse("Le paiement n'a pas pu être préparé. Réessayez dans un instant.", 502);
    }
    return NextResponse.json({ token }, { status: 201 });
  } catch (error) {
    console.error("vote:", error);
    return refuse("Le vote est momentanément indisponible.", 500);
  }
}
