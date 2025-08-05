/**
 * Mock REST API handlers for /api/prospects
 * Backed by in-memory store. Intended for dev-only via Vite middleware.
 */

import { randomUUID } from 'crypto';

// Seed data
let prospects = [
  {
    id: 'p-1',
    company_name: 'TechFlow Solutions',
    sector: 'Technology / SaaS',
    stage: 'qualified',
    priority: 'high',
    estimated_value: 50000000,
    lead_score: 75,
    hot_lead: true,
    created_at: new Date(Date.now() - 12 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    days_in_stage: 0
  },
  {
    id: 'p-2',
    company_name: 'GreenEnergy Dynamics',
    sector: 'Clean Energy / Solar',
    stage: 'engaged',
    priority: 'medium',
    estimated_value: 30000000,
    lead_score: 73,
    hot_lead: false,
    created_at: new Date(Date.now() - 35 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    days_in_stage: 0
  },
  {
    id: 'p-3',
    company_name: 'HealthAnalytics Pro',
    sector: 'Healthcare / Health Tech',
    stage: 'research',
    priority: 'low',
    estimated_value: 80000000,
    lead_score: 78,
    hot_lead: false,
    created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    updated_at: new Date().toISOString(),
    days_in_stage: 0
  }
];

function applyFilters(items, q, stage, priority, hotOnly) {
  let out = items.slice();
  if (q) {
    const s = q.toLowerCase();
    out = out.filter(
      p =>
        p.company_name.toLowerCase().includes(s) ||
        (p.sector || '').toLowerCase().includes(s)
    );
  }
  if (stage && stage !== 'all') out = out.filter(p => p.stage === stage);
  if (priority && priority !== 'all') out = out.filter(p => p.priority === priority);
  if (String(hotOnly) === 'true') out = out.filter(p => p.hot_lead);
  return out;
}

function calcDaysInStage(p) {
  // naive calc: derive from updated_at vs now
  const updated = new Date(p.updated_at);
  const days = Math.max(0, Math.round((Date.now() - updated.getTime()) / (1000 * 60 * 60 * 24)));
  return days;
}

export function registerProspectsApi(app) {
  // GET /api/prospects
  app.get('/api/prospects', (req, res) => {
    const { q, stage = 'all', priority = 'all', hotOnly = 'false', limit = 100, offset = 0 } = req.query;
    const filtered = applyFilters(prospects, q, stage, priority, hotOnly).map(p => ({
      ...p,
      days_in_stage: calcDaysInStage(p)
    }));
    const data = filtered.slice(Number(offset), Number(offset) + Number(limit));
    return res.end(JSON.stringify({ success: true, data, meta: { total: filtered.length, limit: Number(limit), offset: Number(offset) } }));
  });

  // GET /api/prospects/:id
  app.get('/api/prospects/:id', (req, res) => {
    const item = prospects.find(p => p.id === req.params.id);
    if (!item) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ success: false, error: 'Not found' }));
    }
    return res.end(JSON.stringify({ success: true, data: { ...item, days_in_stage: calcDaysInStage(item) } }));
  });

  // POST /api/prospects
  app.post('/api/prospects', async (req, res) => {
    try {
      const body = await readJson(req);
      const id = randomUUID();
      const now = new Date().toISOString();
      const item = {
        id,
        company_name: body.company_name,
        sector: body.sector || '',
        stage: body.stage || 'research',
        priority: body.priority || 'medium',
        estimated_value: body.estimated_value ?? 0,
        lead_score: body.lead_score ?? 50,
        hot_lead: !!body.hot_lead,
        created_at: now,
        updated_at: now,
        days_in_stage: 0
      };
      prospects.unshift(item);
      res.statusCode = 201;
      return res.end(JSON.stringify({ success: true, data: item }));
    } catch (e) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ success: false, error: e.message || 'Invalid body' }));
    }
  });

  // PATCH /api/prospects/:id
  app.patch('/api/prospects/:id', async (req, res) => {
    const idx = prospects.findIndex(p => p.id === req.params.id);
    if (idx === -1) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ success: false, error: 'Not found' }));
    }
    try {
      const body = await readJson(req);
      const prev = prospects[idx];
      const next = {
        ...prev,
        ...pick(body, ['company_name', 'sector', 'stage', 'priority', 'estimated_value', 'lead_score', 'hot_lead']),
        updated_at: new Date().toISOString()
      };
      prospects[idx] = next;
      return res.end(JSON.stringify({ success: true, data: next }));
    } catch (e) {
      res.statusCode = 400;
      return res.end(JSON.stringify({ success: false, error: e.message || 'Invalid body' }));
    }
  });

  // DELETE /api/prospects/:id
  app.delete('/api/prospects/:id', (req, res) => {
    const idx = prospects.findIndex(p => p.id === req.params.id);
    if (idx === -1) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ success: false, error: 'Not found' }));
    }
    const [removed] = prospects.splice(idx, 1);
    return res.end(JSON.stringify({ success: true, data: removed }));
  });
}

// Helpers
function pick(obj, keys) {
  return keys.reduce((acc, k) => {
    if (Object.prototype.hasOwnProperty.call(obj, k)) acc[k] = obj[k];
    return acc;
  }, {});
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let buf = '';
    req.on('data', chunk => (buf += chunk));
    req.on('end', () => {
      try {
        resolve(buf ? JSON.parse(buf) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}
