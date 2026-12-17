import { Link } from "@tanstack/react-router";
import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-surface/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/30"><Zap className="size-5" /></span>
            <span className="text-lg font-semibold">OddGrid</span>
          </Link>
          <p className="max-w-sm text-sm text-muted-foreground">An online retailer of solar refrigeration, portable cooling, backup power and related off-grid equipment. Products are fulfilled by the relevant supplier or manufacturer.</p>
          <div className="grid gap-2 text-sm">
            <a href="mailto:sales@oddgrid.com" className="text-muted-foreground hover:text-foreground">sales@oddgrid.com</a>
            <a href="mailto:info@oddgrid.com" className="text-muted-foreground hover:text-foreground">info@oddgrid.com</a>
          </div>
        </div>
        <FooterColumn title="Categories" links={[
          { label: "Sub-zero", to: "/sub-zero" },
          { label: "Solar HVAC", to: "/solar-hvac" },
          { label: "Back-up power", to: "/back-up-power" },
          { label: "Hybrid Inverters", to: "/hybrid-inverters" },
          { label: "Request Quote", to: "/quote" },
        ]} />
        <FooterColumn title="Company" links={[
          { label: "About", to: "/about" },
          { label: "Contact", to: "/contact" },
        ]} />
        <FooterColumn title="Legal" links={[
          { label: "Terms", to: "/terms" },
          { label: "Privacy Policy", to: "/privacy" },
        ]} />
      </div>
      <div className="border-t border-border py-6 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} K2024600997 (Pty) Ltd t/a OddGrid. All rights reserved.</div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold tracking-[0.16em] uppercase">{title}</h4>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => <li key={l.to}><Link to={l.to} className="text-sm text-muted-foreground transition-colors hover:text-foreground">{l.label}</Link></li>)}
      </ul>
    </div>
  );
}
