"use client";

/**
 * The survey: introduction slides ending on the consent, then one question per
 * screen. Answers stay on the phone until the end, so a person can stop and
 * resume; they are sent once, with the last question.
 */
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  EMAIL_ID, MAX_LENGTH, OTHER, PROFILE_ID,
  answerError, sectionsFor, type Answers, type Question,
} from "@/app/lib/survey";
import Intro from "./Intro";

const KEY = "mbaya-survey";

type State = {
  started: boolean;
  done: boolean;
  /** id of the question on screen */
  at: string;
  answers: Answers;
  others: Record<string, string>;
};
const blank = (): State => ({ started: false, done: false, at: "A1", answers: {}, others: {} });

export default function Survey() {
  const [state, setState] = useState<State>(blank);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [website, setWebsite] = useState("");
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after mount
      if (saved) setState({ ...blank(), ...JSON.parse(saved) });
    } catch {
      // storage blocked or unreadable: start afresh
    }
    setReady(true);
  }, []);

  const save = (next: State) => {
    setState(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // storage blocked: the answers last as long as the page
    }
  };

  const profile = String(state.answers[PROFILE_ID] ?? "");
  const sections = sectionsFor(profile);
  const steps = sections.flatMap((section) => section.questions.map((question) => ({ section, question })));
  const index = Math.max(0, steps.findIndex((s) => s.question.id === state.at));
  const { section, question } = steps[index];
  const value = state.answers[question.id];
  const last = index === steps.length - 1;

  const move = (to: number, from: State = state) => {
    setError(null);
    save({ ...from, at: steps[to].question.id });
    top.current?.scrollIntoView({ block: "start" });
  };
  const goTo = (id: string, message: string) => {
    const to = steps.findIndex((s) => s.question.id === id);
    if (to >= 0) move(to);
    setError(message);
  };

  const send = async (answers: Answers) => {
    // A required answer can be missing on a phone that kept an older draft.
    const missing = steps.find((s) => answerError(s.question, answers[s.question.id]));
    if (missing) return goTo(missing.question.id, answerError(missing.question, answers[missing.question.id])!);

    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers, others: state.others, consent: true, website }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = payload.message ?? "L'envoi a échoué. Réessayez.";
        if (payload.question) goTo(payload.question, message);
        else setError(message);
        return;
      }
      save({ ...blank(), done: true });
      window.scrollTo(0, 0);
    } catch {
      setError("Pas de réseau : vos réponses sont gardées sur ce téléphone. Réessayez quand le réseau revient.");
    } finally {
      setBusy(false);
    }
  };

  const advance = (skip: boolean) => {
    let answers = state.answers;
    if (skip) {
      answers = { ...answers };
      delete answers[question.id];
    } else {
      const problem = answerError(question, answers[question.id]);
      if (problem) return setError(problem);
    }
    if (last) {
      save({ ...state, answers });
      void send(answers);
    } else move(index + 1, { ...state, answers });
  };

  const setValue = (next: string | string[]) => {
    setError(null);
    save({ ...state, answers: { ...state.answers, [question.id]: next } });
  };

  if (!ready) {
    return (
      <main className="main">
        <p className="loader">Chargement…</p>
      </main>
    );
  }

  if (state.done) {
    return (
      <main className="main">
        <h1 className="h2">Merci !</h1>
        <div className="card center">
          <Image className="thanks" src="/survey/contest.png" width={600} height={469} alt="" sizes="200px" />
          <p className="big">Vos réponses sont enregistrées.</p>
          <p>Elles aideront à améliorer le numérique dans les établissements et le MBAYA CODE CONTEST.</p>
          <button type="button" className="btnGhost" onClick={() => save(blank())}>
            Une autre personne répond sur ce téléphone
          </button>
        </div>
      </main>
    );
  }

  if (!state.started) {
    return (
      <main className="main bare">
        <Intro
          onStart={() => {
            save({ ...state, started: true });
            window.scrollTo(0, 0);
          }}
        />
      </main>
    );
  }

  const percent = Math.round((100 * index) / steps.length) + 2;
  const filled = Array.isArray(value) ? value.length > 0 : Boolean(value?.trim());
  const sectionQuestions = section.questions;

  return (
    <main className="main">
      <div ref={top} />
      <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Avancement">
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="prog">
        <span className="micro">
          Section {section.id} · {section.title}
        </span>
        <span className="num" aria-hidden="true">
          {percent} %
        </span>
      </p>
      <p className="step">
        Question {sectionQuestions.indexOf(question) + 1} sur {sectionQuestions.length}
      </p>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          advance(false);
        }}
      >
        <div className="hp" aria-hidden="true">
          <label>
            Site web <input tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        <div className="q">
          <Field
            key={question.id}
            question={question}
            value={value}
            onChange={setValue}
            other={state.others[question.id] ?? ""}
            onOther={(text) => save({ ...state, others: { ...state.others, [question.id]: text } })}
          />
        </div>
        {error && (
          <p className="err" role="alert">
            {error}
          </p>
        )}
        {question.id === EMAIL_ID && <p className="guide">Une seule réponse par adresse. Elle reste confidentielle.</p>}
        <div className="actions">
          <button type="button" className="btnGhost" onClick={() => move(index - 1)} disabled={index === 0 || busy} aria-label="Retour">
            ←
          </button>
          {!question.required && (
            <button type="button" className="btnGhost" disabled={busy} onClick={() => advance(true)}>
              Passer
            </button>
          )}
          <button type="submit" className={filled ? "btn next" : "btn"} disabled={busy}>
            {busy ? "Envoi…" : last ? "Envoyer mes réponses" : "Suivant"}
          </button>
        </div>
      </form>
    </main>
  );
}

