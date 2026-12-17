import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuote } from "@/lib/quote-store";

const MAILBOX_FUNCTION_URL = "https://irazrxjnztcxdqnpasua.supabase.co/functions/v1/oddgrid-quote-submit";
const MAILBOX_PUBLISHABLE_KEY = "sb_publishable_AywcjF4i8psf_sq_h3XLYQ_CVGUFfjD";

export const Route = createFileRoute("/quote")({
  head: () => ({
    meta: [
      { title: "Request a Quote — OddGrid" },
      { name: "description", content: "Send OddGrid your equipment list and project details to request pricing." },
      { property: "og:title", content: "Request a Quote — OddGrid" },
      { property: "og:description", content: "Send your equipment list to OddGrid for pricing and availability." },
      { property: "og:url", content: "/quote" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/quote" }],
  }),
  component: QuotePage,
});

function QuotePage() {
  const { items, remove, clear } = useQuote();
  const [submitting, setSubmitting] = useState(false);
  const [submissionState, setSubmissionState] = useState<"idle" | "success" | "error">("idle");
  const [submissionMessage, setSubmissionMessage] = useState("");
  const requestId = useRef<string | null>(null);

  async function submitQuote(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (items.length === 0) {
      setSubmissionState("error");
      setSubmissionMessage("Add at least one product to your quote list before submitting.");
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    requestId.current ??= crypto.randomUUID();
    setSubmitting(true);
    setSubmissionState("idle");
    setSubmissionMessage("");

    try {
      const response = await fetch(MAILBOX_FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: MAILBOX_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          requestId: requestId.current,
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          country: String(data.get("country") ?? ""),
          notes: String(data.get("notes") ?? ""),
          website: String(data.get("website") ?? ""),
          items: items.map((item) => ({ name: item.name, quantity: item.qty })),
        }),
      });

      const result = await response.json().catch(() => null) as { success?: boolean; error?: string } | null;
      if (!response.ok || !result?.success) {
        if (response.status === 429) throw new Error("Too many quote requests have been submitted from this connection. Please wait a few minutes and try again.");
        throw new Error(result?.error || "We could not submit your quote request. Please try again.");
      }

      requestId.current = null;
      setSubmissionState("success");
      setSubmissionMessage("Your quote request has been sent to OddGrid's sales team. We will respond as soon as reasonably practicable.");
    } catch (error) {
      setSubmissionState("error");
      setSubmissionMessage(error instanceof Error ? error.message : "We could not submit your quote request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">Request a quote</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">Add products to your list and send the details to OddGrid. We will confirm product availability, pricing and delivery arrangements before an order proceeds.</p>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="glass rounded-4xl p-6 sm:p-8">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <h2 className="truncate text-xl font-semibold">Your list</h2>
            {items.length > 0 && <Button variant="ghost" size="sm" onClick={clear} className="shrink-0">Clear</Button>}
          </div>
          {items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-muted-foreground">Your quote list is empty.</p>
              <div className="mt-5 flex justify-center gap-2">
                <Button asChild variant="outline" size="sm"><Link to="/sub-zero">Browse refrigeration</Link></Button>
                <Button asChild variant="outline" size="sm"><Link to="/solar-hvac">Browse air-cons</Link></Button>
              </div>
            </div>
          ) : (
            <ul className="mt-6 space-y-3">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-border px-4 py-3">
                  <Link to="/products/$productId" params={{ productId: item.id }} className="min-w-0 flex-1 truncate text-sm hover:text-primary">{item.name}</Link>
                  <span className="shrink-0 text-sm text-muted-foreground">×{item.qty}</span>
                  <button onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`} className="shrink-0 text-muted-foreground transition-colors hover:text-destructive"><Trash2 className="size-4" /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <form className="glass grid gap-5 rounded-4xl p-6 sm:p-8" onSubmit={submitQuote}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2"><Label htmlFor="q-name">Full name</Label><Input id="q-name" name="name" required maxLength={120} placeholder="Your name" /></div>
            <div className="grid gap-2"><Label htmlFor="q-email">Email</Label><Input id="q-email" name="email" type="email" required maxLength={254} placeholder="you@example.com" /></div>
          </div>
          <div className="grid gap-2"><Label htmlFor="q-country">Country / delivery destination</Label><Input id="q-country" name="country" maxLength={100} placeholder="Country" /></div>
          <div className="grid gap-2"><Label htmlFor="q-notes">Project notes</Label><Textarea id="q-notes" name="notes" rows={6} maxLength={2000} placeholder="Intended use, required quantities, delivery location and any important details." /></div>
          <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
            <Label htmlFor="q-website">Leave this field empty</Label>
            <Input id="q-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          {submissionState !== "idle" && (
            <div role={submissionState === "success" ? "status" : "alert"} className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${submissionState === "success" ? "border-emerald-500/30 bg-emerald-500/5 text-foreground" : "border-destructive/30 bg-destructive/5 text-foreground"}`}>
              {submissionState === "success" ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <AlertCircle className="mt-0.5 size-4 shrink-0" />}
              <span>{submissionMessage}</span>
            </div>
          )}
          <div className="grid gap-3">
            <Button type="submit" size="lg" className="w-fit" disabled={submitting || submissionState === "success"}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {submitting ? "Submitting quote…" : "Submit Quote"}
            </Button>
            <p className="text-xs text-muted-foreground">Your request is sent securely to OddGrid's sales team at sales@oddgrid.com. You do not need to open an email application. We display confirmation only after the email service accepts the request.</p>
          </div>
        </form>
      </div>
    </div>
  );
}
