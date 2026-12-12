import { NextResponse } from "next/server";
import connectDB from "@/app/lib/server/mongodb";
import { BAD_CREDENTIALS, isAdmin, readCredentials } from "@/app/lib/server/adminAuth";
import { SurveyResponse } from "@/app/lib/server/models";
import type { SurveyEntry } from "@/app/lib/admin-types";

export async function POST(req: Request) {
  let body: { email?: unknown; password?: unknown } | null;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Requête illisible." }, { status: 400 });
  }
  const credentials = readCredentials(body);
  if (!credentials.email || !credentials.password) {
    return NextResponse.json({ message: "E-mail et mot de passe requis." }, { status: 400 });
  }

  try {
    await connectDB();
    if (!(await isAdmin(credentials))) {
      return NextResponse.json({ message: BAD_CREDENTIALS }, { status: 401 });
    }
    const docs = await SurveyResponse.find().sort({ createdAt: -1 }).lean();
    const responses: SurveyEntry[] = docs.map((doc) => ({
      id: String(doc._id),
      createdAt: new Date(doc.createdAt).toISOString(),
      profile: doc.profile,
      answers: doc.answers as SurveyEntry["answers"],
      others: (doc.others ?? {}) as SurveyEntry["others"],
    }));
    return NextResponse.json({ responses });
  } catch (error) {
    console.error("admin/survey:", error);
    return NextResponse.json({ message: "Base de données injoignable." }, { status: 500 });
  }
}
