import { NextResponse } from "next/server";
import { currentSession } from "@/lib/auth";

const APPS_SCRIPT_URL =
  process.env.ANALYSIS_APPS_SCRIPT_URL ||
  "https://script.google.com/macros/s/AKfycbxP1prtt_lMb0Vxe6f-L1gbCNEcqiyRwyD8zcGLJSCt5TvTFwiUnzeZy2ea_KdYndfb/exec";

const ACTIONS = new Set(["getFundingHistoryData", "getFundingHistorySheet", "getShareAllotmentStatus", "getInvestorPivotData", "getPostMoneyCapTable"]);

/** Cap table and funding data for the Analysis page, fetched server-side so it sits behind the hub login. */
export async function GET(req: Request) {
  if (!(await currentSession())) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  const action = new URL(req.url).searchParams.get("action") ?? "";
  if (!ACTIONS.has(action)) return NextResponse.json({ error: "Unknown data set." }, { status: 400 });
  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?action=${action}`, { cache: "no-store", redirect: "follow" });
    if (!res.ok) throw new Error(`Sheet service answered ${res.status}`);
    return NextResponse.json(await res.json());
  } catch (err) {
    return NextResponse.json({ error: `Couldn't load the data: ${(err as Error).message}` }, { status: 502 });
  }
}
