/** Public-vote rules shared by the page and the API. */
import { VOTE_AMOUNTS, VOTE_UNIT } from "./contest";

export type VoteOperator = "airtel" | "moov";
export type VoteStatus = "pending" | "paid" | "failed" | "refunded";

/** Everything the public sees of a project: never a member's contact details. */
export type VoteProject = {
  id: string;
  titre: string;
  descriptif: string;
  langages: string;
  groupName: string;
  schools: string[];
  votes: number;
};

export const isVoteAmount = (value: unknown): value is number => typeof value === "number" && VOTE_AMOUNTS.includes(value);
export const votesFor = (amount: number) => amount / VOTE_UNIT;
export const isVoteOperator = (value: unknown): value is VoteOperator => value === "airtel" || value === "moov";

/** A Gabonese mobile-money number as "+241XXXXXXXX", or null. Same reading as OmniManager's: the leading 0 is optional. */
export function normalizePayer(value: unknown): string | null {
  if (typeof value !== "string" || /[^\d\s+().-]/.test(value)) return null;
  const digits = value
    .replace(/\D/g, "")
    .replace(/^00/, "")
    .replace(/^241(?=\d{8,9}$)/, "");
  const subscriber = digits.replace(/^0/, "");
  return /^[1-9]\d{7}$/.test(subscriber) ? `+241${subscriber}` : null;
}

export const formatAmount = (amount: number) => `${amount.toLocaleString("fr-FR")} FCFA`;
export const formatVotes = (votes: number) => `${votes.toLocaleString("fr-FR")} vote${votes > 1 ? "s" : ""}`;
