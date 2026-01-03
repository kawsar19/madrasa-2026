'use client';

import { useState, useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon, WifiIcon } from '@heroicons/react/24/outline';

export default function PWAStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check online status
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
    };

    // Check if app is running in standalone mode (installed)
    const checkStandalone = () => {
      const standalone = window.matchMedia('(display-mode: standalone)').matches;
      setIsStandalone(standalone);
      setIsInstalled(standalone);
    };

    // Initial checks
    updateOnlineStatus();
    checkStandalone();

    // Listen for online/offline events
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Listen for display mode changes
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addEventListener('change', checkStandalone);

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
      mediaQuery.removeEventListener('change', checkStandalone);
    };
  }, []);

  if (!isOnline) {
    return (
      <div className="fixed top-4 right-4 z-50 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg shadow-lg flex items-center space-x-2">
        <XCircleIcon className="h-5 w-5" />
        <span className="text-sm font-medium">অফলাইন</span>
      </div>
    );
  }

  if (isInstalled) {
    return (
      <div className="fixed top-4 right-4 z-50 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg shadow-lg flex items-center space-x-2">
        <CheckCircleIcon className="h-5 w-5" />
        <span className="text-sm font-medium">PWA ইনস্টল করা হয়েছে</span>
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 z-50 bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded-lg shadow-lg flex items-center space-x-2">
      <WifiIcon className="h-5 w-5" />
      <span className="text-sm font-medium">অনলাইন</span>
    </div>
  );
}
