/**
 * The questionnaire « Le numérique au Gabon et MBAYA CODE CONTEST », defined once:
 * the form, the server check and the admin results all read this file.
 * Stored answers are the option labels themselves; changing a label splits its count.
 */

export type QuestionType = "text" | "long" | "email" | "tel" | "single" | "multi";

export type Question = {
  id: string;
  label: string;
  type: QuestionType;
  options?: string[];
  /** A choice that cannot be combined with the others ("Aucun"). */
  exclusive?: string;
  required?: boolean;
  /** Said under the question. */
  hint?: string;
};

export type Section = {
  id: string;
  title: string;
  /** Only shown to this profile; everyone otherwise. */
  profile?: string;
  questions: Question[];
};

export type Answers = Record<string, string | string[]>;

export const PROFILE_ID = "A9";
export const EMAIL_ID = "A2";
export const OTHER = "Autre";
export const PROFILES = ["Développeur", "Étudiant", "Enseignant", "Personnel administratif"];
export const PROVINCES = [
  "Estuaire", "Haut-Ogooué", "Moyen-Ogooué", "Ngounié", "Nyanga",
  "Ogooué-Ivindo", "Ogooué-Lolo", "Ogooué-Maritime", "Woleu-Ntem",
];
export const CONSENT_TEXT =
  "J'accepte que mes réponses soient utilisées de manière anonyme à des fins d'analyse et d'amélioration des services.";
export const MAX_LENGTH: Record<"text" | "long" | "email" | "tel" | "other", number> = {
  text: 200,
  long: 1500,
  email: 120,
  tel: 30,
  other: 120,
};

const YES_NO = ["Oui", "Non"];
const LEVELS = ["Très avancé", "Avancé", "Moyen", "En retard", "Très en retard"];

const text = (id: string, label: string, extra: Partial<Question> = {}): Question => ({ id, label, type: "text", ...extra });
const long = (id: string, label: string): Question => ({ id, label, type: "long" });
const one = (id: string, label: string, options: string[], extra: Partial<Question> = {}): Question => ({ id, label, type: "single", options, ...extra });
const many = (id: string, label: string, options: string[], extra: Partial<Question> = {}): Question => ({ id, label, type: "multi", options, ...extra });

