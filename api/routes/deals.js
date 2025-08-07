import express from 'express';

const router = express.Router();

// GET /api/deals/ - return empty list
router.get('/', async (req, res) => {
  res.status(200).json([]);
});

// Optional: GET /api/deals/:id - minimal stub
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  res.status(200).json({ id, status: 'ok' });
});

export default router;