"use client";

/** The first screen: a few slides in scroll-snap (they swipe), then the consent. */
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CONSENT_TEXT } from "@/app/lib/survey";

/** Line drawings: the stroke follows the theme, the accent is the blue of the buttons. */
const SLIDES: { title: string; text: string; art: ReactNode }[] = [
  {
    title: "Le numérique au Gabon",
    text: "Développeurs, étudiants, enseignants, personnels administratifs : donnez votre avis.",
    art: (
      <>
        <rect x="52" y="30" width="136" height="84" />
        <path d="M34 126h172" />
        <path d="M94 58l-18 14 18 14M146 58l18 14-18 14" className="a" />
        <path d="M128 52l-16 40" />
      </>
    ),
  },
  {
    title: "Environ 10 minutes",
    text: "Une question par écran. La plupart peuvent être passées, et vous pouvez reprendre plus tard sur ce téléphone.",
    art: (
      <>
        <circle cx="120" cy="72" r="54" />
        <path d="M120 40v32l24 16" className="a" />
      </>
    ),
  },
  {
    title: "Vos propositions comptent",
    text: "Elles servent à améliorer le numérique dans les établissements et le MBAYA CODE CONTEST.",
    art: (
      <>
        <path d="M30 28h180v76h-92l-30 24v-24H30z" />
        <path d="M84 66l24 22 46-44" className="a" />
      </>
    ),
  },
];

export default function Intro({ onStart }: { onStart: () => void }) {
  const row = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const last = SLIDES.length;

  const go = (i: number) => {
    const r = row.current;
    if (!r) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    r.scrollTo({ left: Math.max(0, Math.min(last, i)) * r.clientWidth, behavior: still ? "instant" : "smooth" });
  };

  // what is off screen cannot be reached with Tab
  useEffect(() => {
    row.current?.querySelectorAll<HTMLElement>(".slide").forEach((slide, i) => {
      slide.inert = i !== at;
    });
  }, [at]);

  return (
    <section className="onb" aria-roledescription="carousel" aria-label="Présentation de l'enquête">
      <div ref={row} className="slides" onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {SLIDES.map((slide, i) => (
          <div key={slide.title} className="slide" role="group" aria-roledescription="slide" aria-label={`${i + 1} sur ${last + 1}`}>
            <svg className="art" viewBox="0 0 240 144" aria-hidden="true">
              {slide.art}
            </svg>
            <p className="num">{i + 1}</p>
            <h2>{slide.title}</h2>
            <p>{slide.text}</p>
          </div>
        ))}
        <div className="slide" role="group" aria-roledescription="slide" aria-label={`${last + 1} sur ${last + 1}`}>
          <div className="logos">
            <span className="plate">
              <Image src="/survey/mc.png" width={600} height={350} alt="MBAYA CODE" sizes="140px" />
            </span>
            <span className="plate">
              <Image src="/survey/contest.png" width={600} height={469} alt="MBAYA CODE CONTEST 2026" sizes="140px" />
            </span>
            <span className="plate">
              <Image src="/survey/ustm.png" width={533} height={535} alt="USTM, 40 ans" sizes="140px" />
            </span>
          </div>
          <h1>Le numérique au Gabon et MBAYA CODE CONTEST</h1>
          <div className="card consent">
            <p>Vos réponses sont confidentielles et servent uniquement à des fins d&apos;analyse.</p>
            <label className="check">
              <input type="checkbox" checked={consent} onChange={(e) => { setConsent(e.target.checked); setError(null); }} />
              <span>{CONSENT_TEXT}</span>
            </label>
            <button type="button" className="btn" onClick={() => (consent ? onStart() : setError("Cochez la case pour participer."))}>
              Commencer
            </button>
            {error && (
              <p className="err" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>
      <div className="onbBar">
        {at === last ? (
          <button type="button" className="btnGhost" onClick={() => go(0)}>Revoir</button>
        ) : (
          <button type="button" className="btnGhost" onClick={() => go(last)}>Passer</button>
        )}
        <div className="dots">
          {Array.from({ length: last + 1 }, (_, i) => (
            <button key={i} type="button" aria-label={`Étape ${i + 1} sur ${last + 1}`} aria-current={i === at ? "step" : undefined} onClick={() => go(i)}>
              <i />
            </button>
          ))}
        </div>
        {at === last ? <span /> : <button type="button" className="btn" onClick={() => go(at + 1)}>Suivant</button>}
      </div>
    </section>
  );
}
