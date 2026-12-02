/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  hapticImpact,
  hapticNotify,
  initTelegram,
  isInTelegram,
  telegramUser,
} from './telegram';

afterEach(() => {
  delete (window as { Telegram?: unknown }).Telegram;
});

describe('outside Telegram', () => {
  it('reports not-in-Telegram and every helper is a safe no-op', () => {
    expect(isInTelegram()).toBe(false);
    expect(telegramUser()).toBeNull();
    expect(() => initTelegram()).not.toThrow();
    expect(() => hapticImpact('heavy')).not.toThrow();
    expect(() => hapticNotify('success')).not.toThrow();
  });
});

describe('inside Telegram', () => {
  it('initializes the Mini App and reads the user', () => {
    const ready = vi.fn();
    const expand = vi.fn();
    const impact = vi.fn();
    (window as { Telegram?: unknown }).Telegram = {
      WebApp: {
        ready,
        expand,
        close: vi.fn(),
        setHeaderColor: vi.fn(),
        setBackgroundColor: vi.fn(),
        disableVerticalSwipes: vi.fn(),
        platform: 'android',
        initData: 'query_id=abc&user=%7B%7D',
        initDataUnsafe: { user: { id: 42, first_name: 'Robby', username: 'delver' } },
        themeParams: { bg_color: '#0e1621' },
        HapticFeedback: {
          impactOccurred: impact,
          notificationOccurred: vi.fn(),
          selectionChanged: vi.fn(),
        },
      },
    };
    expect(isInTelegram()).toBe(true);
    initTelegram();
    expect(ready).toHaveBeenCalledOnce();
    expect(expand).toHaveBeenCalledOnce();
    expect(telegramUser()).toEqual({ id: 42, firstName: 'Robby', username: 'delver' });
    hapticImpact('medium');
    expect(impact).toHaveBeenCalledWith('medium');
  });

  it('SDK loaded in a plain browser (platform unknown) is not Telegram', () => {
    (window as { Telegram?: unknown }).Telegram = {
      WebApp: { ready: vi.fn(), expand: vi.fn(), close: vi.fn(), platform: 'unknown' },
    };
    expect(isInTelegram()).toBe(false);
  });
});
