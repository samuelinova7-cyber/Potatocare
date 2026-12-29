import type { Medication } from '../types';

const NOTIFIED_KEY = 'potato_care_notified_v1';

export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationStatus(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationStatus> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return 'denied';
  }
}

export async function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    // Gracefully skip if blocked by sandbox iframe or HTTP
  }
}

/** Updates home screen / taskbar app icon badge count where supported */
export function updateAppBadge(pendingCount: number) {
  if (typeof navigator === 'undefined') return;
  const nav = navigator as Navigator & {
    setAppBadge?: (count?: number) => Promise<void>;
    clearAppBadge?: () => Promise<void>;
  };
  try {
    if (pendingCount > 0 && typeof nav.setAppBadge === 'function') {
      nav.setAppBadge(pendingCount).catch(() => {});
    } else if (typeof nav.clearAppBadge === 'function') {
      nav.clearAppBadge().catch(() => {});
    }
  } catch {
    // Silently ignore unsupported platforms
  }
}

function getNotifiedMap(): Record<string, string[]> {
  try {
    const raw = window.localStorage.getItem(NOTIFIED_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
  } catch {
    return {};
  }
}

function markNotified(dateKey: string, medId: string) {
  try {
    const map = getNotifiedMap();
    const list = map[dateKey] ?? [];
    if (!list.includes(medId)) {
      const next: Record<string, string[]> = {
        [dateKey]: [...list, medId],
      };
      window.localStorage.setItem(NOTIFIED_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage failures
  }
}

export function hasBeenNotifiedToday(dateKey: string, medId: string): boolean {
  const map = getNotifiedMap();
  return (map[dateKey] ?? []).includes(medId);
}

export async function showFriendlyNotification(title: string, body: string) {
  if (getNotificationStatus() !== 'granted') return false;

  const options: NotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/pwa-192x192.png',
    tag: `potato-care-${Date.now()}`,
  };

  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, options);
        return true;
      }
    }
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}

/** Checks if any pending medication matches the exact current HH:MM */
export function checkAndNotifyDueMedications(
  medications: Medication[],
  dateKey: string,
  petName: string,
  enabled: boolean
) {
  if (!enabled || getNotificationStatus() !== 'granted') return;

  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  for (const med of medications) {
    if (med.takenToday) continue;
    if (med.time !== hhmm) continue;
    if (hasBeenNotifiedToday(dateKey, med.id)) continue;

    markNotified(dateKey, med.id);
    showFriendlyNotification(
      `${petName}, hora da sua poção das ${med.time}!`,
      `${med.name} — O Shepard está esperando para comemorar com corações!`
    );
  }
}
