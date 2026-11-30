"use client";

import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";

declare global {
  interface Window {
    OneSignalDeferred?: any[];
  }
}

type PushState = "unknown" | "granted" | "default" | "denied";

export function EnablePushButton() {
  const [state, setState] = useState<PushState>("unknown");
  const appId = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;

  useEffect(() => {
    if (!appId || !("Notification" in window)) return;
    setState(Notification.permission as PushState);
  }, [appId]);

  if (!appId || state === "unknown" || state === "granted") return null;

  function handleClick() {
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    window.OneSignalDeferred.push(async (OneSignal: any) => {
      await OneSignal.Notifications.requestPermission();
      setState(Notification.permission as PushState);
    });
  }

  if (state === "denied") {
    return (
      <p className="px-3 py-2.5 text-xs text-muted-foreground">
        Notifikasi diblokir di browser. Aktifkan lewat pengaturan situs.
      </p>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
    >
      <BellRing size={18} />
      Aktifkan notifikasi
    </button>
  );
}
