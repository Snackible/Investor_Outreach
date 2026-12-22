import { NextResponse } from "next/server";
import { currentSession } from "@/lib/auth";
import { removeSubscription, saveSubscription, sendToAll } from "@/lib/push";

export async function POST(req: Request) {
  const session = await currentSession();
  if (!session) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  try {
    const sub = await req.json();
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return NextResponse.json({ error: "Bad subscription." }, { status: 400 });
    await saveSubscription(sub, session.name);
    await sendToAll({ title: "Notifications are on", body: "You'll get a ping here when a follow-up is due.", url: "/pipeline?due=1", tag: "welcome" }, sub.endpoint);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await currentSession())) return NextResponse.json({ error: "Sign in again." }, { status: 401 });
  const { endpoint } = await req.json().catch(() => ({}));
  if (endpoint) await removeSubscription(endpoint);
  return NextResponse.json({ ok: true });
}
