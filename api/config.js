export default function handler(req, res) {
  const firebaseUrl = (process.env.FIREBASE_DATABASE_URL || '').trim().replace(/\/+$/, '');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  return res.status(200).json({ firebaseUrl: firebaseUrl || null });
}
