"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { VOTE_AMOUNTS } from "@/app/lib/contest";
import { formatAmount, formatVotes, normalizePayer, votesFor, type VoteOperator, type VoteProject } from "@/app/lib/vote";

const REFRESH_MS = 20_000;
const OPERATORS: [VoteOperator, string][] = [
  ["airtel", "Airtel Money"],
  ["moov", "Moov Money"],
];

/** The ranked projects; picking one opens its payment form in place. */
export default function VoteBoard() {
  const [projects, setProjects] = useState<VoteProject[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const response = await fetch("/api/vote");
        if (!response.ok) throw new Error(String(response.status));
        const body = (await response.json()) as { projects: VoteProject[] };
        if (!alive) return;
        setProjects(body.projects);
        setFailed(false);
      } catch {
        if (alive) setFailed(true);
      }
    };
    load();
    const timer = window.setInterval(() => !document.hidden && load(), REFRESH_MS);
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  if (!projects) return <p className="vote-note">{failed ? "Le vote est momentanément indisponible." : "Chargement des projets…"}</p>;
  if (projects.length === 0) return <p className="vote-note">Les projets seront annoncés prochainement.</p>;

  return (
    <ol className="vote-list">
      {projects.map((project, index) => (
        <li key={project.id} className="vote-card">
          <p className="vote-rank">{String(index + 1).padStart(2, "0")}</p>
          <div className="vote-body">
            <h2>{project.titre}</h2>
            <p className="vote-team">
              {project.groupName}
              {project.schools.length > 0 && ` · ${project.schools.join(", ")}`}
            </p>
            <p className="vote-text">{project.descriptif}</p>
            <p className="vote-tech">{project.langages}</p>
          </div>
          <div className="vote-side">
            <p className="vote-count">{formatVotes(project.votes)}</p>
            <button
              type="button"
              className="button button-primary"
              aria-expanded={openId === project.id}
              aria-label={`Voter pour ${project.titre}`}
              onClick={() => setOpenId((current) => (current === project.id ? null : project.id))}
            >
              Voter
            </button>
          </div>
          {openId === project.id && <VoteForm project={project} />}
        </li>
      ))}
    </ol>
  );
}

function VoteForm({ project }: { project: VoteProject }) {
  const router = useRouter();
  const [amount, setAmount] = useState(VOTE_AMOUNTS[0]);
  const [operator, setOperator] = useState<VoteOperator>("airtel");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (!normalizePayer(phone)) {
      setError("Ce numéro n'est pas un numéro mobile money gabonais valide.");
      return;
    }
    setError(null);
    setSending(true);
    try {
      const response = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId: project.id, amount, operator, phone }),
      });
      const body = (await response.json().catch(() => ({}))) as { token?: string; message?: string };
      if (!response.ok || !body.token) {
        setError(body.message ?? "Le paiement n'a pas pu être préparé. Réessayez dans un instant.");
        setSending(false);
        return;
      }
      router.push(`/vote/${body.token}`);
    } catch {
      setError("Connexion impossible. Réessayez.");
      setSending(false);
    }
  }

  return (
    <form className="vote-form" onSubmit={submit} noValidate>
      <Choice
        label="Montant"
        name={`amount-${project.id}`}
        options={VOTE_AMOUNTS.map((value) => [String(value), `${formatAmount(value)} · ${formatVotes(votesFor(value))}`])}
        value={String(amount)}
        onChange={(value) => setAmount(Number(value))}
      />
      <Choice
        label="Opérateur"
        name={`operator-${project.id}`}
        options={OPERATORS}
        value={operator}
        onChange={(value) => setOperator(value as VoteOperator)}
      />
      <div className="field">
        <label htmlFor={`phone-${project.id}`}>Numéro qui paie</label>
        <input
          id={`phone-${project.id}`}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="0X XX XX XX X"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
      </div>
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button-primary button-wide" disabled={sending}>
        {sending ? "Préparation du paiement…" : `Continuer : ${formatAmount(amount)}`}
      </button>
    </form>
  );
}

function Choice({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string;
  name: string;
  options: string[][];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="field">
      <span className="field-label" id={`${name}-label`}>
        {label}
      </span>
      <div className="pills" role="radiogroup" aria-labelledby={`${name}-label`}>
        {options.map(([option, text]) => (
          <label key={option} className="pill" data-checked={value === option || undefined}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
            {text}
          </label>
        ))}
      </div>
    </div>
  );
}
