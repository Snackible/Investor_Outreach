import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { followUps, loadHubData } from "@/lib/data";
import { sendToAll } from "@/lib/push";

export const dynamic = "force-dynamic";

function authorised(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const a = Buffer.from(req.headers.get("authorization") ?? "");
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Called daily by Vercel Cron. Pings every saved phone when follow-ups are due. */
export async function GET(req: Request) {
  if (!authorised(req)) return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  try {
    const { due, overdue, dueToday } = followUps(await loadHubData({ fresh: true }));
    if (!due.length) return NextResponse.json({ sent: 0, due: 0 });
    const names = due.slice(0, 3).map((d) => d.name).join(", ");
    const more = due.length > 3 ? ` +${due.length - 3} more` : "";
    const res = await sendToAll({
      title: `${due.length} follow-up${due.length === 1 ? "" : "s"} due`,
      body: `${names}${more}${overdue ? ` · ${overdue} overdue` : dueToday ? " · due today" : ""}`,
      url: "/pipeline?due=1",
    });
    return NextResponse.json({ ...res, due: due.length });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