export const SECTIONS: Section[] = [
  {
    id: "A",
    title: "Informations générales",
    questions: [
      text("A1", "Nom et prénom", { hint: "Facultatif" }),
      { id: EMAIL_ID, label: "Adresse e-mail", type: "email", required: true },
      { id: "A3", label: "Numéro de téléphone / WhatsApp", type: "tel", hint: "Facultatif" },
      one("A4", "Sexe", ["Homme", "Femme", "Je préfère ne pas répondre"]),
      one("A5", "Tranche d'âge", ["Moins de 18 ans", "18–24 ans", "25–34 ans", "35–44 ans", "45 ans et plus"]),
      one("A6", "Province", PROVINCES),
      text("A7", "Ville"),
      one("A8", "Vous vivez en", ["Grande ville", "Ville secondaire", "Zone rurale"]),
      one(PROFILE_ID, "Votre profil principal", PROFILES, { required: true }),
      one("A10", "Établissement ou structure", [
        "Université Omar Bongo (UOB)", "Faculté des sciences USTM", "INSAB-USTM", "IAI", "INPTIC", "EM Gabon",
        "IST", "CUK", "Professionnel du numérique", "Entreprise", "Aucun", OTHER,
      ]),
    ],
  },
  {
    id: "B",
    title: "Le numérique au Gabon",
    questions: [
      one("B1", "Comment trouvez-vous le développement du numérique au Gabon ?", LEVELS),
      long("B2", "Pourquoi ?"),
      one("B3", "Et dans votre province ?", LEVELS),
      one("B4", "Et dans votre université ou établissement ?", LEVELS),
      one("B5", "Par rapport aux autres pays africains, le Gabon est", ["En avance", "Au même niveau", "En retard", "Je ne sais pas"]),
      text("B6", "Quel pays africain est pour vous un modèle dans le numérique ?"),
      many("B7", "Votre opérateur Internet principal", ["Airtel", "Moov Africa", "Wi-Fi de l'établissement", "Box / fibre à domicile", OTHER]),
      one("B8", "Qualité de votre connexion Internet au quotidien", ["Très bonne", "Bonne", "Moyenne", "Mauvaise", "Pas d'accès"]),
      one("B9", "Combien dépensez-vous par mois pour Internet (forfaits, recharges) ?", [
        "Moins de 5 000 FCFA", "5 000 – 10 000 FCFA", "10 001 – 25 000 FCFA", "Plus de 25 000 FCFA",
      ]),
      one("B10", "Votre établissement offre-t-il un Wi-Fi utilisable ?", [
        "Oui, qui fonctionne bien", "Oui, mais lent ou instable", "Non", "Je ne sais pas",
      ]),
    ],
  },
  {
    id: "C",
    title: "Difficultés rencontrées",
    questions: [
      many("C1", "Quelles difficultés rencontrez-vous dans votre établissement pour améliorer vos compétences en développement (programmation) ?", [
        "Pas assez d'ordinateurs", "Pas de salle informatique ou salle fermée", "Connexion Internet faible ou absente",
        "Coupures d'électricité (délestages)", "Cours trop théoriques, peu de pratique", "Manque d'enseignants spécialisés",
        "Programmes de cours dépassés", "Pas de club de programmation", "Pas de hackathons ni de concours",
        "Difficulté à trouver des stages", "Coût des formations et certifications", "Ressources surtout en anglais", OTHER,
      ]),
      many("C2", "Et pour améliorer vos compétences dans le numérique en général (bureautique, Internet, outils en ligne) ?", [
        "Pas d'ordinateur personnel", "Coût des données mobiles", "Manque de formation de base",
        "Pas d'accompagnement des enseignants", "Démarches administratives encore sur papier",
        "Peu de plateformes en ligne dans l'établissement", "Manque de temps", "Manque d'information sur les opportunités", OTHER,
      ]),
      long("C3", "Quelle est pour vous LA difficulté la plus importante ?"),
      one("C4", "Avez-vous un ordinateur personnel ?", ["Oui", "Non", "Partagé avec la famille ou des amis", "J'utilise un cybercafé"]),
      one("C5", "Apprenez-vous à coder ou à utiliser le numérique sur smartphone ?", ["Oui, surtout", "Parfois", "Non"]),
    ],
  },
  {
    id: "D",
    title: "Vos propositions",
    questions: [
      many("D1", "Que faut-il mettre en place dans votre établissement pour booster le numérique et les compétences des étudiants ?", [
        "Salles informatiques équipées et ouvertes", "Wi-Fi gratuit sur le campus", "Groupes électrogènes / énergie solaire",
        "Clubs de programmation", "Hackathons et concours réguliers", "Formations pratiques courtes (bootcamps)",
        "Partenariats avec des entreprises du numérique", "Stages et alternance", "Incubateur pour les projets étudiants",
        "Formation des enseignants", "Plateforme de cours en ligne", "Bourses ou prêts pour acheter un ordinateur",
        "Mentorat par des développeurs professionnels", "Certifications reconnues (Cisco, Google, Microsoft…)", OTHER,
      ]),
      long("D2", "Si vous ne deviez choisir qu'une seule mesure, laquelle ?"),
      long("D3", "Autres idées ou propositions"),
      many("D4", "Qui doit agir en priorité ?", [
        "L'État / le ministère", "Les universités", "Les entreprises privées", "Les opérateurs télécom",
        "Les étudiants eux-mêmes", "Les partenaires internationaux",
      ]),
    ],
  },
  {
    id: "E",
    title: "Développeurs et professionnels du numérique",
    profile: "Développeur",
    questions: [
      one("E1", "Statut", ["Salarié", "Freelance", "Entrepreneur / startup", "Stagiaire", "En recherche d'emploi", OTHER]),
      one("E2", "Années d'expérience", ["Moins d'1 an", "1–3 ans", "4–6 ans", "Plus de 6 ans"]),
      many("E3", "Domaine principal", ["Web", "Mobile", "Data / IA", "DevOps / Cloud", "Cybersécurité", "Fintech / mobile money", OTHER]),
      many("E4", "Langages maîtrisés", ["JavaScript / TypeScript", "Python", "Java", "PHP", "C / C++", "C#", "Kotlin / Dart (Flutter)", OTHER]),
      many("E5", "Comment avez-vous appris ?", [
        "Université / école", "Seul (autodidacte)", "YouTube / tutoriels", "Bootcamp", "Communauté locale", "En entreprise",
      ]),
      one("E6", "Pour qui travaillez-vous surtout ?", ["Clients au Gabon", "Clients ailleurs en Afrique", "Clients hors d'Afrique", "Pas encore de clients"]),
      long("E7", "Principaux freins au métier de développeur au Gabon"),
      one("E8", "Seriez-vous prêt à encadrer des étudiants ou à être jury d'un concours ?", ["Oui", "Non", "Peut-être"]),
    ],
  },
  {
    id: "F",
    title: "Étudiants",
    profile: "Étudiant",
    questions: [
      one("F1", "Niveau d'études actuel", ["Licence 1", "Licence 2", "Licence 3", "Master 1", "Master 2", "BTS / DUT", "Doctorat", OTHER]),
      text("F2", "Filière ou spécialité"),
      one("F3", "Votre niveau en programmation", ["Aucun", "Débutant", "Intermédiaire", "Avancé"]),
      one("F4", "Combien d'heures de pratique sur machine avez-vous par semaine dans votre établissement ?", [
        "Aucune", "Moins de 2 h", "2–5 h", "Plus de 5 h",
      ]),
      many("F5", "Où apprenez-vous en dehors des cours ?", [
        "YouTube", "Plateformes en ligne (OpenClassrooms, Coursera…)", "Outils d'IA", "Groupes WhatsApp / Facebook", "Amis", "Nulle part",
      ], { exclusive: "Nulle part" }),
      one("F6", "Avez-vous déjà fait un stage dans le numérique ?", YES_NO),
      one("F7", "Après vos études, vous voulez", [
        "Travailler au Gabon", "Travailler ailleurs en Afrique", "Partir hors d'Afrique", "Créer mon entreprise", "Pas encore décidé",
      ]),
    ],
  },
  {
    id: "G",
    title: "Enseignants",
    profile: "Enseignant",
    questions: [
      one("G1", "Statut", ["Permanent", "Vacataire", "Enseignant-chercheur", OTHER]),
      text("G2", "Discipline(s) enseignée(s)"),
      one("G3", "Nombre moyen d'étudiants par classe", ["Moins de 30", "30–60", "61–100", "Plus de 100"]),
      one("G4", "Pouvez-vous faire des travaux pratiques sur machine ?", ["Oui, régulièrement", "Rarement", "Jamais, faute de matériel"]),
      many("G5", "Outils numériques utilisés", [
        "Vidéoprojecteur", "Plateforme en ligne (Moodle, Google Classroom…)", "Groupes WhatsApp", "Visioconférence", "Outils d'IA", "Aucun",
      ], { exclusive: "Aucun" }),
      one("G6", "Avez-vous été formé à la pédagogie numérique ?", ["Oui", "Non", "Je souhaiterais l'être"]),
      long("G7", "Ce dont vous avez le plus besoin pour mieux former les étudiants"),
    ],
  },
  {
    id: "H",
    title: "Personnels administratifs",
    profile: "Personnel administratif",
    questions: [
      one("H1", "Service", ["Scolarité", "Ressources humaines", "Finances", "Informatique", "Direction", OTHER]),
      one("H2", "Part de vos tâches encore réalisée sur papier", ["Moins de 25 %", "25–50 %", "51–75 %", "Plus de 75 %"]),
      many("H3", "Outils utilisés", ["Word / Excel", "Messagerie", "Logiciel de scolarité", "Logiciel de paie / comptabilité", "WhatsApp", OTHER]),
      long("H4", "Démarches à numériser en priorité (inscriptions, relevés de notes, paiements…)"),
      one("H5", "Les frais peuvent-ils être payés par mobile money (Airtel Money, Moov Money) ?", ["Oui", "Non", "En projet"]),
    ],
  },
  {
    id: "I",
    title: "MBAYA CODE CONTEST",
    questions: [
      one("I1", "Avez-vous déjà entendu parler du MBAYA CODE CONTEST ?", YES_NO),
      many("I2", "Comment en avez-vous entendu parler ?", [
        "Facebook", "WhatsApp (groupe ou statut)", "TikTok", "Instagram", "LinkedIn", "Site Internet du concours",
        "Affiche dans mon établissement", "Un enseignant", "Un ami ou camarade", "Radio / télévision", "Club ou association",
        "Ce questionnaire", OTHER,
      ]),
      one("I3", "Avez-vous déjà participé au concours ?", YES_NO),
      one("I4", "Souhaitez-vous participer à la prochaine édition ?", ["Oui", "Non", "Peut-être"]),
      many("I5", "Ce qui vous motive", [
        "Les prix", "Tester mon niveau", "Apprendre", "Me faire connaître des recruteurs",
        "Rencontrer d'autres développeurs", "Représenter mon établissement ou ma province",
      ]),
      many("I6", "Ce qui pourrait vous empêcher de participer", [
        "Niveau insuffisant", "Pas d'ordinateur", "Connexion Internet", "Coupures d'électricité", "Frais de transport",
        "Manque de temps", "Manque d'information", OTHER,
      ]),
      one("I7", "Format préféré", ["En ligne", "En présentiel", "Mixte (qualifications en ligne, finale en présentiel)"]),
      one("I8", "Vous préférez concourir", ["Seul", "En équipe de 2–3", "En équipe de 4–5"]),
      many("I9", "Où souhaiteriez-vous une étape du concours ?", [
        "Libreville", "Port-Gentil", "Franceville", "Oyem", "Lambaréné", "Mouila", "Makokou", "Koulamoutou", "Tchibanga",
      ]),
      many("I10", "Thèmes qui vous intéressent", [
        "Algorithmique", "Développement web", "Applications mobiles", "IA / data", "Cybersécurité",
        "Solutions pour l'agriculture", "Santé", "Éducation", "Environnement / forêt", OTHER,
      ]),
      many("I11", "Récompenses les plus utiles", [
        "Argent", "Ordinateur", "Forfaits Internet", "Stage ou emploi", "Bourse de formation / certification",
        "Accompagnement pour créer une startup",
      ]),
      many("I12", "Par quel canal voulez-vous être informé des prochaines éditions ?", ["WhatsApp", "E-mail", "SMS", "Facebook", "TikTok"]),
      long("I13", "Suggestions pour améliorer le concours"),
    ],
  },
  {
    id: "J",
    title: "Questions finales",
    questions: [
      one("J1", "Accepteriez-vous d'être recontacté pour un entretien ?", YES_NO),
      one("J2", "Accepteriez-vous d'être contacté pour une opportunité (stage, emploi, formation, projet) ?", YES_NO),
      long("J3", "Commentaires libres"),
    ],
  },
];

