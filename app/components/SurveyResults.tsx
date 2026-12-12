"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PROFILES, PROFILE_ID, PROVINCES, SECTIONS, type Question } from "@/app/lib/survey";
import type { SurveyEntry } from "@/app/lib/admin-types";

const QUESTIONS = SECTIONS.flatMap((s) => s.questions);
const TEXTS_SHOWN = 30;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });

const picked = (entry: SurveyEntry, id: string): string[] => {
  const value = entry.answers[id];
  return Array.isArray(value) ? value : value ? [value] : [];
};

const shown = (entry: SurveyEntry, id: string) => {
  const detail = entry.others[id];
  return picked(entry, id).join(", ") + (detail ? ` (Autre : ${detail})` : "");
};

/** Anyone can write an answer: a cell starting like a formula must not run in the spreadsheet. */
const csvCell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

function toCsv(entries: SurveyEntry[]) {
  const header = ["Date", ...QUESTIONS.map((q) => `${q.id}. ${q.label}`)];
  const lines = entries.map((e) => [e.createdAt, ...QUESTIONS.map((q) => shown(e, q.id))].map(csvCell).join(";"));
  // BOM so Excel opens the accents correctly.
  return "﻿" + [header.map(csvCell).join(";"), ...lines].join("\r\n");
}

/** The counts of one question, over the people who answered it. */
function QuestionResult({ question, entries }: { question: Question; entries: SurveyEntry[] }) {
  const [all, setAll] = useState(false);
  const answered = entries.filter((e) => picked(e, question.id).length > 0);

  let body;
  if (question.options) {
    const others = answered.map((e) => e.others[question.id]).filter(Boolean);
    body = (
      <>
        <ul className="survey-bars">
          {question.options.map((option) => {
            const count = answered.filter((e) => picked(e, question.id).includes(option)).length;
            const share = answered.length ? Math.round((100 * count) / answered.length) : 0;
            return (
              <li key={option}>
                <span className="survey-option">{option}</span>
                <span className="survey-count">
                  {count} · {share} %
                </span>
                <span className="survey-bar" aria-hidden="true">
                  <span style={{ width: `${share}%` }} />
                </span>
              </li>
            );
          })}
        </ul>
        {others.length > 0 && <p className="survey-others">Autre : {others.join(" · ")}</p>}
      </>
    );
  } else if (question.type === "email" || question.type === "tel" || question.id === "A1") {
    return null; // personal details: in the individual answers only
  } else {
    body = (
      <>
        <ul className="survey-texts">
          {(all ? answered : answered.slice(0, TEXTS_SHOWN)).map((e) => (
            <li key={e.id}>{shown(e, question.id)}</li>
          ))}
        </ul>
        {answered.length > TEXTS_SHOWN && (
          <button type="button" className="button button-outline button-small" onClick={() => setAll(!all)}>
            {all ? "Réduire" : `Tout afficher (${answered.length})`}
          </button>
        )}
      </>
    );
  }

  return (
    <section className="detail-card">
      <h3>
        {question.id} · {question.label}
      </h3>
      <p className="survey-n">
        {answered.length} réponse{answered.length > 1 ? "s" : ""}
        {question.type === "multi" ? " · plusieurs choix possibles" : ""}
      </p>
      {body}
    </section>
  );
}

export default function SurveyResults({ email, password }: { email: string; password: string }) {
  const [entries, setEntries] = useState<SurveyEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState("");
  const [province, setProvince] = useState("");
  const [section, setSection] = useState("A");
  const [open, setOpen] = useState<string | null>(null);

  const fetchResults = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) return { error: String(payload.message ?? "Chargement impossible.") };
      return { entries: payload.responses as SurveyEntry[] };
    } catch {
      return { error: "Serveur injoignable. Vérifiez votre connexion." };
    }
  }, [email, password]);

  const show = useCallback((result: Awaited<ReturnType<typeof fetchResults>>) => {
    if (result.entries) setEntries(result.entries);
    setError(result.error ?? null);
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchResults().then(show);
  }, [fetchResults, show]);

  const filtered = useMemo(
    () => (entries ?? []).filter((e) => (!profile || e.profile === profile) && (!province || picked(e, "A6").includes(province))),
    [entries, profile, province],
  );

  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(filtered)], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "mbaya-enquete-numerique.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!entries) {
    return error ? (
      <p className="send-error" role="alert">
        {error}
      </p>
    ) : (
      <p className="admin-empty">Chargement des résultats…</p>
    );
  }

  const current = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0];

  return (
    <>
      {error && (
        <p className="send-error" role="alert">
          {error}
        </p>
      )}

      <ul className="admin-stats">
        <li>
          <strong>{entries.length}</strong> réponse{entries.length > 1 ? "s" : ""}
        </li>
        {PROFILES.map((p) => (
          <li key={p}>
            <strong>{entries.filter((e) => e.profile === p).length}</strong> <span>{p}</span>
          </li>
        ))}
        <li>
          <strong>{filtered.length}</strong> affichée{filtered.length > 1 ? "s" : ""}
        </li>
      </ul>

      <div className="survey-filters">
        <div className="field">
          <label htmlFor="survey-profile">Profil</label>
          <select id="survey-profile" value={profile} onChange={(e) => setProfile(e.target.value)}>
            <option value="">Tous les profils</option>
            {PROFILES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="survey-province">Province</label>
          <select id="survey-province" value={province} onChange={(e) => setProvince(e.target.value)}>
            <option value="">Toutes les provinces</option>
            {PROVINCES.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div className="button-row">
          <button
            type="button"
            className="button button-outline button-small"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              void fetchResults().then(show);
            }}
          >
            {loading ? "Actualisation…" : "Actualiser"}
          </button>
          <button type="button" className="button button-outline button-small" onClick={exportCsv} disabled={filtered.length === 0}>
            Exporter CSV
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="admin-empty">{entries.length === 0 ? "Aucune réponse pour le moment." : "Aucune réponse pour ce filtre."}</p>
      ) : (
        <>
          <div className="tabs" role="tablist" aria-label="Section du questionnaire">
            {SECTIONS.map((s) => (
              <button key={s.id} type="button" role="tab" className="tab" title={s.title} aria-selected={section === s.id} onClick={() => setSection(s.id)}>
                {s.id}
              </button>
            ))}
            <button type="button" role="tab" className="tab" aria-selected={section === "people"} onClick={() => setSection("people")}>
              Réponses individuelles
            </button>
          </div>

          {section !== "people" ? (
            <>
              <h2 className="survey-section">
                Section {current.id} : {current.title}
              </h2>
              <div className="survey-grid">
                {current.questions.map((q) => (
                  <QuestionResult key={q.id} question={q} entries={current.profile ? filtered.filter((e) => e.answers[PROFILE_ID] === current.profile) : filtered} />
                ))}
              </div>
            </>
          ) : (
            <ul className="survey-people">
              {filtered.map((e) => (
                <li key={e.id}>
                  <button type="button" aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)}>
                    <span aria-hidden="true">{open === e.id ? "−" : "+"}</span>
                    <strong>{shown(e, "A1") || shown(e, "A2")}</strong>
                    <span>{e.profile}</span>
                    <span>{formatDate(e.createdAt)}</span>
                  </button>
                  {open === e.id && (
                    <div className="detail-card">
                      <dl>
                        {QUESTIONS.filter((q) => picked(e, q.id).length > 0).map((q) => (
                          <div key={q.id} className="survey-answer">
                            <dt>
                              {q.id} · {q.label}
                            </dt>
                            <dd className="pre">{shown(e, q.id)}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
