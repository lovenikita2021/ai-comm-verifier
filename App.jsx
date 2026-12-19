import { useCallback, useEffect, useRef, useState } from "react";
import {
  Shield, ShieldCheck, Settings, X, Check, Search, FileSearch, GraduationCap,
  TriangleAlert, OctagonAlert, CircleCheck, CircleX, CircleHelp, ArrowRight,
  Info, LoaderCircle, Keyboard,
} from "lucide-react";
import { LANGUAGES, translations, SCENARIO_ANSWERS } from "./translations";

const VIEWS = [
  { id: "verify", key: "1", Icon: ShieldCheck },
  { id: "check", key: "2", Icon: Search },
  { id: "analyze", key: "3", Icon: FileSearch },
  { id: "simulate", key: "4", Icon: GraduationCap },
];

const RISK = {
  low: { Icon: CircleCheck, badge: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/50", bar: "bg-emerald-400" },
  caution: { Icon: TriangleAlert, badge: "bg-amber-400/10 text-amber-300 ring-amber-400/50", bar: "bg-amber-400" },
  high: { Icon: OctagonAlert, badge: "bg-rose-400/10 text-rose-300 ring-rose-400/50", bar: "bg-rose-400" },
};

const EMPTY_DRAFT = { channel: "email", sender: "", text: "", sampleId: null };

/**
 * STEP 2: replace the body of this function with a call to your backend,
 * which then calls the AI provider. Never put an API key in this file.
 * Return { isSample: false, report: { risk, summary, signs: [{title, why}], missing: [], steps: [] } }.
 */
async function analyzeMessage({ text, channel, sender, language, sampleId }) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return { isSample: true, sampleId: sampleId ?? "high" };
}

function isTypingTarget(el) {
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

function readSavedLanguage() {
  try {
    const saved = window.localStorage.getItem("vd-lang");
    return translations[saved] ? saved : "en";
  } catch {
    return "en";
  }
}

const card = "glass p-5 sm:p-6";
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9B99FF]";
const primary = `btn btn-primary inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 ${focus}`;
const secondary = `btn btn-ghost inline-flex items-center justify-center gap-2 rounded-md border border-[#9B99FF]/30 bg-transparent px-4 py-2.5 text-sm font-semibold text-[#F4F4FF] hover:bg-[#9B99FF]/10 ${focus}`;
const field = `w-full rounded-md border border-[#9B99FF]/25 bg-[#040408]/60 px-3 py-2.5 text-base text-[#F4F4FF] placeholder:text-[#6E6E8F] ${focus}`;
const h2 = "font-display text-base font-semibold text-[#F4F4FF]";

function KeyCap({ children, active }) {
  return (
    <kbd
      aria-hidden="true"
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded border border-b-2 px-1 font-mono text-[11px] font-semibold ${
        active ? "border-[#7673F5] bg-[#7673F5] text-white shadow-[0_0_18px_-4px_#7673F5]" : "border-[#9B99FF]/25 bg-[#9B99FF]/10 text-[#A3A3C2]"
      }`}
    >
      {children}
    </kbd>
  );
}

function PageHead({ title, sub }) {
  return (
    <div className="space-y-1">
      <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4FF] sm:text-3xl">{title}</h1>
      {sub && <p className="max-w-2xl text-[#A3A3C2]">{sub}</p>}
    </div>
  );
}

function RiskBadge({ level, t, large }) {
  const { Icon, badge } = RISK[level];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold ring-1 ${badge} ${large ? "px-4 py-2 text-lg" : "px-2.5 py-1 text-xs"}`}>
      <Icon className={large ? "h-5 w-5" : "h-3.5 w-3.5"} aria-hidden="true" />
      {t.analyze.risk[level]}
    </span>
  );
}

/* ---------- Visual layer: starfield, reticles, crystals (decorative only) ---------- */
function seeded(seed) {
  let a = seed;
  return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; };
}

const STARS = (() => {
  const rnd = seeded(7);
  return Array.from({ length: 90 }, (_, i) => ({
    x: rnd() * 100, y: rnd() * 100,
    r: 0.5 + rnd() * 0.9,
    o: 0.25 + rnd() * 0.6,
    c: rnd() > 0.7 ? "#9B99FF" : "#F4F4FF",
    spark: i % 15 === 0,
  }));
})();

