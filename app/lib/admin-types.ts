export type AdminMember = {
  nom: string;
  prenom: string;
  sexe: string;
  telephone: string;
  email: string;
  etablissement: string;
  niveau: string;
  specialite: string;
  /** "oui", "non", or "" when the question was not asked yet. */
  premiereInscription: string;
  /** Proven with a code at registration (not tracked before 2026). */
  emailVerified?: boolean;
  phoneVerified?: boolean;
};

export type AdminRegistration = {
  id: string;
  edition: number;
  registrationType: "solo" | "groupe";
  groupName: string;
  email: string;
  createdAt: string;
  /** Current edition only. */
  vote?: { published: boolean; votes: number; amount: number };
  project: { titre: string; descriptif: string; langages: string; autres: string };
  members: AdminMember[];
};

export type SurveyEntry = {
  id: string;
  createdAt: string;
  profile: string;
  answers: Record<string, string | string[]>;
  /** The text typed beside "Autre", by question. */
  others: Record<string, string>;
};
