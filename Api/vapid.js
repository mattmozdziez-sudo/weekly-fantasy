export default function handler(req, res) {
  const publicKey = process.env.VAPID_PUBLIC_KEY || '';
  if (!publicKey) {
    return res.status(200).json({ publicKey: null, configured: false });
  }
  res.setHeader('Cache-Control', 's-maxage=3600');
  return res.status(200).json({ publicKey, configured: true });
}
