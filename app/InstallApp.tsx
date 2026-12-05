"use client";

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

// Settings row for putting MyFit on the home screen.
// Android/Chrome can install with one tap; iPhone has to use Share > Add to Home Screen.
export default function InstallApp() {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent); };
    const onInstalled = () => { setInstalled(true); setEvt(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  const install = async () => {
    if (!evt) return;
    await evt.prompt();
    await evt.userChoice;
    setEvt(null);
  };

  return (
    <div className="bg-gray-800 rounded-2xl border border-gray-700 p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-gray-200">Install MyFit</p>
        <p className="text-[11px] text-gray-500 leading-snug">
          {installed
            ? 'Installed. You are using the app.'
            : evt
              ? 'Add it to your home screen. It opens full screen and works offline.'
              : ios
                ? 'Tap the Share button in Safari, then Add to Home Screen.'
                : 'Use your browser menu and choose Install app or Add to Home Screen.'}
        </p>
      </div>
      {!installed && evt && (
        <button onClick={install} className="shrink-0 flex items-center space-x-1.5 text-xs font-bold text-white bg-rose-500 px-3 py-2 rounded-lg active:scale-95 transition-transform">
          <Download size={13} /> <span>Install</span>
        </button>
      )}
    </div>
  );
}
