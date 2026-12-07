import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getStoredGuestCartCredentials, refreshGuestCart } from "@/lib/guest-cart";
import { capturePaypalPayment, getPaypalPaymentStatus } from "@/lib/paypal-payment";
import { WHATSAPP_URL } from "@/lib/products";
import { PURCHASING_ENABLED } from "@/lib/supabase-config";

export const Route = createFileRoute("/checkout_/return")({
  head: () => ({
    meta: [{ title: "Payment • OddGrid" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    token:
      typeof search.token === "string" && /^[A-Z0-9-]{1,64}$/.test(search.token)
        ? search.token
        : undefined,
  }),
  component: PaymentReturn,
});

type View =
  | { kind: "working" }
  | { kind: "done"; orderId: string; amount?: string; currency?: string }
  | { kind: "nosession" }
  | { kind: "failed"; message: string };

const POINTER = "oddgrid-paypal-last";

function readPointer(): { payment_id: string } | null {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(POINTER) ?? "null");
    if (
      value &&
      typeof value === "object" &&
      typeof (value as { payment_id?: unknown }).payment_id === "string"
    )
      return { payment_id: (value as { payment_id: string }).payment_id };
  } catch {
    /* ignore malformed state */
  }
  return null;
}

/** Where PayPal sends the buyer after approving. Approval alone is not payment: this page asks the
 * server to capture, and only shows success when the server confirms a captured payment. */
function PaymentReturn() {
  const { token } = Route.useSearch();
  const [view, setView] = useState<View>({ kind: "working" });
  const started = useRef(false);

  function finish(orderId: string, amount?: string, currency?: string) {
    try {
      sessionStorage.removeItem(POINTER);
    } catch {
      /* ignore */
    }
    setView({ kind: "done", orderId, amount, currency });
    void refreshGuestCart();
  }

  async function attemptCapture() {
    const pointer = readPointer();
    const credentials = getStoredGuestCartCredentials();
    if (!pointer || !credentials) {
      setView({ kind: "nosession" });
      return;
    }
    setView({ kind: "working" });
    try {
      const result = await capturePaypalPayment({
        data: { payment_id: pointer.payment_id, guest_token: credentials.guest_token },
      });
      finish(result.order_id, result.amount, result.currency);
    } catch {
      setView({
        kind: "failed",
        message:
          "We could not confirm your payment yet. If you approved it at PayPal, it may still be processing. Please do not pay again.",
      });
    }
  }

  async function checkStatus() {
    const pointer = readPointer();
    const credentials = getStoredGuestCartCredentials();
    if (!pointer || !credentials) {
      setView({ kind: "nosession" });
      return;
    }
    try {
      const status = await getPaypalPaymentStatus({
        data: { payment_id: pointer.payment_id, guest_token: credentials.guest_token },
      });
      if (status.payment_status === "captured" && status.order_id) finish(status.order_id);
      else
        setView({
          kind: "failed",
          message: status.reconciliation_required
            ? "Your payment needs a manual check. Please contact us and quote the reference below."
            : "Your payment has not been completed. You can go back to checkout and try again.",
        });
    } catch {
      setView({
        kind: "failed",
        message: "We could not check the payment right now. Please try again shortly.",
      });
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!PURCHASING_ENABLED) {
      setView({ kind: "nosession" });
      return;
    }
    void attemptCapture();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-semibold">Payment</h1>
      {view.kind === "working" && (
        <p role="status" className="glass my-6 rounded-2xl p-6">
          Confirming your payment with PayPal. Please keep this page open.
        </p>
      )}
      {view.kind === "done" && (
        <div role="status" className="glass my-6 rounded-2xl p-6">
          <h2 className="text-xl font-semibold">Thank you. Your order is placed.</h2>
          <p className="mt-2">
            We have received your payment
            {view.amount && view.currency ? ` of ${view.currency} ${view.amount}` : ""}. Your order
            reference is <strong>{view.orderId.slice(0, 8).toUpperCase()}</strong>.
          </p>
          <p className="mt-2 text-sm">
            We now confirm your order with the supplier and will contact you using the email address
            you gave at checkout. Questions? Message us on{" "}
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="underline">
              WhatsApp
            </a>
            .
          </p>
          <Link to="/" className="mt-4 inline-block text-primary underline">
            Back to the store
          </Link>
        </div>
      )}
      {view.kind === "nosession" && (
        <div role="status" className="glass my-6 rounded-2xl p-6">
          <p>
            We could not find your checkout on this device or browser. If you completed payment at
            PayPal, your order is still being processed and nothing is lost.
          </p>
          {token && (
            <p className="mt-2 text-sm">
              Your PayPal reference: <strong>{token}</strong>. Please send it to us on{" "}
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="underline">
                WhatsApp
              </a>{" "}
              so we can confirm your order.
            </p>
          )}
          <Link to="/cart" className="mt-4 inline-block text-primary underline">
            Back to your cart
          </Link>
        </div>
      )}
      {view.kind === "failed" && (
        <div role="alert" className="glass my-6 rounded-2xl p-6">
          <p>{view.message}</p>
          {token && (
            <p className="mt-2 text-sm">
              Your PayPal reference: <strong>{token}</strong>
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-4">
            <button type="button" className="underline" onClick={() => void checkStatus()}>
              Check payment status
            </button>
            <Link to="/checkout" className="underline">
              Back to checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