const RETICLES = [[6, 14], [94, 9], [18, 46], [83, 40], [8, 78], [91, 71], [50, 92]];

const CRYSTALS = [
  { x: 4, y: 20, s: 34, d: 0, r: -18 }, { x: 93, y: 16, s: 44, d: 1.5, r: 24 },
  { x: 11, y: 64, s: 22, d: 3, r: 40 }, { x: 96, y: 58, s: 28, d: 2, r: -30 },
  { x: 2, y: 88, s: 26, d: 4, r: 12 }, { x: 88, y: 90, s: 20, d: 0.8, r: 55 },
  { x: 47, y: 4, s: 16, d: 2.6, r: -8 },
];

function Crystal({ size, rotate, id }) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 40 50" style={{ transform: `rotate(${rotate}deg)` }}>
      <defs>
        <linearGradient id={`cg${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4F4FF" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#9B99FF" stopOpacity="0.25" />
          <stop offset="1" stopColor="#7673F5" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <polygon points="20,1 37,15 31,45 20,49 9,45 3,15" fill={`url(#cg${id})`} stroke="#9B99FF" strokeOpacity="0.7" strokeWidth="0.8" />
      <path d="M3 15 L20 22 L37 15 M20 22 L20 49 M20 1 L20 22 M9 45 L20 22 L31 45" fill="none" stroke="#F4F4FF" strokeOpacity="0.35" strokeWidth="0.6" />
      <polygon points="20,1 37,15 20,22 3,15" fill="#F4F4FF" fillOpacity="0.16" />
    </svg>
  );
}

