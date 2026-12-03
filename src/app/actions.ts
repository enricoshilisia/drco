"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getBook, practiceAreas } from "@/lib/content";
import { sendMail } from "@/lib/graph";
import {
  bookOrderAcknowledgmentEmail,
  bookOrderNotificationEmail,
  clientAcknowledgmentEmail,
  firmNotificationEmail,
  newsletterNotificationEmail,
  newsletterWelcomeEmail,
  type BookOrderEmailData,
  type InquiryEmailData,
} from "@/lib/email-templates";
import { rateLimit } from "@/lib/rate-limit";
import { site } from "@/lib/site";

export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  reference?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

const MIN_FILL_MS = 3000; // bots submit instantly

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.email("Please enter a valid email address").max(200),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a phone number we can reach you on")
    .max(30)
    .regex(/^[+\d\s()-]+$/, "Use digits, spaces and + only"),
  practice: z.string().refine((v) => v === "other" || practiceAreas.some((p) => p.slug === v), "Please choose a practice area"),
  preferredContact: z.enum(["Phone", "Email", "WhatsApp"]),
  urgent: z.boolean(),
  message: z.string().trim().min(20, "Please describe your matter in a few sentences").max(5000),
  consent: z.literal(true, "Please confirm you have read the privacy notice"),
  sourcePage: z.string().max(200).optional(),
});

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

function isBot(formData: FormData) {
  if (formData.get("company_website")) return true; // honeypot
  const started = Number(formData.get("started_at"));
  return !started || Date.now() - started < MIN_FILL_MS;
}

function makeReference() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 4).toUpperCase();
  return `DK-${ymd}-${rand}`;
}

// INQUIRY_ROUTES="family-succession:family@firm.co.ke,corporate-commercial:corporate@firm.co.ke"
function routeFor(practice: string) {
  const fallback = process.env.INQUIRY_INBOX || process.env.MS_SENDER_MAILBOX || site.email;
  const routes = Object.fromEntries(
    (process.env.INQUIRY_ROUTES ?? "")
      .split(",")
      .map((pair) => pair.split(":").map((s) => s.trim()))
      .filter(([k, v]) => k && v),
  );
  return routes[practice] ?? fallback;
}

export async function submitInquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  // Silently "succeed" for bots so they don't retry.
  if (isBot(formData)) return { status: "success", reference: "DK-RECEIVED" };

  if (!rateLimit(`inquiry:${await clientIp()}`)) {
    return { status: "error", message: "Too many submissions. Please call us or try again in a few minutes." };
  }

  const parsed = inquirySchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    practice: formData.get("practice"),
    preferredContact: formData.get("preferredContact") ?? "Email",
    urgent: formData.get("urgent") === "on",
    message: formData.get("message"),
    consent: formData.get("consent") === "on",
    sourcePage: formData.get("sourcePage") ?? undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const v = parsed.data;
  const practiceTitle = practiceAreas.find((p) => p.slug === v.practice)?.title ?? "General enquiry";
  const data: InquiryEmailData = {
    reference: makeReference(),
    name: v.name,
    email: v.email,
    phone: v.phone,
    practiceTitle,
    preferredContact: v.preferredContact,
    urgent: v.urgent,
    message: v.message,
    submittedAt: new Date().toLocaleString("en-KE", { timeZone: "Africa/Nairobi", dateStyle: "full", timeStyle: "short" }),
    sourcePage: v.sourcePage || "/contact",
  };

  try {
    // 1) Route to the right inbox, with Reply-To set to the client.
    await sendMail({
      to: [{ address: routeFor(v.practice) }],
      replyTo: [{ address: v.email, name: v.name }],
      subject: `${v.urgent ? "[URGENT] " : ""}New enquiry ${data.reference} · ${practiceTitle} · ${v.name}`,
      html: firmNotificationEmail(data),
      importance: v.urgent ? "high" : "normal",
    });
    // 2) Instant branded acknowledgment to the client.
    await sendMail({
      to: [{ address: v.email, name: v.name }],
      subject: `We've received your enquiry — ref ${data.reference}`,
      html: clientAcknowledgmentEmail(data, site.bookingsUrl),
    });
  } catch (err) {
    console.error("[inquiry] email failed", err);
    return {
      status: "error",
      message: `We couldn't send your enquiry just now. Please call ${site.phone} or email ${site.email}.`,
    };
  }

  return { status: "success", reference: data.reference };
}

const newsletterSchema = z.object({ email: z.email("Please enter a valid email address") });

