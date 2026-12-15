import webpush from 'web-push';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const contact = process.env.VAPID_CONTACT || 'mailto:commish@weeklyfantasy.app';

  if (!publicKey || !privateKey) {
    return res.status(503).json({ error: 'VAPID keys not configured in Vercel Environment Variables.' });
  }

  webpush.setVapidDetails(contact, publicKey, privateKey);

  const { firebaseUrl, roomId = 'playoff-league-1', pickNum, lastPickText, onClockManager } = req.body || {};
  if (!firebaseUrl || !String(firebaseUrl).startsWith('https://')) {
    return res.status(400).json({ error: 'Missing valid firebaseUrl.' });
  }

  const cleanBase = String(firebaseUrl).trim().replace(/\/+$/, '');
  const cleanRoom = String(roomId).replace(/[^a-zA-Z0-9_-]/g, '');

  try {
    const subRes = await fetch(`${cleanBase}/rooms/${cleanRoom}/subscriptions.json`);
    if (!subRes.ok) return res.status(502).json({ error: 'Failed to read subscriptions from Firebase.' });
    const subsMap = (await subRes.json()) || {};

    const entries = Object.entries(subsMap);
    let sent = 0;

    await Promise.all(entries.map(async ([deviceId, rec]) => {
      if (!rec || !rec.subscription) return;
      const isYourTurn = Boolean(onClockManager && rec.manager && rec.manager.toLowerCase() === onClockManager.toLowerCase());
      const title = isYourTurn
        ? `🏈 You're on the clock, ${onClockManager}!`
        : (onClockManager ? `Pick #${pickNum || ''} is in!` : '🏆 Draft Complete!');
      const body = onClockManager
        ? (isYourTurn ? `${lastPickText} — Tap to make your pick.` : `${lastPickText} • On the clock: ${onClockManager}`)
        : `${lastPickText} • All picks are locked in!`;

      try {
        await webpush.sendNotification(
          rec.subscription,
          JSON.stringify({ title, body, isYourTurn, tag: isYourTurn ? 'your-turn' : 'draft-pick' })
        );
        sent++;
      } catch (err) {
        // Remove expired subscriptions automatically (HTTP 404 or 410)
        if (err && (err.statusCode === 404 || err.statusCode === 410)) {
          await fetch(`${cleanBase}/rooms/${cleanRoom}/subscriptions/${deviceId}.json`, { method: 'DELETE' }).catch(() => {});
        }
      }
    }));

    return res.status(200).json({ ok: true, sent, total: entries.length });
  } catch (err) {
    return res.status(500).json({ error: 'Push dispatch failed.' });
  }
}
