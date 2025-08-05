export default async function handler(req, res) {
  // Basic health endpoint for Vercel serverless
  // Keep payload minimal and cache disabled for real-time status
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  return res.status(200).json({
    status: 'ok',
    service: 'cpp-deallab',
    timestamp: new Date().toISOString()
  });
}
