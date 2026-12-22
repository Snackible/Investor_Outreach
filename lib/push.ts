import "server-only";
import webpush from "web-push";
import { assertRoomToWrite, db } from "./mongo";

export type StoredSub = { endpoint: string; keys: { p256dh: string; auth: string }; user: string; at: Date };

let ready = false;
function configure() {
  if (ready) return;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) throw new Error("Phone notifications aren't set up: add the VAPID keys to the environment.");
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@snackible.com", pub, priv);
  ready = true;
}

async function subs() {
  return (await db()).collection<StoredSub>("push_subscriptions");
}

export async function saveSubscription(sub: { endpoint: string; keys: { p256dh: string; auth: string } }, user: string) {
  await assertRoomToWrite();
  await (await subs()).updateOne({ endpoint: sub.endpoint }, { $set: { ...sub, user, at: new Date() } }, { upsert: true });
}

export async function removeSubscription(endpoint: string) {
  await (await subs()).deleteOne({ endpoint });
}

export type Payload = { title: string; body: string; url?: string; tag?: string };

/** Sends to every saved device (or one endpoint); devices that have unsubscribed are dropped. */
export async function sendToAll(payload: Payload, only?: string) {
  configure();
  const col = await subs();
  const list = await col.find(only ? { endpoint: only } : {}).toArray();
  let sent = 0;
  for (const s of list) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify(payload));
      sent++;
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await col.deleteOne({ endpoint: s.endpoint });
    }
  }
  return { sent, devices: list.length };
}
