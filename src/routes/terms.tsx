import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — OddGrid" },
      { name: "description", content: "Terms covering OddGrid enquiries, orders, supplier fulfilment, delivery, warranties and returns." },
      { property: "og:title", content: "Terms & Conditions — OddGrid" },
      { property: "og:description", content: "Orders, delivery, warranties and returns." },
      { property: "og:url", content: "/terms" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: TermsPage,
});

const sections = [
  { title: "About these terms", body: "These terms apply to enquiries and purchases made through OddGrid, operated by K2024600997 (Pty) Ltd trading as OddGrid. OddGrid is an online retailer. Products are fulfilled by the relevant supplier or manufacturer; fulfilment arrangements do not remove any rights or obligations that apply to OddGrid under consumer law." },
  { title: "Product information, prices and orders", body: "Product descriptions, specifications, images, prices and availability are provided in good faith and may be subject to supplier confirmation. An enquiry or quote request is not an accepted order. Before payment is requested, OddGrid will confirm the applicable product, price, availability, delivery arrangements and any material conditions. A contract is formed only when the order is accepted and the agreed payment or other stated order conditions are met. If information changes before acceptance, we will contact you so you can decide whether to proceed." },
  { title: "Supplier fulfilment and delivery", body: "Products are shipped or otherwise fulfilled by the relevant supplier or manufacturer. Dispatch and delivery estimates depend on product availability, destination, carrier and supplier operations. OddGrid will communicate the available estimate before payment or order acceptance. Unless expressly confirmed in writing for a particular order, no fixed dispatch or delivery date is guaranteed. We will provide updates if we become aware of a material delay. Any statutory rights relating to delivery, delay, cancellation or refunds remain unaffected." },
  { title: "Shipping charges, duties and taxes", body: "Any shipping charge that applies will be disclosed before you commit to an order. Where an order crosses an international border, import duties, taxes, customs clearance charges and other destination-country costs will be identified before payment where they can reasonably be determined. Responsibility for any such charges will be stated in the order confirmation." },
  { title: "Returns, cancellations and refunds", body: "Return, cancellation and refund requests are handled under the consumer-protection laws that apply to the customer's location and the transaction. For South African customers, this includes applicable South African law, including the Consumer Protection Act and Electronic Communications and Transactions Act where their requirements apply. For US customers, this includes applicable federal law and the laws of the relevant state and locality. US return rights and seller obligations can differ by state and by transaction; there is no single universal US change-of-mind return period. We will explain the applicable process for the order. Nothing in these terms excludes, restricts or waives a right or remedy that cannot lawfully be excluded, restricted or waived." },
  { title: "Faulty, damaged or incorrect goods", body: "Please contact OddGrid promptly if an item arrives damaged, is incorrect, or appears to have a fault. Include your order details and, where practical, photographs or other relevant information. OddGrid will assess the issue and coordinate with the supplier, manufacturer or carrier as appropriate. This process does not limit any statutory rights or remedies available to you." },
  { title: "Product warranties", body: "Warranty coverage is product-specific. Before purchase, OddGrid will disclose the manufacturer or supplier warranty that applies to the particular product, including its duration, territorial scope, claim process and any stated exclusions that are relevant and lawful. Do not assume that every product carries the same warranty or that a manufacturer's warranty replaces statutory consumer rights." },
  { title: "Use and safety", body: "Customers are responsible for reviewing the product's specifications, instructions, safety information and suitability for their intended use. Electrical, solar and battery equipment must be installed or connected only in accordance with the manufacturer's instructions and applicable local requirements, using suitably qualified persons where required. OddGrid sells products and does not provide installation, maintenance or consulting services unless a separate written agreement expressly says otherwise." },
  { title: "Contact", body: "For sales enquiries and quote requests, email sales@oddgrid.com. For general customer enquiries and support, email info@oddgrid.com. No response-time guarantee is made. We will respond as soon as reasonably practicable." },
];

function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-semibold">Terms & Conditions</h1>
      <p className="mt-4 text-sm text-muted-foreground">These terms are intended to be read together with the product and order information provided to you before purchase. Mandatory consumer rights always take precedence.</p>
      <div className="mt-10 space-y-8">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="text-xl font-semibold">{s.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
