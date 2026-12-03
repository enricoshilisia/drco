"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { submitBookOrder, type FormState } from "@/app/actions";
import type { Book } from "@/lib/content";
import { site } from "@/lib/site";

const initial: FormState = { status: "idle" };

const FULFILMENT = ["Collect from chambers", "Delivery within Nairobi", "Courier outside Nairobi"] as const;

function FieldError({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1.5 text-[13px] text-red-700">{errors[0]}</p>;
}

const money = (kes: number) => `KES ${kes.toLocaleString("en-KE")}`;

export function BookOrderForm({ book }: { book: Book }) {
  const [state, action, pending] = useActionState(submitBookOrder, initial);
  const [startedAt] = useState(() => Date.now());
  const [consented, setConsented] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [fulfilment, setFulfilment] = useState<string>(FULFILMENT[0]);
  const fe = state.fieldErrors ?? {};
  const total = book.priceKes * (Number.isFinite(quantity) && quantity > 0 ? quantity : 1);

  if (state.status === "success") {
    return (
      <div role="status" className="rounded-[3px] border border-gold-500 bg-white p-8">
        <p className="eyebrow text-gold-700">Order received</p>
        <h3 className="mt-3 text-2xl text-navy-900">Thank you. We&rsquo;ll confirm your payment shortly.</h3>
        {state.reference && state.reference !== "DK-RECEIVED" && (
          <p className="mt-4 text-stone">
            Your reference is <strong className="font-semibold text-navy-900">{state.reference}</strong>. We will match your M-Pesa code
            against our statement and contact you within one business day to arrange your copy. A confirmation has been sent to your email.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {/* Step 1 — pay */}
      <div className="rounded-[3px] border border-line bg-white">
        <div className="flex items-center gap-3 border-b border-line px-6 py-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[13px] font-semibold text-ivory">
            1
          </span>
          <h3 className="text-lg text-navy-900">Pay by M-Pesa</h3>
        </div>
        <div className="px-6 py-6">
          <ol className="grid gap-3 text-[15px] leading-[1.7] text-ink-soft">
            <li>
              Open M-Pesa, choose <strong className="font-medium text-navy-900">Lipa na M-Pesa</strong>, then{" "}
              <strong className="font-medium text-navy-900">Pay Bill</strong>.
            </li>
            <li className="grid gap-2 sm:grid-cols-2">
              <span className="flex flex-col gap-1 rounded-[3px] bg-sand px-4 py-3">
                <span className="text-xs tracking-[0.08em] text-stone-light uppercase">Business no.</span>
                <span className="font-mono text-xl tracking-[0.08em] text-navy-900">{site.mpesa.paybill}</span>
              </span>
              <span className="flex flex-col gap-1 rounded-[3px] bg-sand px-4 py-3">
                <span className="text-xs tracking-[0.08em] text-stone-light uppercase">Account no.</span>
                <span className="font-mono text-xl tracking-[0.08em] text-navy-900">{site.mpesa.accountRef}</span>
              </span>
            </li>
            <li>
              Enter the amount: <strong className="font-medium text-navy-900">{money(total)}</strong>
              {quantity > 1 && <span className="text-stone-light"> ({quantity} copies)</span>}
            </li>
            <li>
              You will receive an M-Pesa SMS with a confirmation code such as{" "}
              <span className="font-mono text-navy-900">TFJ4K2M9QX</span>. Enter that code below.
            </li>
          </ol>
          {!site.mpesa.configured && (
            <p className="mt-5 rounded-[3px] border border-gold-500 bg-parchment px-4 py-3 text-[13px] leading-relaxed text-ink-soft">
              <strong className="font-semibold">Note for the firm:</strong> the Paybill above is a placeholder. Replace it in{" "}
              <code className="font-mono">src/lib/site.ts</code> before taking real orders.
            </p>
          )}
        </div>
      </div>

      {/* Step 2 — confirm */}
      <form action={action} noValidate className="rounded-[3px] border border-line bg-white">
        <div className="flex items-center gap-3 border-b border-line px-6 py-4">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy-900 text-[13px] font-semibold text-ivory">
            2
          </span>
          <h3 className="text-lg text-navy-900">Confirm your order</h3>
        </div>

        <div className="grid gap-5 px-6 py-6 sm:px-8">
          {/* Spam protection: hidden honeypot + time trap */}
          <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
            <label>
              Leave this empty
              <input type="text" name="company_website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <input type="hidden" name="started_at" value={startedAt} />
          <input type="hidden" name="book" value={book.slug} />

          <div>
            <label htmlFor="mpesaCode" className="mb-1.5 block text-sm font-medium text-ink-soft">
              M-Pesa confirmation code
            </label>
            <input
              id="mpesaCode"
              name="mpesaCode"
              required
              maxLength={10}
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="TFJ4K2M9QX"
              className="field font-mono tracking-[0.12em] uppercase"
              aria-invalid={!!fe.mpesaCode}
              aria-describedby="mpesa-hint"
            />
            <p id="mpesa-hint" className="mt-1.5 text-[13px] text-stone-light">
              The ten-character code at the start of the M-Pesa SMS.
            </p>
            <FieldError errors={fe.mpesaCode} />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink-soft">
                Full name
              </label>
              <input id="name" name="name" autoComplete="name" required className="field" aria-invalid={!!fe.name} />
              <FieldError errors={fe.name} />
            </div>
            <div className="min-w-0">
              <label htmlFor="quantity" className="mb-1.5 block text-sm font-medium text-ink-soft">
                Copies
              </label>
              <input
                id="quantity"
                name="quantity"
                type="number"
                min={1}
                max={50}
                value={quantity}
                onChange={(e) => setQuantity(e.target.valueAsNumber)}
                required
                className="field"
                aria-invalid={!!fe.quantity}
              />
              <FieldError errors={fe.quantity} />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink-soft">
                Email
              </label>
              <input id="email" name="email" type="email" autoComplete="email" required className="field" aria-invalid={!!fe.email} />
              <FieldError errors={fe.email} />
            </div>
            <div className="min-w-0">
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-ink-soft">
                Phone
              </label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" required className="field" aria-invalid={!!fe.phone} />
              <FieldError errors={fe.phone} />
            </div>
          </div>

          <div>
            <label htmlFor="fulfilment" className="mb-1.5 block text-sm font-medium text-ink-soft">
              How would you like to receive it?
            </label>
            <select
              id="fulfilment"
              name="fulfilment"
              className="field"
              value={fulfilment}
              onChange={(e) => setFulfilment(e.target.value)}
            >
              {FULFILMENT.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          {fulfilment !== "Collect from chambers" && (
            <div>
              <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-ink-soft">
                Delivery address
              </label>
              <textarea id="address" name="address" rows={3} className="field" aria-invalid={!!fe.address} />
              <FieldError errors={fe.address} />
            </div>
          )}

          <div>
            <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-ink-soft">
              Anything else? <span className="text-stone-light">(optional)</span>
            </label>
            <textarea id="notes" name="notes" rows={2} className="field" placeholder="A dedication, an invoice in a company name…" />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
            <span className="text-sm text-stone">Total</span>
            <span className="font-serif text-2xl text-navy-900">{money(total)}</span>
          </div>

          <label className="flex items-start gap-3 text-[14px] leading-relaxed text-ink-soft">
            <input
              type="checkbox"
              name="consent"
              required
              checked={consented}
              onChange={(e) => setConsented(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-gold-600 sm:size-4"
            />
            <span>
              I agree to my details being used to process this order, as described in the{" "}
              <Link href="/privacy" className="text-gold-700 underline underline-offset-2 hover:text-gold-600">
                privacy notice
              </Link>
              .
            </span>
          </label>
          <FieldError errors={fe.consent} />

          {state.status === "error" && state.message && (
            <p role="alert" className="rounded-[3px] border border-red-300 bg-red-50 px-4 py-3 text-[14px] text-red-800">
              {state.message}
            </p>
          )}

          <div>
            <button type="submit" disabled={pending || !consented} className="btn-gold w-full disabled:opacity-50" aria-describedby="consent-hint">
              {pending ? "Submitting…" : "Submit order"}
            </button>
            {!consented && (
              <p id="consent-hint" className="mt-2 text-[13px] text-stone-light">
                Tick the box above to enable this button.
              </p>
            )}
          </div>

          <p className="text-[13px] leading-relaxed text-stone-light">
            Submitting this form does not charge you. It tells us which payment is yours so we can match it to your order.
          </p>
        </div>
      </form>
    </div>
  );
}
