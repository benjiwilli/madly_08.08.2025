// Portfolio analytics and risk helpers
export function computeCompanyRisk(company) {
  let score = 0;
  const p = company.performance_score || 0;
  score += p < 60 ? 40 : p < 75 ? 20 : 0;
  if (company.isStageOverdue?.()) score += 25;
  if (company.alert_count) score += Math.min(20, company.alert_count * 5);
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function summarizePortfolio(companies = []) {
  const total = companies.length;
  const avgPerformance = total ? Math.round(companies.reduce((s,c)=>s+(c.performance_score||0),0)/total) : 0;
  const atRisk = companies.filter(c => computeCompanyRisk(c) > 60).length;
  const excellent = companies.filter(c => (c.performance_score||0) >= 90).length;
  return { total, avgPerformance, atRisk, excellent };
}

export function buildInsights(companies = []) {
  const summary = summarizePortfolio(companies);
  const riskLevel = summary.atRisk > 3 ? 'high' : summary.atRisk > 0 ? 'medium' : 'low';
  return { summary, riskLevel };
}
