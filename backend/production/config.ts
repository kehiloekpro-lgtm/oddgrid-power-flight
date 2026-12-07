/** Server only. Production entry points; cannot be pointed at Development. */
export const PRODUCTION_URL = "https://izixhjstwfgywbgrnrey.supabase.co";
/** The only browser origins the live cart and checkout accept. */
const ALLOWED_ORIGINS = ["https://oddgrid.co.za", "https://www.oddgrid.co.za"];
export function productionConfiguration(env: (name: string) => string | undefined) {
  if (
    env("SUPABASE_URL") !== PRODUCTION_URL ||
    env("ODDGRID_PRODUCTION_PURCHASING_APPROVED") !== "izixhjstwfgywbgrnrey"
  )
    throw new Error("Production purchasing is disabled");
  const key = env("ODDGRID_PRODUCTION_PUBLISHABLE_KEY");
  const origins = (env("ODDGRID_PRODUCTION_ORIGINS") ?? "").split(",").map((value) => value.trim());
  if (!key || !origins.length || origins.some((origin) => !ALLOWED_ORIGINS.includes(origin)))
    throw new Error("Invalid Production configuration");
  return { url: PRODUCTION_URL, key, origins };
}
/** apikey is a public application key, not guest ownership proof. */
export function productionGateway(
  request: Request,
  config: ReturnType<typeof productionConfiguration>,
): Response | null {
  const origin = request.headers.get("Origin");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    Vary: "Origin",
  };
  if (origin && config.origins.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
  if (origin && !config.origins.includes(origin))
    return new Response(JSON.stringify({ error: "Origin not allowed" }), { status: 403, headers });
  if (request.method !== "OPTIONS" && request.headers.get("apikey") !== config.key)
    return new Response(JSON.stringify({ error: "Application key required" }), {
      status: 401,
      headers,
    });
  return null;
}
