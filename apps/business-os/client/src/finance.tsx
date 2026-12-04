import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api } from "./api";
import type { Actions } from "../../server/src/actions";
import {
canInvoice, canRecordPayment, fmtMoney, newKey, toMinor,
type Invoice, type State,
} from "./shared";

const FIELDS = actionFields<typeof Actions>();
const inputCls =
  "w-full rounded-lg border border-[var(--border)] bg-[var(--field)] px-3 py-2 text-sm text-[var(--text)] shadow-[inset_0_1px_2px_rgba(8,10,15,0.05)] transition focus:border-[var(--accent)]";
const btnPrimary =
  "rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white shadow-[0_6px_18px_rgba(0,144,184,0.35)] transition hover:-translate-y-px hover:shadow-[0_10px_24px_rgba(0,144,184,0.4)] hover:brightness-110 active:translate-y-0 disabled:opacity-50 disabled:shadow-none";
const btnGhost =
  "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow-[0_1px_2px_rgba(8,10,15,0.05)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] disabled:opacity-50";

type LineItem = { description: string; qty: string; unitPrice: string };

export function InvoicesView({ state, orgId, actorId }: { state: State; orgId: number; actorId: number }) {
  const qc = useQueryClient();
  const [client, setClient] = useState("");
  const [projectId, setProjectId] = useState("");
  const [tax, setTax] = useState("0");
  const [discount, setDiscount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState<LineItem[]>([{ description: "", qty: "1", unitPrice: "" }]);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");
  const [docInvoice, setDocInvoice] = useState<Invoice | null>(null);
  const [payFor, setPayFor] = useState<Invoice | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payRef, setPayRef] = useState("");
  const [payKey, setPayKey] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["state"] });
  const invoice = canInvoice(state.me.role);
  const pay = canRecordPayment(state.me.role);

  const create = useMutation({
    mutationFn: async () =>
      await api.createInvoice({
        orgId, actorId, client: client.trim(),
        projectId: projectId ? Number(projectId) : null,
        taxPercent: Math.max(0, parseInt(tax, 10) || 0), discount: toMinor(discount), dueDate,
        items: items.map((i) => ({ description: i.description.trim(), qty: Math.max(1, parseInt(i.qty, 10) || 1), unitPrice: toMinor(i.unitPrice) })),
      }),
    onSuccess: (r) => {
      setNotice(`Invoice ${r.number} created as draft. Totals are computed from its stored line items.`);
      setClient(""); setItems([{ description: "", qty: "1", unitPrice: "" }]); setDiscount(""); refresh();
    },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const setStatus = useMutation({
    mutationFn: async (v: { invoiceId: number; status: "issued" | "void" }) => await api.setInvoiceStatus({ orgId, actorId, ...v }),
    onSuccess: refresh,
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });
  const record = useMutation({
    mutationFn: async () => {
      if (!payFor) throw new Error("No invoice selected.");
      return await api.recordPayment({
        orgId, actorId, invoiceId: payFor.id, amount: toMinor(payAmount),
        reference: payRef.trim(), idempotencyKey: payKey || newKey("pay"),
      });
    },
    onSuccess: (r) => {
      setNotice(r.replayed
        ? `Duplicate submission safely replayed — payment #${r.paymentId} already existed, nothing was double-counted. Balance now ${fmtMoney(r.newBalance, state.org.currency)}.`
        : `Payment recorded. New balance: ${fmtMoney(r.newBalance, state.org.currency)}${r.invoiceStatus === "paid" ? " — invoice fully paid" : ""}.`);
      setPayFor(null); setPayAmount(""); setPayRef(""); setPayKey(""); refresh();
    },
    onError: (e) => setErr(e instanceof Error ? e.message : String(e)),
  });

  const draftSubtotal = items.reduce((s, i) => s + (parseInt(i.qty, 10) || 0) * toMinor(i.unitPrice), 0);
  const draftTax = Math.round((draftSubtotal * (parseInt(tax, 10) || 0)) / 100);
  const draftTotal = draftSubtotal + draftTax - toMinor(discount);

  return (
    <div>
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (!client.trim()) { setErr("Invoice client is required."); return; }
            if (items.some((i) => !i.description.trim())) { setErr("Every line item needs a description."); return; }
            setErr(""); create.mutate();
          }}
          className="h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)] p-4"
        >
          <h2 className="text-base font-bold">New invoice</h2>
          {!invoice && <p className="mt-1 text-xs text-[var(--warn)]">Your role cannot create invoices.</p>}
          <div className="mt-3 grid gap-3">
            <div>
              <label htmlFor="inv-client" className="text-xs font-semibold text-[var(--dim)]">Client *</label>
              <input id="inv-client" {...FIELDS.createInvoice.client} className={inputCls} value={client} onChange={(e) => setClient(e.target.value)} disabled={!invoice} />
            </div>
            <div>
              <label htmlFor="inv-project" className="text-xs font-semibold text-[var(--dim)]">Project (optional)</label>
              <select id="inv-project" className={inputCls} value={projectId} onChange={(e) => setProjectId(e.target.value)} disabled={!invoice}>
                <option value="">None</option>
                {state.projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            {items.map((item, idx) => (
              <fieldset key={idx} className="rounded-md border border-[var(--border)] p-2">
                <legend className="px-1 text-xs font-semibold text-[var(--dim)]">Line item {idx + 1}</legend>
                <label className="sr-only" htmlFor={`item-desc-${idx}`}>Description</label>
                <input id={`item-desc-${idx}`} className={inputCls} placeholder="Description"
                  value={item.description} disabled={!invoice}
                  onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))} />
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] font-semibold text-[var(--dim)]" htmlFor={`item-qty-${idx}`}>Qty</label>
                    <input id={`item-qty-${idx}`} type="number" min="1" className={inputCls} value={item.qty} disabled={!invoice}
                      onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, qty: e.target.value } : it)))} />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[var(--dim)]" htmlFor={`item-price-${idx}`}>Unit price ({state.org.currency})</label>
                    <input id={`item-price-${idx}`} type="number" min="0" className={inputCls} value={item.unitPrice} disabled={!invoice}
                      onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, unitPrice: e.target.value } : it)))} />
                  </div>
                </div>
              </fieldset>
            ))}
            <button type="button" className={btnGhost} disabled={!invoice || items.length >= 10}
              onClick={() => setItems([...items, { description: "", qty: "1", unitPrice: "" }])}>
              Add line item
            </button>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="inv-tax" className="text-xs font-semibold text-[var(--dim)]">Tax %</label>
                <input id="inv-tax" type="number" min="0" max="100" className={inputCls} value={tax} onChange={(e) => setTax(e.target.value)} disabled={!invoice} />
              </div>
              <div>
                <label htmlFor="inv-discount" className="text-xs font-semibold text-[var(--dim)]">Discount</label>
                <input id="inv-discount" type="number" min="0" className={inputCls} value={discount} onChange={(e) => setDiscount(e.target.value)} disabled={!invoice} />
              </div>
              <div>
                <label htmlFor="inv-due" className="text-xs font-semibold text-[var(--dim)]">Due date</label>
                <input id="inv-due" type="date" className={inputCls} value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={!invoice} />
              </div>
            </div>
            <p className="rounded-lg border border-[var(--gold)]/60 bg-[var(--gold)]/10 px-3 py-2 text-sm tabular-nums">
              Subtotal {fmtMoney(draftSubtotal, state.org.currency)} · Tax {fmtMoney(draftTax, state.org.currency)} ·{" "}
              <strong>Total {fmtMoney(draftTotal, state.org.currency)}</strong>
            </p>
            {err && <p role="alert" className="text-xs font-medium text-[var(--danger)]">{err}</p>}
            <button type="submit" className={btnPrimary} disabled={!invoice || create.isPending}>
              {create.isPending ? "Saving…" : "Create draft invoice"}
            </button>
          </div>
        </form>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,10,15,0.05),0_12px_32px_-16px_rgba(8,10,15,0.18)]">
          <h2 className="border-b border-[var(--border)] px-4 py-3 text-base font-bold">Invoices ({state.invoices.length})</h2>
          {notice && <p role="status" className="mx-4 mt-3 rounded-lg border border-[var(--ok)]/40 bg-[var(--ok)]/10 px-3 py-2 text-sm font-medium text-[var(--ok)]">{notice}</p>}
          {state.invoices.length === 0 ? (
            <p className="px-4 py-8 text-sm text-[var(--dim)]">No invoices yet. Create a draft, issue it, then record payments against it.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {state.invoices.map((inv) => (
                <li key={inv.id} className="px-4 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold">{inv.number} · {inv.client}</p>
                      <p className="text-xs tabular-nums text-[var(--dim)]">
                        Total {fmtMoney(inv.total, state.org.currency)} · Paid {fmtMoney(inv.paid, state.org.currency)} ·{" "}
                        Balance {fmtMoney(inv.balance, state.org.currency)} · {inv.status}
                        {inv.overdue && <span className="font-bold text-[var(--danger)]"> · OVERDUE (due {inv.dueDate})</span>}
                      </p>
                      {inv.notes && <p className="mt-1 whitespace-pre-line text-xs text-[var(--dim)]">{inv.notes}</p>}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button className={btnGhost} onClick={() => setDocInvoice(inv)}>View document</button>
                      {inv.status === "draft" && (
                        <button className={btnGhost} disabled={!pay || setStatus.isPending}
                          title={!pay ? "Only owner/finance can issue invoices" : "Issue this invoice"}
                          onClick={() => setStatus.mutate({ invoiceId: inv.id, status: "issued" })}>Issue</button>
                      )}
                      {inv.status === "issued" && inv.balance > 0 && (
                        <button className={btnGhost} disabled={!pay}
                          title={!pay ? "Only owner/finance can record payments — sales roles are blocked by design" : "Record a payment"}
                          onClick={() => { setPayFor(inv); setPayAmount(String(inv.balance / 100)); setPayKey(newKey("pay")); }}>
                          Record payment
                        </button>
                      )}
                      {inv.status !== "paid" && inv.status !== "void" && (
                        <button className={btnGhost} disabled={!pay || setStatus.isPending}
                          onClick={() => setStatus.mutate({ invoiceId: inv.id, status: "void" })}>Void</button>
                      )}
                    </div>
                  </div>
                  {payFor?.id === inv.id && (
                    <form
                      className="mt-3 grid gap-2 rounded-lg border border-[var(--accent)] bg-[var(--accent)]/5 p-3 sm:grid-cols-[1fr_1fr_auto]"
                      onSubmit={(e: FormEvent) => { e.preventDefault(); if (!payAmount || toMinor(payAmount) <= 0) { setErr("Enter a payment amount above zero."); return; } setErr(""); record.mutate(); }}
                    >
                      <div>
                        <label htmlFor="pay-amount" className="text-xs font-semibold text-[var(--dim)]">Amount ({state.org.currency}) — partial payments allowed</label>
                        <input id="pay-amount" type="number" min="0" step="0.01" className={inputCls} value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor="pay-ref" className="text-xs font-semibold text-[var(--dim)]">Reference (bank txn, receipt no.)</label>
                        <input id="pay-ref" {...FIELDS.recordPayment.reference} className={inputCls} value={payRef} onChange={(e) => setPayRef(e.target.value)} />
                      </div>
                      <div className="flex items-end gap-2">
                        <button type="submit" className={btnPrimary} disabled={record.isPending}>{record.isPending ? "Recording…" : "Save payment"}</button>
                        <button type="button" className={btnGhost} onClick={() => setPayFor(null)}>Cancel</button>
                      </div>
                      <p className="text-xs text-[var(--dim)] sm:col-span-3">
                        Manual / test-mode recording — no payment gateway is connected. Submitting twice with the same
                        idempotency key replays safely instead of double-counting. Key: <span className="font-mono">{payKey}</span>
                      </p>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
          <h3 className="border-t border-[var(--border)] px-4 py-3 text-sm font-bold">Payment history</h3>
          {state.payments.length === 0 ? (
            <p className="px-4 pb-4 text-sm text-[var(--dim)]">No payments recorded yet — the dashboard's collected figure is the sum of this list, so it reads zero until a real payment is saved.</p>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {state.payments.map((p) => {
                const inv = state.invoices.find((i) => i.id === p.invoiceId);
                return (
                  <li key={p.id} className="flex justify-between px-4 py-2 text-sm">
                    <span>{inv?.number ?? `Invoice #${p.invoiceId}`} · {p.method}{p.reference ? ` · ${p.reference}` : ""}</span>
                    <span className="tabular-nums font-semibold">{fmtMoney(p.amount, state.org.currency)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {docInvoice && (
        <div className="fixed inset-0 z-50 overflow-auto bg-[#080a0f]/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Invoice ${docInvoice.number}`}>
          <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 text-slate-900 shadow-2xl view-enter">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xl font-extrabold" style={{ color: "#00779e" }}>{state.org.name}</p>
                <p className="text-sm text-slate-500">Invoice {docInvoice.number} · {docInvoice.status.toUpperCase()}{docInvoice.overdue ? " · OVERDUE" : ""}</p>
              </div>
              <button className="no-print rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium" onClick={() => setDocInvoice(null)}>Close</button>
            </div>
            <p className="mt-4 text-sm">Billed to: <strong>{docInvoice.client}</strong></p>
            <p className="text-sm text-slate-500">Issued: {docInvoice.issueDate || "— (draft)"} · Due: {docInvoice.dueDate || "—"}</p>
            <table className="mt-4 w-full text-sm">
              <thead>
                <tr className="border-b border-slate-300 text-left">
                  <th className="py-2">Description</th><th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Unit price</th><th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {docInvoice.items.map((i) => (
                  <tr key={i.id} className="border-b border-slate-100">
                    <td className="py-2">{i.description}</td>
                    <td className="py-2 text-right tabular-nums">{i.qty}</td>
                    <td className="py-2 text-right tabular-nums">{fmtMoney(i.unitPrice, state.org.currency)}</td>
                    <td className="py-2 text-right tabular-nums">{fmtMoney(i.qty * i.unitPrice, state.org.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="ml-auto mt-4 w-64 space-y-1 text-sm tabular-nums">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{fmtMoney(docInvoice.subtotal, state.org.currency)}</dd></div>
              <div className="flex justify-between"><dt>Tax ({docInvoice.taxPercent}%)</dt><dd>{fmtMoney(docInvoice.tax, state.org.currency)}</dd></div>
              <div className="flex justify-between"><dt>Discount</dt><dd>−{fmtMoney(docInvoice.discount, state.org.currency)}</dd></div>
              <div className="flex justify-between border-t border-slate-300 pt-1 font-bold"><dt>Total</dt><dd>{fmtMoney(docInvoice.total, state.org.currency)}</dd></div>
              <div className="flex justify-between"><dt>Paid</dt><dd>{fmtMoney(docInvoice.paid, state.org.currency)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Balance due</dt><dd>{fmtMoney(docInvoice.balance, state.org.currency)}</dd></div>
            </dl>
            <p className="mt-6 text-xs text-slate-500">
              These totals are computed from the stored line items, tax and discount on this invoice — the same figures
              the dashboard reconciles against recorded payments.
            </p>
            <button className="no-print mt-3 rounded-md px-4 py-2 text-sm font-semibold text-white" style={{ background: "#00779e" }}
              onClick={() => {
                const rows = docInvoice.items.map((i) =>
                  `<tr><td>${i.description}</td><td style="text-align:right">${i.qty}</td><td style="text-align:right">${fmtMoney(i.unitPrice, state.org.currency)}</td><td style="text-align:right">${fmtMoney(i.qty * i.unitPrice, state.org.currency)}</td></tr>`).join("");
                const html = `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${docInvoice.number}</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#16233f}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}h1{color:#00779e;font-size:20px}</style></head><body><h1>${state.org.name}</h1><p>Invoice ${docInvoice.number} · ${docInvoice.status.toUpperCase()} · Billed to: ${docInvoice.client}</p><p>Issued: ${docInvoice.issueDate || "—"} · Due: ${docInvoice.dueDate || "—"}</p><table><tr><th>Description</th><th style="text-align:right">Qty</th><th style="text-align:right">Unit price</th><th style="text-align:right">Amount</th></tr>${rows}</table><p style="text-align:right">Subtotal: ${fmtMoney(docInvoice.subtotal, state.org.currency)}<br>Tax (${docInvoice.taxPercent}%): ${fmtMoney(docInvoice.tax, state.org.currency)}<br>Discount: −${fmtMoney(docInvoice.discount, state.org.currency)}<br><strong>Total: ${fmtMoney(docInvoice.total, state.org.currency)}</strong><br>Paid: ${fmtMoney(docInvoice.paid, state.org.currency)}<br><strong>Balance due: ${fmtMoney(docInvoice.balance, state.org.currency)}</strong></p></body></html>`;
                const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
                const a = document.createElement("a");
                a.href = url; a.download = `${docInvoice.number}.html`; a.click();
                URL.revokeObjectURL(url);
              }}>
              Download invoice document (.html — open & print to PDF)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
