import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuote } from "@/lib/quote-store";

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
        <form className="glass grid gap-5 rounded-4xl p-6 sm:p-8" onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const productList = items.length ? items.map((item) => `- ${item.name} (quantity: ${item.qty})`).join("\n") : "No products selected yet.";
          const body = [
            `Name: ${data.get("name")}`,
            `Email: ${data.get("email")}`,
            `Country / delivery destination: ${data.get("country") || "Not provided"}`,
            "",
            "Requested products:",
            productList,
            "",
            "Project notes:",
            String(data.get("notes") || "None provided"),
          ].join("\n");
          window.location.href = `mailto:sales@oddgrid.com?subject=${encodeURIComponent("OddGrid quote request")}&body=${encodeURIComponent(body)}`;
        }}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2"><Label htmlFor="q-name">Full name</Label><Input id="q-name" name="name" required placeholder="Your name" /></div>
            <div className="grid gap-2"><Label htmlFor="q-email">Email</Label><Input id="q-email" name="email" type="email" required placeholder="you@example.com" /></div>
          </div>
          <div className="grid gap-2"><Label htmlFor="q-country">Country / delivery destination</Label><Input id="q-country" name="country" placeholder="Country" /></div>
          <div className="grid gap-2"><Label htmlFor="q-notes">Project notes</Label><Textarea id="q-notes" name="notes" rows={6} placeholder="Intended use, required quantities, delivery location and any important details." /></div>
          <div className="grid gap-3">
            <Button type="submit" size="lg" className="w-fit"><Mail className="size-4" /> Prepare quote email</Button>
            <p className="text-xs text-muted-foreground">Your email application will open with your quote request filled in. Review it and press Send there. The website does not submit the request automatically, and your quote list will remain saved until you clear it.</p>
          </div>
        </form>
      </div>
    </div>
  );
}
