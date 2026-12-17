import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — OddGrid" },
      { name: "description", content: "How OddGrid handles information provided through product enquiries and quote requests." },
      { property: "og:title", content: "Privacy Policy — OddGrid" },
      { property: "og:description", content: "How OddGrid handles your information." },
      { property: "og:url", content: "/privacy" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: PrivacyPage,
});

const sections = [
  { title: "Information you provide", body: "If you contact OddGrid or prepare a quote request, the information may include your name, company, email address, phone number, delivery destination, requested products and the details you include in your message." },
  { title: "How information is used", body: "Information you choose to send is used to respond to your enquiry, assess product availability, prepare a quote, coordinate an order, arrange fulfilment or address an order-related issue. OddGrid does not use the website's quote form to enrol you in a marketing newsletter." },
  { title: "Quote form submissions", body: "When you submit a quote request through the website, the information you provide, including your name, email address, delivery destination, requested products, quantities and project notes, is transmitted securely to OddGrid through its email service and delivered to sales@oddgrid.com. The website displays a success message only after the email service accepts the message. The quote request is not stored as a customer profile in the website database. A limited submission reference and a hashed network identifier are retained temporarily to prevent duplicate and abusive submissions." },
  { title: "Contact form email handoff", body: "The general contact form prepares a message in your own email application using a mailto link. The website does not transmit contact-form contents by itself. The message is sent only if you choose to send it from your email application. Your email provider will process the message under its own terms and privacy practices." },
  { title: "Quote list on your device", body: "The product quote list is stored in your browser's local storage so it can remain available when you navigate the site or refresh the page. It is transmitted to OddGrid only when you submit the quote form." },
  { title: "Sharing with suppliers and service providers", body: "If you proceed with an order or need assistance with a product issue, relevant information may be shared with the supplier, manufacturer, fulfilment provider or carrier to the extent reasonably necessary to process the order or handle the issue. Information may also be disclosed where required by law." },
  { title: "Retention and your choices", body: "If you have emailed OddGrid, you can contact us to request access to, correction of or deletion of personal information, subject to legal and operational requirements. Email info@oddgrid.com for privacy-related enquiries. Sales and quote enquiries can be sent to sales@oddgrid.com." },
  { title: "Updates", body: "This notice may be updated as website features and business processes change. The version published on this page is the current website notice." },
];

function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-4xl font-semibold">Privacy Policy</h1>
      <p className="mt-4 text-sm text-muted-foreground">This notice explains how OddGrid handles information provided through this website and related customer communications.</p>
      <div className="mt-10 space-y-8">
        {sections.map((s) => <section key={s.title}><h2 className="text-xl font-semibold">{s.title}</h2><p className="mt-2 text-sm text-muted-foreground">{s.body}</p></section>)}
      </div>
    </div>
  );
}