/** The sections a profile answers: the common ones and its own. */
export const sectionsFor = (profile: string) => SECTIONS.filter((s) => !s.profile || s.profile === profile);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** What is wrong with one answer, or null. Used by the form and by the server. */
export function answerError(q: Question, value: string | string[] | undefined): string | null {
  const empty = Array.isArray(value) ? value.length === 0 : !value?.trim();
  if (empty) return q.required ? (q.type === "single" ? "Choisissez une réponse." : "Cette réponse est obligatoire.") : null;
  if (q.type === "email" && !EMAIL.test(String(value).trim())) return "Cette adresse e-mail n'est pas valide.";
  return null;
}

/**
 * Keeps only what the questionnaire knows: questions of the person's profile,
 * listed options, bounded text. Returns the first problem found instead, if any.
 */
export function cleanSubmission(rawAnswers: unknown, rawOthers: unknown) {
  const input = (rawAnswers && typeof rawAnswers === "object" ? rawAnswers : {}) as Record<string, unknown>;
  const otherInput = (rawOthers && typeof rawOthers === "object" ? rawOthers : {}) as Record<string, unknown>;
  const profile = typeof input[PROFILE_ID] === "string" ? (input[PROFILE_ID] as string) : "";
  const answers: Answers = {};
  const others: Record<string, string> = {};

  for (const q of sectionsFor(profile).flatMap((s) => s.questions)) {
    const raw = input[q.id];
    let value: string | string[] = "";
    if (q.type === "multi") {
      const picked = (q.options ?? []).filter((o) => Array.isArray(raw) && raw.includes(o));
      value = q.exclusive && picked.includes(q.exclusive) ? [q.exclusive] : picked;
    } else if (q.type === "single") {
      value = typeof raw === "string" && q.options?.includes(raw) ? raw : "";
    } else if (typeof raw === "string") {
      value = raw.trim().slice(0, MAX_LENGTH[q.type]);
      if (q.type === "email") value = value.toLowerCase();
    }

    const error = answerError(q, value);
    if (error) return { error: `${q.label} : ${error}`, question: q.id };
    if (!value.length) continue;
    answers[q.id] = value;

    if (q.options?.includes(OTHER) && (Array.isArray(value) ? value.includes(OTHER) : value === OTHER)) {
      const detail = typeof otherInput[q.id] === "string" ? (otherInput[q.id] as string).trim().slice(0, MAX_LENGTH.other) : "";
      if (detail) others[q.id] = detail;
    }
  }
  return { profile, answers, others };
}
