import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, Package, X } from "lucide-react";

export function About({ s, views }) {
  return (
    <section aria-labelledby="about-title" className="space-y-6">
      <h1 id="about-title" className="section-title">{s.about.title}</h1>
      <div className="glass p-6 sm:p-8">
        <h3 className="font-display text-lg font-semibold">{s.about.gapTitle}</h3>
        <p className="mt-2 max-w-3xl leading-relaxed text-[#A3A3C2]">{s.about.gap}</p>
      </div>
      <h3 className="font-display text-lg font-semibold">{s.about.keysTitle}</h3>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {views.map((v) => (
          <li key={v.id} className="glass space-y-3 p-5">
            <div className="flex items-center justify-between">
              <v.Icon className="h-6 w-6 text-[#9B99FF]" aria-hidden="true" />
              <span className="font-mono text-xs text-[#6E6E8F]">K{v.key}</span>
            </div>
            <h4 className="font-display font-semibold">{s.nav[v.id]}</h4>
            <p className="text-sm text-[#A3A3C2]">{s.about.keys[v.id]}</p>
          </li>
        ))}
      </ul>
      <div className="glass glass-accent grid gap-6 p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <h3 className="font-display text-lg font-semibold">{s.about.hardwareTitle}</h3>
          <p className="mt-2 leading-relaxed text-[#A3A3C2]">{s.about.hardware}</p>
        </div>
        <ul className="space-y-3 self-center">
          {["low", "caution", "high"].map((level) => (
            <li key={level} className="flex items-center gap-3 text-sm">
              <span aria-hidden="true" className={`led led-${level}`} />
              {s.about.led[level]}
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-[#6E6E8F]">{s.about.caveat}</p>
    </section>
  );
}

export function Buy({ s, onReserve }) {
  return (
    <section aria-labelledby="buy-title" className="space-y-6">
      <div>
        <h1 id="buy-title" className="section-title">{s.buy.title}</h1>
        <p className="mt-2 text-[#A3A3C2]">{s.buy.sub}</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {["starter", "team"].map((id) => {
          const plan = s.buy[id];
          return (
            <article key={id} className={`glass flex flex-col gap-5 p-6 sm:p-8 ${id === "starter" ? "glass-accent" : ""}`}>
              <h3 className="font-display text-xl font-semibold">{plan.name}</h3>
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-5xl font-bold">{plan.price}</span>
                <span className="text-sm text-[#A3A3C2]">{plan.unit}</span>
                <span className="font-mono text-sm text-[#9B99FF]">{plan.monthly}</span>
              </p>
              <ul className="space-y-2 text-sm text-[#A3A3C2]">
                {plan.items.map((item) => (
                  <li key={item} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[#9B99FF]" aria-hidden="true" />{item}</li>
                ))}
              </ul>
              <button type="button" onClick={() => onReserve(id)}
                className="btn btn-primary mt-auto rounded-md px-5 py-3 text-sm font-semibold text-white">
                {s.buy.reserve}<span className="sr-only">: {plan.name}</span>
              </button>
            </article>
          );
        })}
      </div>
      <div className="glass p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold">{s.buy.boxTitle}</h2>
        <p className="mt-1 text-sm text-[#6E6E8F]">{s.buy.starter.name}</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {s.buy.starter.items.slice(0, 3).map((item) => (
            <li key={item} className="flex gap-2 text-sm text-[#A3A3C2]"><Package className="h-5 w-5 shrink-0 text-[#9B99FF]" aria-hidden="true" />{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ReserveModal({ s, closeLabel, plan, onClose }) {
  const ref = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", business: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | done | error code
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/reserve", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan, ...form }),
      });
      const data = await res.json().catch(() => null);
      setStatus(res.ok ? "done" : data?.code ?? "upstream");
    } catch {
      setStatus("upstream");
    }
  };

  const picked = s.buy[plan];
  const error = !["idle", "sending", "done"].includes(status) && (s.form.errors[status] ?? s.form.errors.upstream);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="reserve-title"
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="glass glass-modal m-auto w-[min(28rem,calc(100%-2rem))] p-0 text-[#F4F4FF] backdrop:bg-[#040408]/80 backdrop:backdrop-blur-sm">
      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="reserve-title" className="font-display text-lg font-bold">{s.form.title}: {picked.name}</h2>
            <p className="font-mono text-sm text-[#9B99FF]">{picked.price} {picked.monthly}</p>
          </div>
          <button type="button" onClick={() => ref.current.close()} aria-label={closeLabel} className="rounded p-1 hover:bg-[#9B99FF]/10"><X className="h-5 w-5" /></button>
        </div>
        {status === "done" ? (
          <p role="status" className="text-emerald-300">{s.form.done}</p>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            {[["name", "text", "name", true], ["email", "email", "email", true], ["business", "text", "organization", false]].map(([key, type, auto, required]) => (
              <label key={key} className="block text-sm font-semibold">
                {s.form[key]}
                <input type={type} autoComplete={auto} required={required} maxLength={200} value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#9B99FF]/25 bg-[#040408]/60 px-3 py-2.5 text-base font-normal" />
              </label>
            ))}
            <p className="text-xs text-[#6E6E8F]">{s.form.note}</p>
            {error && <p role="alert" className="text-sm font-medium text-[#FF8FA3]">{error}</p>}
            <button type="submit" disabled={status === "sending"}
              className="btn btn-primary flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">
              {status === "sending" && <LoaderCircle className="h-4 w-4 animate-spin" />}
              {status === "sending" ? s.form.sending : s.form.submit}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