function Field({ question, value, onChange, other, onOther }: {
  question: Question;
  value: string | string[] | undefined;
  onChange: (value: string | string[]) => void;
  other: string;
  onOther: (text: string) => void;
}) {
  const { id, type, label, hint, options = [], exclusive, required } = question;
  const labelId = `${id}-label`;
  const picked = Array.isArray(value) ? value : value ? [value] : [];

  if (type === "single" || type === "multi") {
    const multi = type === "multi";
    const toggle = (option: string) => {
      if (!multi) return onChange(value === option ? "" : option);
      if (picked.includes(option)) return onChange(picked.filter((o) => o !== option));
      onChange(option === exclusive ? [option] : [...picked.filter((o) => o !== exclusive), option]);
    };
    return (
      <div className="field" role={multi ? "group" : "radiogroup"} aria-labelledby={labelId}>
        <div id={labelId} className="label">
          {label}
          {multi && <small className="hint">Plusieurs réponses possibles</small>}
        </div>
        <div className={multi || options.length > 4 ? "choiceCol" : "chips"}>
          {options.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              {...(multi
                ? { className: "chip", "aria-pressed": picked.includes(option) }
                : { role: "radio", className: options.length > 4 ? "choiceBig" : "chip", "aria-checked": picked.includes(option) })}
            >
              {option}
            </button>
          ))}
        </div>
        {picked.includes(OTHER) && (
          <input className="input otherInput" aria-label={`${label} : précisez`} placeholder="Précisez" maxLength={MAX_LENGTH.other}
            value={other} onChange={(e) => onOther(e.target.value)} />
        )}
      </div>
    );
  }

  const text = typeof value === "string" ? value : "";
  return (
    <div className="field">
      <label htmlFor={id} className="label">
        {label}
        {hint ? <small className="hint">{hint}</small> : null}
      </label>
      {type === "long" ? (
        <textarea id={id} className="input" rows={5} maxLength={MAX_LENGTH.long} value={text} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input
          id={id}
          className="input"
          type={type}
          required={required}
          maxLength={MAX_LENGTH[type]}
          autoComplete={type === "email" ? "email" : type === "tel" ? "tel" : "off"}
          value={text}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