export async function subscribeNewsletter(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: "success" };
  if (!rateLimit(`news:${await clientIp()}`, 3)) return { status: "error", message: "Please try again later." };

  const parsed = newsletterSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { status: "error", message: "Please enter a valid email address." };

  try {
    await sendMail({
      to: [{ address: process.env.NEWSLETTER_INBOX || process.env.INQUIRY_INBOX || site.email }],
      subject: `New Insights subscriber: ${parsed.data.email}`,
      html: newsletterNotificationEmail(parsed.data.email),
    });
    await sendMail({
      to: [{ address: parsed.data.email }],
      subject: `Subscribed to legal updates from ${site.name}`,
      html: newsletterWelcomeEmail(),
    });
  } catch (err) {
    console.error("[newsletter] email failed", err);
    return { status: "error", message: "Something went wrong. Please try again." };
  }
  return { status: "success", message: "Thank you — you're subscribed." };
}

// ---------------------------------------------------------------------------
// Book orders
//
// Payment is confirmed manually for now: the buyer pays to the Paybill, then
// submits the M-Pesa confirmation code here. Nothing is charged by this action
// and the code is not verified — it is a claim by the buyer, which the firm
// checks against the Paybill statement before dispatching. A Daraja STK push
// can replace that step later without changing the form.
// ---------------------------------------------------------------------------

// M-Pesa confirmation codes are ten alphanumeric characters, e.g. "TFJ4K2M9QX".
const MPESA_CODE = /^[A-Z0-9]{10}$/;

const bookOrderSchema = z
  .object({
    book: z.string().refine((v) => Boolean(getBook(v)), "Please choose a title"),
    name: z.string().trim().min(2, "Please enter your full name").max(120),
    email: z.email("Please enter a valid email address").max(200),
    phone: z.string().trim().min(7, "Please enter a phone number we can reach you on").max(40),
    quantity: z.coerce.number().int().min(1, "Minimum of one copy").max(50, "Please contact us for bulk orders"),
    mpesaCode: z
      .string()
      .trim()
      .toUpperCase()
      .regex(MPESA_CODE, "Enter the 10-character code from your M-Pesa message, e.g. TFJ4K2M9QX"),
    fulfilment: z.enum(["Collect from chambers", "Delivery within Nairobi", "Courier outside Nairobi"]),
    address: z.string().trim().max(500).optional().default(""),
    notes: z.string().trim().max(1000).optional().default(""),
    consent: z.literal(true, "Please confirm you have read the privacy notice"),
  })
  .refine((v) => v.fulfilment === "Collect from chambers" || v.address.length > 5, {
    path: ["address"],
    message: "Please give us a delivery address",
  });

export async function submitBookOrder(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: "success", reference: "DK-RECEIVED" };
  if (!rateLimit(`order:${await clientIp()}`, 5)) {
    return { status: "error", message: "Too many submissions. Please call us or try again in a few minutes." };
  }

  const parsed = bookOrderSchema.safeParse({
    book: formData.get("book"),
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    quantity: formData.get("quantity"),
    mpesaCode: formData.get("mpesaCode"),
    fulfilment: formData.get("fulfilment"),
    address: formData.get("address") ?? "",
    notes: formData.get("notes") ?? "",
    consent: formData.get("consent") === "on",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const v = parsed.data;
  const title = getBook(v.book)!;
  const data: BookOrderEmailData = {
    reference: makeReference(),
    name: v.name,
    email: v.email,
    phone: v.phone,
    bookTitle: title.title,
    quantity: v.quantity,
    totalKes: title.priceKes * v.quantity,
    mpesaCode: v.mpesaCode,
    fulfilment: v.fulfilment,
    address: v.address,
    notes: v.notes,
    submittedAt: new Date().toLocaleString("en-KE", { timeZone: "Africa/Nairobi", dateStyle: "full", timeStyle: "short" }),
  };

  try {
    await sendMail({
      to: [{ address: process.env.ORDERS_INBOX || process.env.INQUIRY_INBOX || site.email }],
      replyTo: [{ address: v.email, name: v.name }],
      subject: `Book order ${data.reference} · ${title.title} ×${v.quantity} · M-Pesa ${v.mpesaCode}`,
      html: bookOrderNotificationEmail(data),
    });
    await sendMail({
      to: [{ address: v.email, name: v.name }],
      subject: `Your order ${data.reference} — ${title.title}`,
      html: bookOrderAcknowledgmentEmail(data),
    });
  } catch (err) {
    console.error("[order] email failed", err);
    return {
      status: "error",
      message: `We couldn't record your order just now. Please call ${site.phone} or email ${site.email} with your M-Pesa code.`,
    };
  }

  return { status: "success", reference: data.reference };
}
