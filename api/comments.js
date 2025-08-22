import fetch from 'node-fetch';

export default async function handler(req, res) {
  const { postId } = req.query;
  if (!postId) {
    return res.status(400).json({ error: 'Missing ?postId=t3_xxxxx' });
  }

  // Build RapidAPI call
  const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY;
  if (!RAPIDAPI_KEY) {
    return res.status(500).json({ error: 'RapidAPI key not set' });
  }

  const url = `https://reddit-com.p.rapidapi.com/posts/comments?postId=${encodeURIComponent(postId)}&sort=top`;
  const apiRes = await fetch(url, {
    headers: {
      'x-rapidapi-host': 'reddit-com.p.rapidapi.com',
      'x-rapidapi-key': RAPIDAPI_KEY
    }
  });

  if (!apiRes.ok) {
    const text = await apiRes.text();
    return res.status(apiRes.status).json({ error: text });
  }

  const body = await apiRes.json();
  const top5 = (body.data || []).slice(0, 5).map(c => ({
    id:    c.id,
    author:c.author?.name,
    score: c.score,
    text:  c.text,
    url:   c.url
  }));

  res.setHeader('Cache-Control','s-maxage=30, stale-while-revalidate');
  return res.status(200).json({ comments: top5 });
}
