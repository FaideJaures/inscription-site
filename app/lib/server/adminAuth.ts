import "server-only";
import bcrypt from "bcryptjs";
import { LegacyUser } from "./models";

// Compared against when the address is unknown, so a wrong e-mail and a wrong
// password take the same time to answer.
const DUMMY_HASH = "$2b$10$ZfvHqJmmGCbdtTzdT8FlwOexacDzxVJZ.ZrEKbYVOlkOKVjYjKgWO";

const text = (value: unknown) => (typeof value === "string" ? value : "");

export function readCredentials(body: { email?: unknown; password?: unknown } | null) {
  return { email: text(body?.email).trim().toLowerCase(), password: text(body?.password) };
}

/** Call after connectDB(). */
export async function isAdmin({ email, password }: { email: string; password: string }): Promise<boolean> {
  const admin = await LegacyUser.findOne({ email, role: "admin" }).lean();
  const valid = await bcrypt.compare(password, admin?.password || DUMMY_HASH);
  return Boolean(admin && valid);
}

export const BAD_CREDENTIALS = "Identifiants invalides, ou ce compte n'est pas administrateur.";
