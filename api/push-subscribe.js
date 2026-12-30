/**
 * Vercel Serverless Function Placeholder for Future Web Push Integration
 * ----------------------------------------------------------------------
 * When you are ready to send real background push notifications while
 * the browser is closed:
 * 1. Generate VAPID keys (e.g. `npx web-push generate-vapid-keys`).
 * 2. Store VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY in Vercel Env Vars.
 * 3. Persist the incoming `subscription` object in a database (e.g. Postgres/KV).
 * 4. Trigger push messages with the `web-push` npm package via a Cron job.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  return res.status(501).json({
    ok: false,
    configured: false,
    message: 'Web Push সার্ভার এখনো কনফিগার করা হয়নি। VAPID কী ও ডেটাবেস যুক্ত করলে এই এন্ডপয়েন্টটি সক্রিয় হবে।'
  });
}
