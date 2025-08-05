export default async function handler(req, res) {
  // Basic status endpoint for Vercel serverless
  // Provides simple runtime info; avoid heavy computations
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  return res.status(200).json({
    status: 'ok',
    service: 'cpp-deallab',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
}
