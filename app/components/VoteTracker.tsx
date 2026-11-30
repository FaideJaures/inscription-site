"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/app/lib/contest";
import { formatAmount, formatVotes, type VoteStatus } from "@/app/lib/vote";

type State = { status: VoteStatus; amount: number; votes: number; titre: string; paymentUrl: string | null };

const POLL_MS = 4000;
const TEXT: Record<VoteStatus, { line: string; title: string }> = {
  pending: { line: "… en attente du paiement", title: "Plus qu'à payer." },
  paid: { line: "✓ vote enregistré", title: "Merci, votre vote est compté." },
  failed: { line: "✗ vote non payé", title: "Ce vote n'a pas été payé." },
  refunded: { line: "↩ vote remboursé", title: "Ce vote a été remboursé." },
};

/** The payment happens in another tab; this one waits for it. */
export default function VoteTracker({ token }: { token: string }) {
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    let timer = 0;
    const poll = async () => {
      let again = true;
      try {
        const response = await fetch(`/api/vote/${encodeURIComponent(token)}`, { cache: "no-store" });
        const body = await response.json().catch(() => ({}));
        if (!alive) return;
        if (response.status === 404) {
          setError("Ce vote est introuvable.");
          again = false;
        } else if (response.ok) {
          setState(body as State);
          again = body.status === "pending";
        }
      } catch {
        // A dropped connection: keep asking.
      }
      if (alive && again) timer = window.setTimeout(poll, POLL_MS);
    };
    poll();
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [token]);

  const text = state && TEXT[state.status];
  return (
    <div className="receipt">
      <div className="terminal-bar">
        <span className="terminal-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="terminal-title">mbaya vote</span>
      </div>
      <div className="receipt-body" aria-live="polite">
        {!state && <p>{error ?? "Chargement…"}</p>}
        {state && text && (
          <>
            <p className="receipt-ok" data-status={state.status}>
              {text.line}
            </p>
            <h1>{text.title}</h1>
            <dl className="receipt-lines">
              <div>
                <dt>projet</dt>
                <dd>{state.titre}</dd>
              </div>
              <div>
                <dt>montant</dt>
                <dd>
                  {formatAmount(state.amount)} · {formatVotes(state.votes)}
                </dd>
              </div>
            </dl>
            {state.status === "pending" && (
              <p>Le paiement s&apos;ouvre dans un nouvel onglet. Revenez ici ensuite : cette page se met à jour toute seule.</p>
            )}
          </>
        )}
        <div className="button-row">
          {state?.paymentUrl && (
            <a className="button button-primary" href={state.paymentUrl} target="_blank" rel="noopener noreferrer">
              Payer {formatAmount(state.amount)}
            </a>
          )}
          <Link className="button button-outline" href="/vote">
            Retour au vote
          </Link>
        </div>
        <p className="receipt-foot">
          Un problème de paiement ? Appelez le <a href={CONTACT_PHONE_HREF}>{CONTACT_PHONE}</a>.
        </p>
      </div>
    </div>
  );
}
