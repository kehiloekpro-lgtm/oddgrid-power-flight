import { createFileRoute } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact OddGrid" },
      { name: "description", content: "Contact OddGrid for product enquiries, quote requests and customer support." },
      { property: "og:title", content: "Contact OddGrid" },
      { property: "og:description", content: "Product enquiries, quote requests and customer support." },
      { property: "og:url", content: "/contact" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-semibold sm:text-5xl">Contact OddGrid</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">Send us your product or order enquiry. Choose the relevant email address below, or use the form to prepare an email in your own email application.</p>
      <div className="mt-12 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <form className="glass grid gap-5 rounded-4xl p-6 sm:p-8" onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const body = [
            `Name: ${data.get("name")}`,
            `Company: ${data.get("company") || "Not provided"}`,
            `Email: ${data.get("email")}`,
            `Phone: ${data.get("phone") || "Not provided"}`,
            `Country / delivery destination: ${data.get("country") || "Not provided"}`,
            "",
            "Enquiry:",
            String(data.get("message") || ""),
          ].join("\n");
          window.location.href = `mailto:info@oddgrid.com?subject=${encodeURIComponent("OddGrid customer enquiry")}&body=${encodeURIComponent(body)}`;
        }}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="name" name="name" label="Full name" placeholder="Your name" />
            <Field id="company" name="company" label="Company (optional)" placeholder="Company name" required={false} />
            <Field id="email" name="email" label="Email address" type="email" placeholder="you@example.com" />
            <Field id="phone" name="phone" label="Phone (optional)" placeholder="Include country code" required={false} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="country">Country / delivery destination</Label>
            <Input id="country" name="country" placeholder="Country" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="message">How can we help?</Label>
            <Textarea id="message" name="message" required rows={6} placeholder="Tell us about the product or order you are enquiring about." />
          </div>
          <Button type="submit" size="lg" className="w-fit"><Mail className="size-4" /> Prepare email</Button>
          <p className="text-xs text-muted-foreground">Your email application will open with the details filled in. Review the message and press Send there; this website does not send the email automatically.</p>
        </form>
        <div className="grid content-start gap-5">
          <InfoCard title="Sales and quote requests"><a href="mailto:sales@oddgrid.com" className="text-primary">sales@oddgrid.com</a></InfoCard>
          <InfoCard title="General enquiries and customer support"><a href="mailto:info@oddgrid.com" className="text-primary">info@oddgrid.com</a></InfoCard>
          <p className="text-sm text-muted-foreground">OddGrid operates online. Product fulfilment is handled by the relevant supplier or manufacturer. Availability and delivery estimates are confirmed for each order.</p>
        </div>
      </div>
    </div>
  );
}

function Field({ id, name, label, placeholder, type = "text", required = true }: {
  id: string; name: string; label: string; placeholder: string; type?: string; required?: boolean;
}) {
  return <div className="grid gap-2"><Label htmlFor={id}>{label}</Label><Input id={id} name={name} type={type} placeholder={placeholder} required={required} /></div>;
}

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="glass flex gap-4 rounded-3xl p-5"><span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/25"><Mail className="size-5" /></span><div className="min-w-0"><p className="font-semibold">{title}</p><p className="mt-1 text-sm text-muted-foreground">{children}</p></div></div>;
}
