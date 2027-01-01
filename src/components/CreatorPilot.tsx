"use client";

import { useEffect, useState } from "react";
import { emptyCreatorPilot, parseCreatorPilot, creatorReport, plusDays, type Creator, type Offer } from "@/lib/creator-pilot";
import { accountInput, accountPrice } from "./AccountUI";
import { storefrontFeeDescription } from "@/lib/public-product";

const secondary = "min-h-11 rounded-lg border border-border px-4 py-2 text-sm font-semibold hover:bg-muted";
const panel = "min-w-0 space-y-4 rounded-xl border border-border p-5";
const hint = "text-sm leading-relaxed text-muted-foreground";

function CopyDraft({ label, text }: { label: string; text: string }) {
  const [status, setStatus] = useState("");
  return <div className="space-y-3">
    <label className="block font-medium">{label}
      <textarea className={accountInput} rows={4} value={text} readOnly onFocus={e => e.target.select()} />
    </label>
    <button type="button" className={secondary} onClick={async () => {
      try { await navigator.clipboard.writeText(text); setStatus("Copied to clipboard."); }
      catch { setStatus("Select the text above and copy it manually."); }
    }}>Copy draft</button>
    <span role="status" className="ml-3 text-sm">{status}</span>
  </div>;
}

export function CreatorPilot({ offers }: { offers: Offer[] }) {
  const [pilot, setPilot] = useState(emptyCreatorPilot);
  const [slot, setSlot] = useState(0);
  const [notice, setNotice] = useState("");
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().slice(0, 10);
  const report = creatorReport(pilot, offers, today);
  const { creator: c, offer, invited, launched, daysToLaunch, link, problems } = report.rows[slot];
  const cutoff = report.end && report.end < today ? report.end : today;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function patch(fields: Partial<Creator>) {
    setPilot(p => ({ ...p, creators: p.creators.map((row, i) => i === slot ? { ...row, ...fields } : row) }));
    setNotice("");
    setDirty(true);
  }

  function download() {
    try {
      const checked = parseCreatorPilot(pilot);
      const blob = new Blob([JSON.stringify(checked, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "anystride-creator-pilot-" + today + ".json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDirty(false);
      setNotice("Download requested. Keep the file private and outside Git.");
    } catch { setNotice("Check all counts and minutes before exporting. No data was changed."); }
  }

  async function restore(file: File) {
    if (dirty && !window.confirm("Replace your unsaved cohort with this backup?")) return;
    setLoading(true);
    try {
      if (file.size > 1_000_000) throw Error();
      const backup = parseCreatorPilot(JSON.parse(await file.text()));
      setPilot(backup);
      setSlot(0);
      setDirty(false);
      setNotice("Backup restored. Recheck the offer and payout status before sharing.");
    } catch { setNotice("Invalid or oversized backup. Your current data is unchanged."); }
    finally { setLoading(false); }
  }

  function selectOffer(id: string) {
    if (c.service && !window.confirm("Changing the offer clears launch dates and results for this slot. Continue?")) return;
    const replacement = offers.find(o => o.service === id);
    patch({ slug: replacement?.slug ?? "", service: replacement?.service ?? "", verified: false,
      launched: "", promoted: "", checked: "", orders: null, buyers: null, activated: null, minutes: "" });
  }

  return <fieldset disabled={loading} aria-label="Founding creator cohort" className="min-w-0 space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <label className="min-w-0">Day 1 (UTC)
        <input className={accountInput} type="date" max={today} value={pilot.start}
          disabled={pilot.creators.some(row => Boolean(row.invited))}
          onChange={e => { setPilot({ ...pilot, start: e.target.value }); setDirty(true); setNotice(""); }} />
      </label>
      <button type="button" className={secondary} onClick={download}>Export private JSON</button>
      <label className="min-w-0 text-sm">Restore private JSON
        <input type="file" className="mt-2 block max-w-full" accept=".json,application/json" onChange={e => {
          const f = e.target.files?.[0]; e.target.value = ""; if (f) void restore(f);
        }} />
      </label>
    </div>
    <p className={hint}>Changes stay in this tab. Export before leaving, then restore the file to continue. Keep contact and payment details out of the pilot.</p>
    <p role="status" className="text-sm">{notice || (dirty ? "Unsaved changes" : "")}</p>

    <div className="rounded-xl bg-muted p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{report.decision}</h2>
        <span className={hint}>{report.end ? "Through " + report.end + " UTC" : "Set day 1 before recording invitations"}</span>
      </div>
      <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        {[
          ["Eligible invitations", report.invited + "/10"], ["Launched", report.launched],
          ["Promoted", report.promoted], ["Creators with sales", report.selling + "/10"],
          ["Orders reviewed", report.orders], ["7-day activation", report.activated === null ? "Pending" : report.activated + "/" + report.buyers],
          ["Median support", report.median === null ? "Pending" : report.median + " min"],
          ["Stretch goal", report.stretch ? "Met" : "Open"],
        ].map(([label, value]) => <div key={label}><dt className={hint}>{label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd></div>)}
      </dl>
      <p className="mt-4 text-sm">{report.unknown} launched offers awaiting ledger review. Sales reflect the latest check for each offer.</p>
    </div>

    <div className="grid gap-6 md:grid-cols-[12rem_minmax(0,1fr)]">
      <nav aria-label="Creator slots" className="grid grid-cols-2 content-start gap-2 md:grid-cols-1">
        {report.rows.map((r, i) => <button key={r.creator.id} type="button" aria-pressed={slot === i}
          className={"min-w-0 rounded-lg border p-3 text-left text-sm " + (slot === i ? "border-brand bg-muted" : "border-border hover:bg-muted")}
          onClick={() => { setSlot(i); setNotice(""); }}>
          <span className="block truncate font-semibold">{r.creator.id} {r.offer?.name}</span>
          <span className="text-muted-foreground">{r.problems.length ? "Check record" : r.checked && r.creator.orders ? "Sold"
            : r.promoted ? "Promoted" : r.launched ? "Launched" : r.invited ? "Invited" : "Open"}</span>
        </button>)}
      </nav>
      <div key={c.id} className="min-w-0 space-y-5">
        <h2 className="text-2xl font-semibold">{c.id} {offer?.name}</h2>
        {problems.length > 0 && <ul role="alert" className="list-inside list-disc rounded-lg bg-muted p-4 text-sm">
          {problems.map(message => <li key={message}>{message}</li>)}
        </ul>}
        <section className={panel}>
          <h3 className="text-lg font-semibold">Invite a creator</h3>
          <p className={hint}>Choose a distinct creator with an engaged running community and permission to contact them. Include unanswered invitations.</p>
          <details>
            <summary className="cursor-pointer text-sm font-semibold">Invitation draft</summary>
            <CopyDraft label="Review before sending" text={"Would you like to test one paid running offer with your community? I can help you set up a storefront and review the delivery plan with you. You choose whether to publish and promote it. " + storefrontFeeDescription + " Details at https://anystride.com/for-creators"} />
          </details>
          <label className="block">Invitation sent (UTC)
            <input className={accountInput} type="date" min={pilot.start} max={cutoff} disabled={!pilot.start}
              value={c.invited} onChange={e => patch({ invited: e.target.value, checked: "" })} />
          </label>
          <label className="flex items-start gap-3"><input className="mt-1" type="checkbox" checked={c.consent}
            onChange={e => patch({ consent: e.target.checked })} />Creator opted in to the pilot</label>
        </section>
        <section className={panel}>
          <h3 className="text-lg font-semibold">Launch one offer</h3>
          <p className={hint}>Confirm rights, scope, delivery and cancellation terms. The coach can review their offer and payout details at anystride.com/account/storefront.</p>
          <label className="block">Published storefront and available service
            <select className={accountInput} value={c.service} onChange={e => selectOffer(e.target.value)}>
              <option value="">Choose an approved offer</option>
              {c.service && !offer && <option value={c.service} disabled>Unavailable offer</option>}
              {offers.map(o => <option key={o.service} value={o.service}
                disabled={pilot.creators.some(row => row.id !== c.id && row.slug === o.slug)}>
                {o.name} · {o.title} · {accountPrice(o.amount, o.currency)}
              </option>)}
            </select>
          </label>
          <label className="flex items-start gap-3"><input type="checkbox" className="mt-1" checked={c.verified}
            disabled={!offer || !invited || !c.consent} onChange={e => patch({ verified: e.target.checked })} />
            The coach confirmed delivery and live Stripe readiness</label>
          <label className="block">First day ready to sell (UTC)
            <input type="date" className={accountInput} min={c.invited} max={cutoff} disabled={!c.verified && !c.launched}
              value={c.launched} onChange={e => patch({ launched: e.target.value, checked: "" })} />
          </label>
          {daysToLaunch !== null && <p className={hint}>
            {daysToLaunch === 0 ? "Ready on invitation day." : `Ready ${daysToLaunch} ${daysToLaunch === 1 ? "day" : "days"} after invitation.`}
          </p>}
          {link && offer && !report.blocked && <div className="space-y-4 rounded-lg bg-muted p-4">
            <label className="block">Storefront link<input className={accountInput} readOnly value={link} onFocus={e => e.target.select()} /></label>
            <CopyDraft key={link} label="Creator promotion draft"
              text={"I’m offering " + offer.title + " for " + accountPrice(offer.amount, offer.currency) + ". See what’s included and how I’ll deliver it at " + link} />
            <p className="mt-3 text-sm">The creator can edit this draft and add any required disclosure. A copied link does not count as a promotion.</p>
          </div>}
          <label className="block">First creator promotion (UTC)
            <input type="date" className={accountInput} min={c.launched} max={cutoff} disabled={!launched && !c.promoted}
              value={c.promoted} onChange={e => patch({ promoted: e.target.value })} />
          </label>
        </section>
        <section className={panel}>
          <h3 className="text-lg font-semibold">Reconcile live orders</h3>
          <p className={hint}>Use the seller’s verified ledger for this offer from launch through day 30. Exclude test, duplicate, disputed and fully reversed orders. Leave unknown totals blank. Enter zero for a confirmed absence of sales.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["orders", "buyers", "activated"] as const).map(k => <label key={k}>
              {({ orders: "Paid orders", buyers: "Distinct buyers", activated: "Activated within 7 days" })[k]}
              <input type="number" className={accountInput} min="0" step="1" value={c[k] ?? ""} disabled={!launched}
                onChange={e => patch({ [k]: e.target.value === "" ? null : Number(e.target.value), checked: "" })} />
            </label>)}
            <label>Checked on (UTC)
              <input type="date" className={accountInput} min={c.launched} max={today} value={c.checked}
                disabled={!launched || c.orders === null} onChange={e => patch({ checked: e.target.value })} />
            </label>
          </div>
          <label className="block">Founder minutes per order
            <input className={accountInput} value={c.minutes} disabled={!launched} placeholder="5, 8, 11"
              onChange={e => patch({ minutes: e.target.value })} />
          </label>
          <p className={hint}>Enter one whole-minute value per order. Recheck after day 30, then after day 37 for seven-day buyer activation.</p>
          <label className="flex items-start gap-3"><input className="mt-1" type="checkbox" checked={c.issue}
            onChange={e => patch({ issue: e.target.checked })} />Material delivery, privacy or fraud issue</label>
        </section>
      </div>
    </div>
    <details>
      <summary className="cursor-pointer font-semibold">How the decision works</summary>
      <p className={"mt-3 " + hint}>After 30 full UTC days, repeat if ten eligible creators were invited, three promoted, three earned a sale and median support was under ten minutes per order. Promotion and earnings count separately. The stretch goal adds 30 orders and 70% buyer activation. Recheck unresolved issues and outstanding data first.</p>
    </details>
  </fieldset>;
}
