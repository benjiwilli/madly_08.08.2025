// Integration analytics and risk scoring helpers
// Lightweight, framework-agnostic utilities

/**
 * @typedef {Object} Milestone
 * @property {string} id
 * @property {string} title
 * @property {string} phase
 * @property {"not-started"|"in-progress"|"at-risk"|"delayed"|"completed"} status
 * @property {number} progress
 * @property {string} priority // low|medium|high|critical
 * @property {string} startDate // ISO
 * @property {string} endDate // ISO
 * @property {Array<{id:string,title:string,status:string,endDate?:string}>} dependencies
 * @property {Array<{id:string,title:string,completed:boolean,dueDate?:string,priority?:string}>} tasks
 * @property {string} companyId
 */

/** Compute aggregate stats for an array of milestones */
export function computePortfolioRollups(milestones = []) {
  const total = milestones.length;
  const byStatus = milestones.reduce((acc, m) => { acc[m.status] = (acc[m.status]||0)+1; return acc; }, {});
  const byPhase = milestones.reduce((acc, m) => { acc[m.phase] = (acc[m.phase]||0)+1; return acc; }, {});
  const avgCompletion = total ? Math.round(milestones.reduce((s,m)=>s+(m.progress||0),0)/total) : 0;

  const now = Date.now();
  let onTime = 0, withDelay = 0;
  milestones.forEach(m => {
    if (!m.endDate) return;
    const end = new Date(m.endDate).getTime();
    if (m.status === 'completed' && end >= now) onTime++;
    if ((m.status === 'in-progress' || m.status === 'at-risk' || m.status === 'delayed') && end < now) withDelay++;
  });

  return { total, byStatus, byPhase, avgCompletion, onTime, withDelay };
}

/** Basic critical path detector: milestones with critical priority and unfinished deps */
export function detectCriticalPath(milestones = []) {
  const map = new Map(milestones.map(m => [m.id, m]));
  const critical = [];
  milestones.forEach(m => {
    const hasBlockingDep = (m.dependencies||[]).some(d => {
      const dep = map.get(d.id);
      return dep ? (dep.status !== 'completed') : (d.status && d.status !== 'completed');
    });
    if ((m.priority === 'critical' || m.status === 'at-risk') && hasBlockingDep) {
      critical.push(m);
    }
  });
  return critical;
}

/** Compute risk score 0-100 based on delays, priority, and dependency health */
export function computeRiskScore(m) {
  let score = 0;
  // priority weight
  const p = (m.priority||'medium').toLowerCase();
  score += p === 'critical' ? 35 : p === 'high' ? 20 : p === 'medium' ? 10 : 0;

  // schedule pressure
  if (m.endDate) {
    const daysLeft = (new Date(m.endDate).getTime() - Date.now())/86400000;
    if (daysLeft < 0) score += 30; // overdue
    else if (daysLeft < 7) score += 20;
    else if (daysLeft < 14) score += 10;
  }

  // dependency risk
  const deps = m.dependencies || [];
  const depOpen = deps.filter(d => (d.status && d.status !== 'completed')).length;
  score += Math.min(25, depOpen * 8);

  // task risks
  const tasks = m.tasks || [];
  const openCritical = tasks.filter(t => !t.completed && (t.priority === 'critical' || t.priority === 'high')).length;
  score += Math.min(20, openCritical * 6);

  return Math.max(0, Math.min(100, Math.round(score)));
}

export function rankRisks(milestones = []) {
  return [...milestones].map(m => ({ ...m, riskScore: computeRiskScore(m) }))
    .sort((a,b) => (b.riskScore||0) - (a.riskScore||0));
}

export function summarizeOwners(milestones = []) {
  const byOwner = {};
  milestones.forEach(m => {
    const owner = m.owner || 'Unassigned';
    if (!byOwner[owner]) byOwner[owner] = { total: 0, open: 0, atRisk: 0 };
    byOwner[owner].total += 1;
    if (m.status !== 'completed') byOwner[owner].open += 1;
    if (m.status === 'at-risk' || m.status === 'delayed') byOwner[owner].atRisk += 1;
  });
  return byOwner;
}

export function buildDashboardInsights({ companies = [], milestones = [], dashboardData }) {
  const rollups = computePortfolioRollups(milestones);
  const criticalPath = detectCriticalPath(milestones).slice(0, 5);
  const ranked = rankRisks(milestones).slice(0, 5);
  const owners = summarizeOwners(milestones);
  const riskLevel = rollups.withDelay > 3 || ranked[0]?.riskScore > 70 ? 'high' : rollups.withDelay > 0 ? 'medium' : 'low';
  return { rollups, criticalPath, topRisks: ranked, owners, riskLevel };
}
