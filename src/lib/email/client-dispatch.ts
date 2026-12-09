import type { AssociateEventEmailPayload } from './associate-events';

/**
 * Fires associate lifecycle transactional emails via /api/email/associate-event
 * without interrupting completed database transactions if email delivery fails.
 */
export async function dispatchAssociateEmailEvent(
  payload: AssociateEventEmailPayload
): Promise<void> {
  try {
    const res = await fetch('/api/email/associate-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => null);
      console.warn('Associate email dispatch returned non-OK:', res.status, errData);
    }
  } catch (err) {
    console.warn('Associate email dispatch error:', err);
  }
}
