import { test } from "node:test";
import assert from "node:assert/strict";
import { moduleUrl } from "./purchasing-modules.mjs";
const { productionConfiguration, productionGateway } = await import(
  moduleUrl("backend/production/config.ts")
);
const valid = {
  SUPABASE_URL: "https://izixhjstwfgywbgrnrey.supabase.co",
  ODDGRID_PRODUCTION_PURCHASING_APPROVED: "izixhjstwfgywbgrnrey",
  ODDGRID_PRODUCTION_PUBLISHABLE_KEY: "test-public-key",
  ODDGRID_PRODUCTION_ORIGINS: "https://oddgrid.co.za,https://www.oddgrid.co.za",
};
const config = (value) => productionConfiguration((name) => value[name]);
test("Production entry rejects Development, absent approval, wildcard, preview and local origins", () => {
  for (const patch of [
    { SUPABASE_URL: "https://ogbnpvroaafgpnlxeftw.supabase.co" },
    { ODDGRID_PRODUCTION_PURCHASING_APPROVED: "" },
    { ODDGRID_PRODUCTION_PURCHASING_APPROVED: "ogbnpvroaafgpnlxeftw" },
    { ODDGRID_PRODUCTION_ORIGINS: "*" },
    { ODDGRID_PRODUCTION_ORIGINS: "http://localhost:8080" },
    { ODDGRID_PRODUCTION_ORIGINS: "https://preview.oddgrid.co.za" },
    { ODDGRID_PRODUCTION_ORIGINS: "https://oddgrid.co.za," },
    { ODDGRID_PRODUCTION_ORIGINS: "https://oddgrid.co.za/path" },
    { ODDGRID_PRODUCTION_PUBLISHABLE_KEY: "" },
  ])
    assert.throws(() => config({ ...valid, ...patch }));
  assert.deepEqual(config(valid).origins, ["https://oddgrid.co.za", "https://www.oddgrid.co.za"]);
});
test("Production gateway rejects unexpected origins and missing keys; allows preflight", () => {
  const c = config(valid),
    request = (origin, method = "POST", key = "test-public-key") =>
      new Request("https://isolated.test", { method, headers: { Origin: origin, apikey: key } });
  assert.equal(productionGateway(request("https://evil.test"), c).status, 403);
  assert.equal(productionGateway(request("https://preview.oddgrid.co.za"), c).status, 403);
  assert.equal(productionGateway(request("https://oddgrid.co.za", "POST", ""), c).status, 401);
  assert.equal(productionGateway(request("https://oddgrid.co.za"), c), null);
  assert.equal(productionGateway(request("https://oddgrid.co.za", "OPTIONS", ""), c), null);
});
