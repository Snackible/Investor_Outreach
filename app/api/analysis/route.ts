import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { currentSession } from "@/lib/auth";

const APPS_SCRIPT_URL =
  process.env.ANALYSIS_APPS_SCRIPT_URL ||
  "https://script.google.com/macros/s/AKfycbxP1prtt_lMb0Vxe6f-L1gbCNEcqiyRwyD8zcGLJSCt5TvTFwiUnzeZy2ea_KdYndfb/exec";

const ACTIONS = new Set(["getFundingHistoryData", "getFundingHistorySheet", "getShareAllotmentStatus", "getInvestorPivotData", "getPostMoneyCapTable"]);

// Open to any origin so other dashboards can read it. No cookies are involved cross-site,
// so those callers authenticate with the ANALYSIS_API_KEY header instead of a login.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-API-Key",
  "Access-Control-Max-Age": "86400",
};

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: CORS });

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

function validKey(req: Request) {
  const key = process.env.ANALYSIS_API_KEY;
  if (!key) return false;
  const given = req.headers.get("x-api-key") ?? req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

// The sheet service is slow, so keep answers for a few minutes and refresh in the background.
const FRESH_MS = 5 * 60 * 1000;
const cache = new Map<string, { at: number; data: unknown; refreshing?: boolean }>();

async function pull(action: string) {
  const res = await fetch(`${APPS_SCRIPT_URL}?action=${action}`, { cache: "no-store", redirect: "follow" });
  if (!res.ok) throw new Error(`Sheet service answered ${res.status}`);
  const data = await res.json();
  cache.set(action, { at: Date.now(), data });
  return data;
}

async function load(action: string, fresh: boolean) {
  const hit = cache.get(action);
  if (hit && !fresh) {
    if (Date.now() - hit.at > FRESH_MS && !hit.refreshing) {
      hit.refreshing = true;
      pull(action).catch(() => {}).finally(() => { hit.refreshing = false; });
    }
    return hit.data;
  }
  return pull(action);
}

export async function GET(req: Request) {
  if (!validKey(req) && !(await currentSession())) return json({ error: "Sign in again." }, 401);
  const url = new URL(req.url);
  const action = url.searchParams.get("action") ?? "";
  if (!ACTIONS.has(action)) return json({ error: "Unknown data set." }, 400);
  try {
    return json(await load(action, url.searchParams.get("fresh") === "1"));
  } catch (err) {
    return json({ error: `Couldn't load the data: ${(err as Error).message}` }, 502);
  }
}
