"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "pwa-install-dismissed";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [showIosHint, setShowIosHint] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const dismissed = localStorage.getItem(DISMISS_KEY) === "1";
    if (isStandalone || dismissed) return;

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      setShowIosHint(true);
      return;
    }

    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () =>
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDeferredPrompt(null);
    setShowIosHint(false);
  }

  async function install() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    localStorage.setItem(DISMISS_KEY, "1");
  }

  if (!deferredPrompt && !showIosHint) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 border-t border-neutral-200 bg-white px-4 py-3 shadow-[0_-2px_8px_rgba(0,0,0,0.06)]">
      <div className="max-w-6xl mx-auto flex items-center gap-3">
        <div className="flex-1 text-sm text-neutral-700">
          {deferredPrompt ? (
            <>홈 화면에 앱으로 설치하면 더 빠르게 접속할 수 있어요.</>
          ) : (
            <>
              홈 화면에 추가하려면 공유 버튼(⎋)을 누른 뒤 &quot;홈 화면에 추가&quot;를
              선택하세요.
            </>
          )}
        </div>
        {deferredPrompt && (
          <button
            onClick={install}
            className="bg-neutral-900 text-white rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap"
          >
            설치하기
          </button>
        )}
        <button
          onClick={dismiss}
          className="text-neutral-400 hover:text-neutral-600 text-sm px-1"
          aria-label="닫기"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
