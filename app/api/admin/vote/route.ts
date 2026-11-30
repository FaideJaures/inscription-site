import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/app/lib/server/mongodb";
import { BAD_CREDENTIALS, isAdmin, readCredentials } from "@/app/lib/server/adminAuth";
import { Registration } from "@/app/lib/server/models";
import { EDITION } from "@/app/lib/contest";

/** Puts a project in the public vote, or takes it out. Votes already paid are kept. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const credentials = readCredentials(body);
  if (!credentials.email || !credentials.password) {
    return NextResponse.json({ message: "E-mail et mot de passe requis." }, { status: 400 });
  }
  if (typeof body?.id !== "string" || !isValidObjectId(body.id) || typeof body.published !== "boolean") {
    return NextResponse.json({ message: "Requête illisible." }, { status: 400 });
  }
  try {
    await connectDB();
    if (!(await isAdmin(credentials))) return NextResponse.json({ message: BAD_CREDENTIALS }, { status: 401 });
    const result = await Registration.updateOne(
      { _id: body.id, edition: EDITION },
      { $set: { votePublishedAt: body.published ? new Date() : null } },
    );
    if (result.matchedCount === 0) return NextResponse.json({ message: "Inscription introuvable." }, { status: 404 });
    return NextResponse.json({ published: body.published });
  } catch (error) {
    console.error("admin/vote:", error);
    return NextResponse.json({ message: "Base de données injoignable." }, { status: 500 });
  }
}
