"use client";

import { useEffect, useState } from "react";

const KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function toBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

type State = "unsupported" | "needs-install" | "off" | "on" | "blocked" | "busy";

/** Turns phone notifications on or off for this device. On iPhone the app must be added to the Home Screen first. */
export function PushToggle() {
  const [state, setState] = useState<State>("busy");
  const [note, setNote] = useState("");
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [standalone, setStandalone] = useState(true);

  useEffect(() => {
    setStandalone(window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    const onInstalled = () => {
      setInstall(null);
      setStandalone(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function installApp() {
    if (!install) return;
    await install.prompt();
    await install.userChoice.catch(() => {});
    setInstall(null);
  }

  useEffect(() => {
    (async () => {
      if (!KEY || !("serviceWorker" in navigator) || !("Notification" in window) || !("PushManager" in window)) {
        const ios = /iphone|ipad/i.test(navigator.userAgent);
        return setState(ios ? "needs-install" : "unsupported");
      }
      if (Notification.permission === "denied") return setState("blocked");
      const reg = await navigator.serviceWorker.register("/sw.js");
      setState((await reg.pushManager.getSubscription()) ? "on" : "off");
    })().catch(() => setState("unsupported"));
  }, []);

  async function enable() {
    setState("busy");
    setNote("");
    try {
      if ((await Notification.requestPermission()) !== "granted") return setState("blocked");
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(KEY!) });
      const res = await fetch("/api/push/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub) });
      if (!res.ok) throw new Error((await res.json()).error || "Couldn't save this device.");
      setState("on");
    } catch (e) {
      setNote((e as Error).message);
      setState("off");
    }
  }

  async function disable() {
    setState("busy");
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (sub) {
      await fetch("/api/push/subscribe", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
      await sub.unsubscribe();
    }
    setState("off");
  }

  return (
    <div className="push-toggle">
      {state === "off" && <button type="button" className="btn btn-line" onClick={enable}>Get phone notifications</button>}
      {state === "on" && (
        <>
          <span className="muted">Notifications on for this device</span>
          <button type="button" className="btn btn-line" onClick={disable}>Turn off</button>
        </>
      )}
      {state === "blocked" && <span className="muted">Notifications are blocked. Allow them in your browser settings.</span>}
      {state === "needs-install" && <span className="muted">On iPhone: tap Share, then Add to Home Screen, then open the app from there.</span>}
      {state === "unsupported" && <span className="muted">This browser can&apos;t show notifications.</span>}
      {!standalone && install && <button type="button" className="btn btn-line" onClick={installApp}>Install app on this device</button>}
      {!standalone && !install && state !== "needs-install" && <span className="muted">To install: browser menu, then Install app (or Add to Home screen).</span>}
      {note && <span className="muted">{note}</span>}
    </div>
  );
}
