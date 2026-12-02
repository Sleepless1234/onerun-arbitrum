/**
 * Telegram Mini App integration.
 *
 * One Run runs in two shells:
 *  - as a plain web page (wallet browser, desktop), and
 *  - inside Telegram as a Mini App (opened from a bot's menu button).
 *
 * This module is the single place that touches `window.Telegram.WebApp`.
 * Everything degrades to a no-op outside Telegram, so the same build
 * serves both shells.
 *
 * What we use:
 *  - ready() + expand() so the Mini App opens full-height immediately.
 *  - Header/background colors matched to the game's obsidian-brown shell.
 *  - Theme params are read and mirrored to CSS variables, but the game
 *    keeps its own luxurious dark palette — Telegram's theme only tints
 *    the page background behind the app so there is no white flash.
 *  - Haptics on game events (hits, kills, wins) — felt, never noisy.
 *  - The Telegram user's first name / username for a greeting.
 *
 * Honest limitation (Phase 1): `initDataUnsafe` is NOT validated here.
 * It is used for display only (a greeting). Validating `initData`
 * requires the bot token on a server; that arrives with the bot backend
 * in a later phase. Nothing security-relevant may trust these values.
 */

export type TelegramUser = {
  id: number;
  firstName: string;
  username: string | null;
};

type HapticStyle = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
type HapticNotification = 'error' | 'success' | 'warning';

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  close: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  disableVerticalSwipes?: () => void;
  openLink?: (url: string) => void;
  platform?: string;
  colorScheme?: string;
  themeParams?: Record<string, string | undefined>;
  initData?: string;
  initDataUnsafe?: {
    user?: { id: number; first_name?: string; username?: string };
  };
  HapticFeedback?: {
    impactOccurred: (style: HapticStyle) => void;
    notificationOccurred: (type: HapticNotification) => void;
    selectionChanged: () => void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

export function getTelegramWebApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null;
  return window.Telegram?.WebApp ?? null;
}

/** True when the page is actually running inside Telegram (the SDK
 * script also loads harmlessly in a normal browser, where `platform`
 * stays "unknown" and there is no init data). */
export function isInTelegram(): boolean {
  const wa = getTelegramWebApp();
  if (!wa) return false;
  return Boolean(wa.initData) || (wa.platform !== undefined && wa.platform !== 'unknown');
}

/** The Telegram user for display purposes only (unvalidated). */
export function telegramUser(): TelegramUser | null {
  const user = getTelegramWebApp()?.initDataUnsafe?.user;
  if (!user) return null;
  return {
    id: user.id,
    firstName: user.first_name ?? 'Delver',
    username: user.username ?? null,
  };
}

const SHELL_COLOR = '#17120e';

/** One-time Mini App setup. Safe to call in any shell. */
export function initTelegram(): void {
  const wa = getTelegramWebApp();
  if (!wa || !isInTelegram()) return;
  try {
    wa.ready();
    wa.expand();
    wa.setHeaderColor?.(SHELL_COLOR);
    wa.setBackgroundColor?.(SHELL_COLOR);
    // The game owns its own touch gestures (swipe-to-move); stop
    // Telegram from interpreting vertical swipes as "close the app".
    wa.disableVerticalSwipes?.();
    // Mirror theme params to CSS variables for shell blending. The game
    // palette itself is fixed by design (luxurious dark, always).
    const root = document.documentElement;
    const bg = wa.themeParams?.bg_color;
    if (bg) root.style.setProperty('--tg-bg', bg);
    root.style.setProperty('--tg-shell', SHELL_COLOR);
    document.body.style.backgroundColor = SHELL_COLOR;
  } catch {
    // The SDK should never break the game.
  }
}

/** Fire-and-forget haptics; a no-op outside Telegram. */
export function hapticImpact(style: HapticStyle = 'light'): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.impactOccurred(style);
  } catch {
    /* ignore */
  }
}

export function hapticNotify(type: HapticNotification): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.notificationOccurred(type);
  } catch {
    /* ignore */
  }
}

export function hapticSelection(): void {
  try {
    getTelegramWebApp()?.HapticFeedback?.selectionChanged();
  } catch {
    /* ignore */
  }
}

/** Open a link in the system browser (used for the wallet-browser
 * handoff from inside Telegram). */
export function openExternal(url: string): void {
  const wa = getTelegramWebApp();
  if (wa?.openLink && isInTelegram()) {
    wa.openLink(url);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