function Cosmos() {
  return (
    <div aria-hidden="true" className="cosmos">
      <div className="cosmos-grid" />
      <svg className="cosmos-stars" width="100%" height="100%">
        {STARS.map((st, i) => st.spark ? (
          <svg key={i} x={`${st.x}%`} y={`${st.y}%`} overflow="visible">
            <path fill={st.c} opacity={st.o + 0.2} d="M0 -6 L0.9 -0.9 L6 0 L0.9 0.9 L0 6 L-0.9 0.9 L-6 0 L-0.9 -0.9 Z" />
          </svg>
        ) : (
          <circle key={i} cx={`${st.x}%`} cy={`${st.y}%`} r={st.r} fill={st.c} opacity={st.o} />
        ))}
      </svg>
      {RETICLES.map(([x, y], i) => (
        <span key={i} className="reticle" style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
      {CRYSTALS.map((c, i) => (
        <span key={i} className="crystal" style={{ left: `${c.x}%`, top: `${c.y}%`, animationDelay: `${c.d}s` }}>
          <Crystal id={i} size={c.s} rotate={c.r} />
        </span>
      ))}
    </div>
  );
}

/* ---------- Hero: copy on the left, 4-key macropad on the right ---------- */
function Hero({ t, go, stats }) {
  return (
    <section className="hero grid items-center gap-10 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-12">
      <div className="space-y-6">
        <span className="pill"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />{t.nav.verify}</span>
        <div className="space-y-4">
          <h1 className="hero-title font-display">{t.verify.title}</h1>
          <p className="max-w-xl text-lg text-[#A3A3C2]">{t.verify.sub}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={`${primary} !px-6`} onClick={() => go("check")}>
            {t.verify.fullForm}<ArrowRight className="h-4 w-4" />
          </button>
          <button type="button" className={`${secondary} !px-6`} onClick={() => go("simulate")}>
            {t.verify.practiceButton}
          </button>
        </div>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-[#6E6E8F]">
          {VIEWS.map((v, i) => (
            <li key={v.id} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true">•</span>}
              <span>K{v.key}: {t.nav[v.id]}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="macropad-stage">
        <div className="horizon" aria-hidden="true"><span /><span /></div>
        <div className="pad-scene">
          <div className="pad">
            <div className="pad-gem" aria-hidden="true" />
            <div className="pad-keys">
              {VIEWS.map((v) => (
                <button key={v.id} type="button" onClick={() => go(v.id)} aria-label={t.nav[v.id]}
                  aria-keyshortcuts={v.key} title={`${t.keys.key} ${v.key}: ${t.nav[v.id]}`} className={`keycap ${focus}`}>
                  <v.Icon className="h-6 w-6" aria-hidden="true" />
                  <span className="keycap-num" aria-hidden="true">{v.key}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="status-card glass">
          <h2 className="font-mono text-[11px] uppercase tracking-wider text-[#A3A3C2]">{t.verify.statsTitle}</h2>
          <dl className="mt-3 space-y-2">
            {stats.map(([id, value]) => (
              <div key={id} className="flex items-baseline justify-between gap-6">
                <dt className="text-xs text-[#A3A3C2]">{t.verify.stats[id]}</dt>
                <dd className="font-mono text-base font-semibold tabular-nums text-[#F4F4FF]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function VerifyView({ t, draft, setDraft, runCheck, busy, error, go, openSample }) {
  const text = draft.sampleId ? t.samples[draft.sampleId].body : draft.text;
  const stats = [["checked", "128"], ["flagged", "9"], ["training", "74%"]];
  return (
    <div className="space-y-6">
      <Hero t={t} go={go} stats={stats} />
      <form className={`${card} space-y-3`} onSubmit={(e) => { e.preventDefault(); runCheck(); }}>
        <label htmlFor="quick" className={`block ${h2}`}>{t.verify.quickLabel}</label>
        <textarea id="quick" rows={3} className={field} placeholder={t.verify.placeholder} value={text}
          onChange={(e) => setDraft({ ...draft, text: e.target.value, sender: draft.sampleId ? "" : draft.sender, sampleId: null })} />
        {error && <p role="alert" className="text-sm font-medium text-[#FF8FA3]">{t.check.empty}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={primary} disabled={busy}>
            {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
            {busy ? t.check.running : t.verify.run}
          </button>
          <button type="button" className={secondary} onClick={() => go("check")}>
            {t.verify.fullForm}<ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <h2 className={h2}>{t.verify.recent}</h2>
          <ul className="mt-2 divide-y divide-[#9B99FF]/10">
            {["high", "caution", "low"].map((id) => (
              <li key={id}>
                <button type="button" onClick={() => openSample(id)} className={`flex w-full flex-wrap items-center justify-between gap-2 rounded py-3 text-left hover:bg-[#9B99FF]/10 ${focus}`}>
                  <span className="min-w-0">
                    <span className="block font-medium text-[#F4F4FF]">{t.samples[id].name}</span>
                    <span className="block break-all text-sm text-[#6E6E8F]">{t.samples[id].sender}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <RiskBadge level={id} t={t} />
                    <ArrowRight className="h-4 w-4 text-[#6E6E8F]" aria-label={t.verify.open} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="glass glass-accent flex flex-col items-start gap-3 p-6 text-white">
          <GraduationCap className="h-7 w-7 text-[#9B99FF]" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold">{t.verify.practiceTitle}</h2>
          <p className="text-sm text-[#A3A3C2]">{t.verify.practiceText}</p>
          <button type="button" className={`${secondary} mt-auto`} onClick={() => go("simulate")}>{t.verify.practiceButton}</button>
        </section>
      </div>
    </div>
  );
}

function CheckView({ t, draft, setDraft, runCheck, busy, error }) {
  const sample = draft.sampleId ? t.samples[draft.sampleId] : null;
  const text = sample ? sample.body : draft.text;
  // Editing any part of a sample turns it into the user's own draft.
  const edit = (patch) => setDraft({ ...draft, text, sender: sample ? sample.sender : draft.sender, sampleId: null, ...patch });
  return (
    <div className="space-y-6">
      <PageHead title={t.check.title} sub={t.check.sub} />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <form className={`${card} space-y-5 lg:col-span-2`} onSubmit={(e) => { e.preventDefault(); runCheck(); }}>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">{t.check.channel}</legend>
            <div className="flex flex-wrap gap-2">
              {["email", "text", "chat"].map((c) => (
                <button key={c} type="button" aria-pressed={draft.channel === c} onClick={() => setDraft({ ...draft, channel: c })}
                  className={`rounded-md border px-4 py-2 text-sm font-medium ${focus} ${draft.channel === c ? "border-[#7673F5] bg-[#7673F5] text-white shadow-[0_0_18px_-4px_#7673F5]" : "border-[#9B99FF]/25 bg-transparent text-[#A3A3C2] hover:bg-[#9B99FF]/10"}`}>
                  {t.check.channels[c]}
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="sender" className="mb-2 block text-sm font-semibold">{t.check.sender}</label>
            <input id="sender" className={field} placeholder={t.check.senderPh} value={sample ? sample.sender : draft.sender}
              onChange={(e) => edit({ sender: e.target.value })} />
          </div>
          <div>
            <label htmlFor="body" className="mb-2 block text-sm font-semibold">{t.check.body}</label>
            <textarea id="body" rows={9} className={field} placeholder={t.check.bodyPh} value={text}
              onChange={(e) => edit({ text: e.target.value })} />
          </div>
          {error && <p role="alert" className="text-sm font-medium text-[#FF8FA3]">{t.check.empty}</p>}
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={primary} disabled={busy}>
              {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
              {busy ? t.check.running : t.check.run}
            </button>
            <button type="button" className={secondary} onClick={() => setDraft(EMPTY_DRAFT)}>{t.check.clear}</button>
          </div>
        </form>
        <aside className="space-y-6">
          <section className={`${card} space-y-3`}>
            <h2 className={h2}>{t.check.samples}</h2>
            {[["high", "email"], ["caution", "text"], ["low", "email"]].map(([id, channel]) => (
              <button key={id} type="button" aria-pressed={draft.sampleId === id} className={`${secondary} w-full !justify-between text-left`}
                onClick={() => setDraft({ channel, sender: "", text: "", sampleId: id })}>
                {t.samples[id].name}<ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            ))}
          </section>
          <section className={`${card} space-y-3`}>
            <h2 className={h2}>{t.check.safetyTitle}</h2>
            <ul className="space-y-2 text-sm text-[#A3A3C2]">
              {t.check.safety.map((tip) => (
                <li key={tip} className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F4F4FF]" />{tip}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function AnalyzeView({ t, result, openSample, checked, toggle, go }) {
  const report = result.report ?? t.reports[result.sampleId];
  const level = report.risk ?? result.sampleId;
  const done = report.steps.filter((_, i) => checked[i]).length;
  return (
    <div className="space-y-6">
      <PageHead title={t.analyze.title} />
      {result.isSample && (
        <div className="space-y-3 rounded-lg border border-[#9B99FF]/30 bg-[#7673F5]/10 p-4">
          <p className="flex gap-2 text-sm font-medium text-[#C9C8FF]"><Info className="mt-0.5 h-4 w-4 shrink-0" />{t.analyze.demo}</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-[#C9C8FF]">{t.analyze.sampleSwitch}:</span>
            {["low", "caution", "high"].map((id) => (
              <button key={id} type="button" aria-pressed={result.sampleId === id} onClick={() => openSample(id)}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${focus} ${result.sampleId === id ? "border-[#7673F5] bg-[#7673F5] text-white shadow-[0_0_18px_-4px_#7673F5]" : "border-[#9B99FF]/25 bg-transparent text-[#F4F4FF]"}`}>
                {t.analyze.risk[id]}
              </button>
            ))}
          </div>
        </div>
      )}

      <section className={`${card} space-y-4`} aria-live="polite">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-sm font-semibold text-[#A3A3C2]">{t.analyze.riskLabel}</span>
          <RiskBadge level={level} t={t} large />
        </div>
        <div className="grid grid-cols-3 gap-1" aria-hidden="true">
          {["low", "caution", "high"].map((id) => (
            <div key={id} className={`h-2 rounded-sm ${id === level ? RISK[id].bar : "bg-[#9B99FF]/15"}`} />
          ))}
        </div>
        <p className="text-lg text-[#F4F4FF]">{report.summary}</p>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-5">
        <section className={`${card} lg:col-span-3`}>
          <h2 className={h2}>{t.analyze.signs} ({report.signs.length})</h2>
          {report.signs.length === 0 && <p className="mt-3 text-[#A3A3C2]">{t.analyze.noSigns}</p>}
          <ul className="mt-2 divide-y divide-[#9B99FF]/10">
            {report.signs.map((s) => (
              <li key={s.title} className="flex gap-3 py-4">
                <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
                <div>
                  <h3 className="font-semibold text-[#F4F4FF]">{s.title}</h3>
                  <p className="mt-1 text-sm text-[#A3A3C2]"><strong className="font-semibold text-[#F4F4FF]">{t.analyze.why}: </strong>{s.why}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <div className="space-y-6 lg:col-span-2">
          <section className={`${card} space-y-3`}>
            <h2 className={h2}>{t.analyze.missing}</h2>
            <ul className="space-y-2">
              {report.missing.map((m) => (
                <li key={m} className="flex gap-2 text-sm text-[#A3A3C2]"><CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-[#6E6E8F]" />{m}</li>
              ))}
            </ul>
          </section>
          <section className={`${card} space-y-3`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className={h2}>{t.analyze.steps}</h2>
              <span className="text-sm tabular-nums text-[#A3A3C2]">{done}/{report.steps.length} {t.analyze.done}</span>
            </div>
            <ul className="space-y-1">
              {report.steps.map((step, i) => (
                <li key={step}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-md p-2 hover:bg-[#9B99FF]/10">
                    {/* Checkboxes are inputs, so the key listener blurs them after a click. */}
                    <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#7673F5]" checked={!!checked[i]}
                      onChange={(e) => { toggle(i); e.target.blur(); }} />
                    <span className={`text-sm ${checked[i] ? "text-[#6E6E8F] line-through" : "text-[#F4F4FF]"}`}>{step}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
          <button type="button" className={`${primary} w-full`} onClick={() => go("check")}>{t.analyze.another}</button>
        </div>
      </div>
    </div>
  );
}

function SimulateView({ t, training, setTraining }) {
  const { index, answers } = training;
  const scenario = t.scenarios[index];
  const picked = answers[index];
  const answered = picked !== undefined;
  const correct = picked === SCENARIO_ANSWERS[index];
  const score = SCENARIO_ANSWERS.filter((a, i) => answers[i] === a).length;
  const last = index === t.scenarios.length - 1;
  return (
    <div className="space-y-6">
      <PageHead title={t.simulate.title} sub={t.simulate.sub} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {t.scenarios.map((s, i) => (
            <button key={i} type="button" aria-pressed={i === index} onClick={() => setTraining({ ...training, index: i })}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium ${focus} ${i === index ? "border-[#7673F5] bg-[#7673F5] text-white shadow-[0_0_18px_-4px_#7673F5]" : "border-[#9B99FF]/25 bg-transparent text-[#A3A3C2]"}`}>
              {t.simulate.scenario} {i + 1}
              {answers[i] !== undefined && (answers[i] === SCENARIO_ANSWERS[i] ? <CircleCheck className="h-4 w-4" /> : <CircleX className="h-4 w-4" />)}
            </button>
          ))}
        </div>
        <p className="font-semibold tabular-nums text-[#F4F4FF]">{t.simulate.score}: {score}/{t.scenarios.length}</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <article className={`${card} space-y-3`}>
          <h2 className={h2}>{scenario.type}</h2>
          <p className="break-all text-sm text-[#6E6E8F]">{t.simulate.from}: {scenario.from}</p>
          <p className="rounded-md bg-[#9B99FF]/[0.07] p-4 text-lg leading-relaxed text-[#F4F4FF]">{scenario.message}</p>
        </article>
        <section className={`${card} space-y-3`}>
          <h2 className={h2}>{t.simulate.question}</h2>
          {scenario.options.map((option, i) => {
            const isRight = answered && i === SCENARIO_ANSWERS[index];
            const isWrong = answered && i === picked && !isRight;
            return (
              <button key={i} type="button" disabled={answered}
                onClick={() => setTraining({ ...training, answers: { ...answers, [index]: i } })}
                className={`flex w-full items-center justify-between gap-3 rounded-md border p-3.5 text-left text-sm font-medium ${focus} ${
                  isRight ? "border-emerald-400/60 bg-emerald-400/10 text-[#A7F3D0]"
                  : isWrong ? "border-rose-400/60 bg-rose-400/10 text-[#FFB3C0]"
                  : "border-[#9B99FF]/25 bg-transparent text-[#F4F4FF] enabled:hover:border-[#9B99FF]"}`}>
                {option}
                {isRight && <Check className="h-5 w-5 shrink-0" />}
                {isWrong && <X className="h-5 w-5 shrink-0" />}
              </button>
            );
          })}
          {answered && (
            <div role="status" className="space-y-3 border-t border-[#9B99FF]/15 pt-4">
              <p className={`font-semibold ${correct ? "text-[#6EE7B7]" : "text-[#FF8FA3]"}`}>{correct ? t.simulate.correct : t.simulate.wrong}</p>
              <p className="text-sm text-[#A3A3C2]">{scenario.explain}</p>
              <div className="flex flex-wrap gap-3">
                {!last && <button type="button" className={primary} onClick={() => setTraining({ ...training, index: index + 1 })}>{t.simulate.next}<ArrowRight className="h-4 w-4" /></button>}
                <button type="button" className={secondary} onClick={() => setTraining({ index: 0, answers: {} })}>{t.simulate.restart}</button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function LanguageModal({ t, lang, setLang, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="lang-title"
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="m-auto w-[min(26rem,calc(100%-2rem))] glass glass-modal p-0 text-[#F4F4FF] shadow-2xl backdrop:bg-[#040408]/80 backdrop:backdrop-blur-sm">
      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="lang-title" className="font-display text-lg font-bold text-[#F4F4FF]">{t.languageTitle}</h2>
            <p className="text-sm text-[#A3A3C2]">{t.languageHelp}</p>
          </div>
          <button type="button" onClick={() => ref.current.close()} aria-label={t.close} className={`rounded p-1 hover:bg-[#9B99FF]/10 ${focus}`}><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-2">
          {LANGUAGES.map((l) => (
            <button key={l.code} type="button" aria-pressed={lang === l.code} onClick={() => setLang(l.code)}
              className={`flex w-full items-center justify-between rounded-md border px-4 py-3 text-left ${focus} ${lang === l.code ? "border-[#7673F5] bg-[#7673F5]/15" : "border-[#9B99FF]/15 hover:bg-[#9B99FF]/10"}`}>
              <span>
                <span lang={l.code} className="block font-semibold">{l.native}</span>
                <span className="block text-xs text-[#6E6E8F]">{l.english}</span>
              </span>
              {lang === l.code && <Check className="h-5 w-5 text-[#9B99FF]" />}
            </button>
          ))}
        </div>
        <button type="button" className={`${primary} w-full`} onClick={() => ref.current.close()}>{t.close}</button>
      </div>
    </dialog>
  );
}

export default function App() {
  const [lang, setLang] = useState(readSavedLanguage);
  const [view, setView] = useState("verify");
  const [modalOpen, setModalOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [draft, setDraftState] = useState(EMPTY_DRAFT);
  const [result, setResult] = useState({ isSample: true, sampleId: "high" });
  const [checked, setChecked] = useState({});
  const [training, setTraining] = useState({ index: 0, answers: {} });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const requestId = useRef(0);
  const t = translations[lang];

  const go = useCallback((next) => {
    // Drop focus so a field on the old view can't keep the keys paused.
    document.activeElement?.blur?.();
    setTyping(false);
    setError(false);
    setView(next);
    window.scrollTo(0, 0);
  }, []);

  // Global macropad listener: keys 1-4 switch views, except while typing.
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape" && isTypingTarget(e.target)) { e.target.blur(); return; }
      if (modalOpen || e.repeat || e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      // e.code covers number pads and layouts such as French AZERTY, where the
      // physical 1-4 keys type other characters.
      const physical = !e.shiftKey && /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
      const pressed = physical ? physical[1] : e.key;
      const match = VIEWS.find((v) => v.key === pressed);
      if (!match) return;
      e.preventDefault();
      requestId.current += 1; // a manual switch cancels a pending redirect
      setBusy(false);
      go(match.id);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, go]);

  useEffect(() => {
    const update = () => setTimeout(() => {
      const el = document.activeElement;
      setTyping(isTypingTarget(el) && el.type !== "checkbox");
    }, 0);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { window.localStorage.setItem("vd-lang", lang); } catch { /* storage unavailable */ }
  }, [lang]);

  const setDraft = (next) => { setError(false); setDraftState(next); };

  const openSample = (id) => {
    requestId.current += 1;
    setBusy(false);
    setResult({ isSample: true, sampleId: id });
    setChecked({});
    go("analyze");
  };

  const runCheck = async () => {
    const text = draft.sampleId ? t.samples[draft.sampleId].body : draft.text;
    if (!text.trim()) { setError(true); return; }
    const id = ++requestId.current;
    setBusy(true);
    const response = await analyzeMessage({ ...draft, text, language: lang });
    if (id !== requestId.current) return;
    setBusy(false);
    setResult(response);
    setChecked({});
    go("analyze");
  };

  const tab = (v) => {
    const active = view === v.id;
    return (
      <button key={v.id} type="button" onClick={() => go(v.id)} aria-current={active ? "page" : undefined}
        aria-keyshortcuts={v.key} title={`${t.keys.key} ${v.key}`}
        className={`flex min-w-0 items-center justify-between gap-2 border-b-2 px-2 py-3 text-sm font-semibold transition-colors sm:px-3 ${focus} ${active ? "border-[#7673F5] text-[#F4F4FF] shadow-[0_8px_20px_-12px_#7673F5]" : "border-transparent text-[#A3A3C2] hover:text-[#F4F4FF]"}`}>
        <span className="flex min-w-0 items-center gap-2"><v.Icon className="h-4 w-4 shrink-0" /><span className="text-left">{t.nav[v.id]}</span></span>
        <KeyCap active={active}>{v.key}</KeyCap>
      </button>
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#040408] font-sans text-[#F4F4FF] [color-scheme:dark]">
      <Cosmos />
      <header className="relative z-10">
        <div className="hairline-b bg-[#040408]/70 text-white backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <ShieldCheck className="h-8 w-8 shrink-0 text-[#9B99FF] drop-shadow-[0_0_10px_rgba(118,115,245,0.8)]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-lg font-bold leading-tight tracking-wide">VerifyDesk</p>
                <p className="text-xs text-[#A3A3C2]">{t.tagline}</p>
              </div>
            </div>
            <button type="button" onClick={() => setModalOpen(true)} aria-label={t.settings}
              className="btn btn-ghost flex shrink-0 items-center gap-2 rounded-md border border-[#9B99FF]/35 p-2 text-sm font-medium text-[#F4F4FF] focus-visible:outline-2 focus-visible:outline-[#9B99FF] sm:px-3">
              <Settings className="h-5 w-5" /><span className="hidden sm:inline">{t.settings}</span>
            </button>
          </div>
        </div>
        <nav className="hairline-b bg-[#040408]/50 backdrop-blur-md">
          <div className="mx-auto grid max-w-6xl grid-cols-2 px-2 md:grid-cols-4">{VIEWS.map((v) => tab(v))}</div>
        </nav>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {view === "verify" && <VerifyView t={t} draft={draft} setDraft={setDraft} runCheck={runCheck} busy={busy} error={error} go={go} openSample={openSample} />}
        {view === "check" && <CheckView t={t} draft={draft} setDraft={setDraft} runCheck={runCheck} busy={busy} error={error} />}
        {view === "analyze" && <AnalyzeView t={t} result={result} openSample={openSample} checked={checked} toggle={(i) => setChecked((c) => ({ ...c, [i]: !c[i] }))} go={go} />}
        {view === "simulate" && <SimulateView t={t} training={training} setTraining={setTraining} />}
      </main>

      <footer className="hairline-t sticky bottom-0 z-10 bg-[#040408]/85 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-md">
        <p role="status" className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 font-mono text-xs text-[#6E6E8F]">
          <Keyboard className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{typing ? t.keys.paused : t.keys.hint}</span>
          <span className="flex gap-1">{VIEWS.map((v) => <KeyCap key={v.id} active={!typing && view === v.id}>{v.key}</KeyCap>)}</span>
        </p>
      </footer>

      {modalOpen && <LanguageModal t={t} lang={lang} setLang={setLang} onClose={() => setModalOpen(false)} />}
    </div>
  );
}
