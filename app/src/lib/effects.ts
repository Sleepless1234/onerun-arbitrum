/**
 * Share helpers for the standalone web app: the Web Share API where
 * available, clipboard fallback otherwise. (The Reddit version used
 * Devvit's showShareSheet; there is no Devvit here.)
 */

export async function safeShare(text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ text, title: 'One Run' });
      return 'shared';
    }
  } catch {
    // User cancelled the share sheet, or sharing is unavailable —
    // fall through to the clipboard.
  }
  try {
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch {
    return 'failed';
  }
}
