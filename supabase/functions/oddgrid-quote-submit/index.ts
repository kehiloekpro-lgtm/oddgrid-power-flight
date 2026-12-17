import postgres from "npm:postgres@3.4.7";

const ALLOWED_ORIGINS = new Set([
  "https://oddgrid.co.za",
  "https://www.oddgrid.co.za",
]);
const VAULT_NAME = "oddgrid_zoho_oauth";
const SALES_RECIPIENT = "sales@oddgrid.com";
const MAX_BODY_BYTES = 12_000;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function responseJson(data: Record<string, unknown>, status: number, origin: string | null) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return new Response(JSON.stringify(data), { status, headers });
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, max) : "";
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

async function sha256(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function reserveRequest(db: ReturnType<typeof postgres>, requestId: string, ipHash: string) {
  return await db.begin(async (tx) => {
    await tx.unsafe("select pg_advisory_xact_lock(hashtext($1))", [ipHash]);
    const existing = await tx.unsafe(
      "select status, created_at, updated_at from private.oddgrid_quote_requests where request_id = $1 for update",
      [requestId],
    );
    if (existing.length) {
      const status = String(existing[0].status);
      if (status === "sent") return "sent";
      if (status === "pending") {
        const updatedAt = new Date(String(existing[0].updated_at)).getTime();
        if (Date.now() - updatedAt < 180_000) return "pending";
        await tx.unsafe(
          "update private.oddgrid_quote_requests set status = 'failed', updated_at = now() where request_id = $1",
          [requestId],
        );
      }
    } else {
      const recent = await tx.unsafe(
        "select count(*)::int as total from private.oddgrid_quote_requests where ip_hash = $1 and created_at > now() - interval '10 minutes'",
        [ipHash],
      );
      if (Number(recent[0]?.total ?? 0) >= 3) return "limited";
      await tx.unsafe(
        "insert into private.oddgrid_quote_requests (request_id, ip_hash, status) values ($1, $2, 'pending')",
        [requestId, ipHash],
      );
    }
    if (existing.length) {
      await tx.unsafe(
        "update private.oddgrid_quote_requests set status = 'pending', updated_at = now() where request_id = $1",
        [requestId],
      );
    }
    await tx.unsafe("delete from private.oddgrid_quote_requests where created_at < now() - interval '30 days'");
    return "allowed";
  });
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  if (!origin || !ALLOWED_ORIGINS.has(origin)) return responseJson({ error: "Origin not allowed" }, 403, null);
  if (request.method === "OPTIONS") return responseJson({}, 204, origin);
  if (request.method !== "POST") return responseJson({ error: "Method not allowed" }, 405, origin);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return responseJson({ error: "JSON request required" }, 415, origin);
  }

  let body: Record<string, unknown>;
  try {
    const reader = request.body?.getReader();
    if (!reader) return responseJson({ error: "Request body required" }, 400, origin);
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_BODY_BYTES) {
        await reader.cancel();
        return responseJson({ error: "Request is too large" }, 413, origin);
      }
      chunks.push(value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return responseJson({ error: "Invalid request" }, 400, origin);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return responseJson({ error: "Invalid request body" }, 400, origin);
  }

  // Quietly discard automated honeypot submissions without sending email.
  if (cleanText(body.website, 200)) return responseJson({ success: true }, 200, origin);

  const requestId = body.requestId;
  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 254).toLowerCase();
  const country = cleanText(body.country, 100);
  const notes = cleanText(body.notes, 2000);
  const items = Array.isArray(body.items) ? body.items : [];

  if (!isUuid(requestId)) return responseJson({ error: "Invalid request identifier" }, 400, origin);
  if (name.length < 2) return responseJson({ error: "Enter your name" }, 400, origin);
  if (!EMAIL_PATTERN.test(email)) return responseJson({ error: "Enter a valid email address" }, 400, origin);
  if (items.length < 1 || items.length > 30) return responseJson({ error: "Add between 1 and 30 products to your quote list" }, 400, origin);

  const normalizedItems: { name: string; quantity: number }[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") return responseJson({ error: "Invalid product list" }, 400, origin);
    const productName = cleanText((item as Record<string, unknown>).name, 160);
    const quantity = (item as Record<string, unknown>).quantity;
    if (!productName || !Number.isSafeInteger(quantity) || Number(quantity) < 1 || Number(quantity) > 100) {
      return responseJson({ error: "Invalid product or quantity" }, 400, origin);
    }
    normalizedItems.push({ name: productName, quantity: Number(quantity) });
  }

  const dbUrl = Deno.env.get("SUPABASE_DB_URL");
  const clientId = Deno.env.get("ZOHO_CLIENT_ID");
  const clientSecret = Deno.env.get("ZOHO_CLIENT_SECRET");
  if (!dbUrl || !clientId || !clientSecret) {
    return responseJson({ error: "Quote submission is temporarily unavailable" }, 503, origin);
  }

  const rawIp = request.headers.get("cf-connecting-ip")
    ?? request.headers.get("x-real-ip")
    ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? "unknown";
  const ipHash = await sha256(rawIp + "|" + clientSecret);
  const db = postgres(dbUrl, { max: 1, prepare: false, connect_timeout: 10 });

  try {
    const reservation = String(await reserveRequest(db, requestId, ipHash));
    if (reservation === "sent") return responseJson({ success: true, duplicate: true }, 200, origin);
    if (reservation === "pending") return responseJson({ error: "This quote request is already being processed. Please wait a moment." }, 409, origin);
    if (reservation === "limited") return responseJson({ error: "Too many quote requests. Please wait a few minutes and try again." }, 429, origin);

    const secrets = await db.unsafe(
      "select decrypted_secret from vault.decrypted_secrets where name = $1 limit 1",
      [VAULT_NAME],
    );
    if (!secrets.length) throw new Error("mailbox_not_authorized");
    const vaultRecord = JSON.parse(String(secrets[0].decrypted_secret)) as Record<string, unknown>;
    if (
      vaultRecord.provider !== "zoho_mail"
      || typeof vaultRecord.refresh_token !== "string"
      || typeof vaultRecord.account_id !== "string"
      || typeof vaultRecord.primary_email !== "string"
      || typeof vaultRecord.mail_api_base !== "string"
      || typeof vaultRecord.accounts_server !== "string"
    ) throw new Error("mailbox_configuration_invalid");

    const accountsServer = String(vaultRecord.accounts_server);
    const mailApiBase = String(vaultRecord.mail_api_base);
    if (accountsServer !== "https://accounts.zoho.com" || mailApiBase !== "https://mail.zoho.com") {
      throw new Error("mailbox_datacenter_not_supported");
    }

    const tokenResponse = await fetch(accountsServer + "/oauth/v2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: String(vaultRecord.refresh_token),
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!tokenResponse.ok) throw new Error("zoho_token_refresh_failed");
    const tokenPayload = await tokenResponse.json();
    if (typeof tokenPayload.access_token !== "string") throw new Error("zoho_access_token_missing");

    const lines = [
      "New quote request submitted through oddgrid.co.za",
      "",
      "Customer details",
      "Name: " + name,
      "Email: " + email,
      "Country / delivery destination: " + (country || "Not provided"),
      "",
      "Requested products",
      ...normalizedItems.map((item) => "- " + item.name + " (quantity: " + item.quantity + ")"),
      "",
      "Project notes",
      notes || "None provided",
      "",
      "Submission reference: " + requestId,
      "Reply to the customer at the email address shown above.",
    ];
    const sendResponse = await fetch(
      mailApiBase + "/api/accounts/" + encodeURIComponent(String(vaultRecord.account_id)) + "/messages",
      {
        method: "POST",
        headers: {
          "Authorization": "Zoho-oauthtoken " + tokenPayload.access_token,
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          fromAddress: String(vaultRecord.primary_email),
          toAddress: SALES_RECIPIENT,
          subject: "OddGrid quote request — " + name,
          content: lines.join("\n"),
          mailFormat: "plaintext",
          askReceipt: "no",
        }),
        signal: AbortSignal.timeout(20000),
      },
    );
    const sendPayload = await sendResponse.json().catch(() => null);
    if (!sendResponse.ok || Number(sendPayload?.status?.code) !== 200) {
      throw new Error("zoho_send_failed");
    }

    await db.unsafe(
      "update private.oddgrid_quote_requests set status = 'sent', updated_at = now() where request_id = $1",
      [requestId],
    );
    return responseJson({ success: true, requestId }, 200, origin);
  } catch {
    try {
      await db.unsafe(
        "update private.oddgrid_quote_requests set status = 'failed', updated_at = now() where request_id = $1 and status = 'pending'",
        [requestId],
      );
    } catch {
      // Do not expose database or provider details to the public client.
    }
    return responseJson({ error: "We could not send your quote request. Please try again shortly." }, 502, origin);
  } finally {
    await db.end({ timeout: 5 }).catch(() => undefined);
  }
});
