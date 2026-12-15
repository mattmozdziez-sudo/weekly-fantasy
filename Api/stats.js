export default async function handler(req, res) {
  const { season = '2026', week = '15', type = 'regular' } = req.query;
  try {
    const [statsRes, projRes] = await Promise.all([
      fetch(`https://api.sleeper.com/stats/nfl/${season}/${week}?season_type=${type}&position[]=QB&position[]=RB&position[]=WR&position[]=TE&position[]=K&position[]=DEF`),
      fetch(`https://api.sleeper.com/projections/nfl/${season}/${week}?season_type=${type}&position[]=QB&position[]=RB&position[]=WR&position[]=TE&position[]=K&position[]=DEF`)
    ]);
    const stats = statsRes.ok ? await statsRes.json() : [];
    const projections = projRes.ok ? await projRes.json() : [];
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(200).json({ stats, projections });
  } catch (err) {
    res.status(502).json({ error: 'Upstream stats feed unavailable' });
  }
}
