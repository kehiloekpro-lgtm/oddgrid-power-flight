import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/Reveal";
import heroImg from "@/assets/hero.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About OddGrid — Off-grid Cooling & Power" },
      { name: "description", content: "OddGrid is an online retailer of solar refrigeration, portable cooling and backup power products." },
      { property: "og:title", content: "About OddGrid" },
      { property: "og:description", content: "Online retail for off-grid cooling and backup power equipment." },
      { property: "og:url", content: "/about" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

const principles = [
  { title: "A focused catalogue", copy: "We focus on solar refrigeration, portable cooling, backup power and related off-grid equipment." },
  { title: "Supplier fulfilment", copy: "Products are supplied and fulfilled through the relevant supplier or manufacturer. Availability and delivery estimates are confirmed for each order." },
  { title: "Clear product terms", copy: "Product-specific specifications, pricing, delivery arrangements and available warranty information are confirmed before an order proceeds." },
  { title: "A point of contact", copy: "OddGrid remains the customer's point of contact for sales enquiries and for coordinating order or product issues with the relevant supplier." },
];

function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <h1 className="text-4xl font-semibold sm:text-5xl">Practical technology for <span className="text-gradient">greater independence</span>.</h1>
          <p className="mt-6 text-muted-foreground">OddGrid is an online retailer focused on equipment that helps homes, businesses and people operating off-grid manage cooling and access to power. Our catalogue includes solar refrigeration, portable cooling, portable power stations and related equipment.</p>
          <p className="mt-4 text-muted-foreground">We operate a supplier-fulfilled retail model. That means the relevant supplier or manufacturer handles product fulfilment, while OddGrid manages the customer-facing enquiry and sales process and helps coordinate order-related issues. We confirm availability, delivery estimates and product-specific warranty information before an order proceeds.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg"><Link to="/quote">Request a quote</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/contact">Contact OddGrid</Link></Button>
          </div>
        </div>
        <Reveal>
          <img src={heroImg} alt="Solar refrigeration and portable cooling equipment" loading="lazy" width={1920} height={1088} className="shadow-card w-full rounded-4xl object-cover" />
        </Reveal>
      </div>
      <div className="mt-20 grid gap-5 sm:grid-cols-2">
        {principles.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.06}>
            <div className="glass h-full rounded-3xl p-6">
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.copy}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
