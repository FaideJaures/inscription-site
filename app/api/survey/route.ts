import { NextResponse } from "next/server";
import connectDB from "@/app/lib/server/mongodb";
import { SurveyResponse } from "@/app/lib/server/models";
import { HOUR, clientIp, hit } from "@/app/lib/server/rateLimit";
import { EMAIL_ID, cleanSubmission } from "@/app/lib/survey";

const DUPLICATE = "Un questionnaire a déjà été envoyé avec cette adresse e-mail.";

export async function POST(req: Request) {
  // A real submission is a few kilobytes.
  if (Number(req.headers.get("content-length")) > 40_000) {
    return NextResponse.json({ message: "Réponse trop volumineuse." }, { status: 413 });
  }
  let body: { answers?: unknown; others?: unknown; consent?: unknown; website?: unknown } | null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Requête illisible." }, { status: 400 });
  }
  // Honeypot: hidden from people, filled by bots, which are told all went well.
  if (body.website) return NextResponse.json({ message: "Réponses enregistrées." }, { status: 201 });
  if (body.consent !== true) {
    return NextResponse.json({ message: "Le consentement est nécessaire." }, { status: 400 });
  }

  const clean = cleanSubmission(body.answers, body.others);
  if ("error" in clean) {
    return NextResponse.json({ message: clean.error, question: clean.question }, { status: 400 });
  }

  try {
    await connectDB();
    // Generous: a whole campus or a mobile operator can share one address.
    if (!(await hit([{ name: "survey", id: clientIp(req), max: 300, windowMs: HOUR }]))) {
      return NextResponse.json({ message: "Trop d'envois depuis ce réseau. Réessayez dans une heure." }, { status: 429 });
    }
    await SurveyResponse.init(); // the unique index must exist before the first write
    await SurveyResponse.create({
      email: clean.answers[EMAIL_ID],
      profile: clean.profile,
      answers: clean.answers,
      others: clean.others,
      consentAt: new Date(),
    });
    return NextResponse.json({ message: "Réponses enregistrées." }, { status: 201 });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return NextResponse.json({ message: DUPLICATE, question: EMAIL_ID }, { status: 409 });
    }
    console.error("survey:", error);
    return NextResponse.json({ message: "Vos réponses n'ont pas pu être enregistrées. Réessayez dans un instant." }, { status: 500 });
  }
}
