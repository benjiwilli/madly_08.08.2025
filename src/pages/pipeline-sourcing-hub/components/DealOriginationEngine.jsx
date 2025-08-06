import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Search, Brain, Network, Users, Compass, Radar, Sparkles, UploadCloud, Filter, Link2, ChevronRight } from 'lucide-react';
import { cn } from '../../../utils/cn';

// NOTE: This is a scaffold for the institutional-grade Deal Origination Engine.
// It provides UI structure, props, and integration stubs to connect data sources,
// analytics engines, and workflow automations. Replace mocks with real services.

const defaultProps = {
  prospects: [],
  marketSignals: [],
  relationships: [],
  competitors: [],
  onCreateLead: () => {},
  onQualifyLead: () => {},
  onRequestIntro: () => {},
  onOpenDiligence: () => {},
  onRouteToICP: () => {},
  onScoreRecompute: () => {}
};

export default function DealOriginationEngine({
  prospects,
  marketSignals,
  relationships,
  competitors,
  onCreateLead,
  onQualifyLead,
  onRequestIntro,
  onOpenDiligence,
  onRouteToICP,
  onScoreRecompute
}) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ sector: '', size: '', region: '', heatMin: 0 });
  const [view, setView] = useState('discover'); // discover | relationships | competitors | scoring
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return (prospects || []).filter(p => {
      const t = `${p.company_name} ${p.sector} ${p.subsector || ''}`.toLowerCase();
      const okQ = !q || t.includes(q);
      const okSector = !filters.sector || p.sector === filters.sector;
      const okHeat = (p.lead_score ?? 0) >= (filters.heatMin ?? 0);
      return okQ && okSector && okHeat;
    });
  }, [prospects, query, filters]);

  useEffect(() => {
    if (!selected && filtered.length) setSelected(filtered[0]);
  }, [filtered, selected]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-800 border border-border dark:border-gray-700 rounded-xl p-4">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative md:flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search companies, sectors, keywords…"
              className="w-full pl-10 pr-3 py-2 rounded-lg border border-border dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={filters.sector}
              onChange={(e) => setFilters(s => ({ ...s, sector: e.target.value }))}
              className="px-3 py-2 rounded-lg border border-border dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Sectors</option>
              {Array.from(new Set((prospects||[]).map(p => p.sector).filter(Boolean))).map(sec => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border dark:border-gray-600">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <input
                type="number"
                min={0}
                max={100}
                value={filters.heatMin}
                onChange={(e) => setFilters(s => ({ ...s, heatMin: Number(e.target.value)||0 }))}
                className="w-20 bg-transparent outline-none dark:text-white"
                aria-label="Min Score"
                title="Min Score"
              />
              <span className="text-sm text-muted-foreground dark:text-gray-300">Min Score</span>
            </div>
            <button
              onClick={() => onScoreRecompute(filtered)}
              className="inline-flex items-center px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              <Brain className="w-4 h-4 mr-2" />
              Recompute Scores
            </button>
          </div>
        </div>

        {/* View Tabs */}
        <div className="mt-4 border-t border-border dark:border-gray-700 pt-3">
          <div className="flex items-center gap-2">
            {[
              { id: 'discover', label: 'Discover', icon: Compass },
              { id: 'relationships', label: 'Relationships', icon: Network },
              { id: 'competitors', label: 'Competitive Landscape', icon: Radar },
              { id: 'scoring', label: 'Deal Scoring', icon: Sparkles }
            ].map(t => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setView(t.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm border',
                    view === t.id
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700'
                      : 'bg-white dark:bg-gray-800 text-foreground dark:text-gray-300 border-border dark:border-gray-700'
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="w-4 h-4" /> {t.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Results */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-border dark:border-gray-700 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border dark:border-gray-700 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground dark:text-white">
              Candidates ({filtered.length})
            </h3>
            <button
              onClick={() => onCreateLead()}
              className="inline-flex items-center px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <UploadCloud className="w-4 h-4 mr-2" />
              Create Lead
            </button>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filtered.map(p => (
              <button
                key={p.id}
                onClick={() => setSelected(p)}
                className={cn(
                  'w-full text-left px-6 py-4 hover:bg-muted/50 dark:hover:bg-gray-700/40',
                  selected?.id === p.id && 'bg-indigo-50/60 dark:bg-indigo-900/20'
                )}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="text-base font-medium text-foreground dark:text-white">{p.company_name}</div>
                      {p.hot_lead && (
                        <span className="px-2 py-0.5 text-[11px] rounded-full bg-destructive/10 text-destructive dark:bg-red-900/30 dark:text-red-300">Hot Lead</span>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground dark:text-gray-400">
                      {p.sector}{p.subsector ? ` • ${p.subsector}` : ''} {p.region ? ` • ${p.region}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <HeatBar value={p.lead_score ?? 0} />
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </div>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="px-6 py-10 text-center text-sm text-muted-foreground dark:text-gray-400">
                No candidates match your filters.
              </div>
            )}
          </div>
        </div>

        {/* Right: Detail Panel */}
        <div className="bg-white dark:bg-gray-800 border border-border dark:border-gray-700 rounded-xl p-4 space-y-4">
          {!selected ? (
            <div className="text-sm text-muted-foreground dark:text-gray-400">Select a candidate to view details.</div>
          ) : (
            <>
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-lg font-semibold text-foreground dark:text-white">{selected.company_name}</div>
                  <div className="text-xs text-muted-foreground dark:text-gray-400">
                    {selected.sector}{selected.subsector ? ` • ${selected.subsector}` : ''} {selected.region ? ` • ${selected.region}` : ''}
                  </div>
                </div>
                <HeatBadge value={selected.lead_score ?? 0} />
              </div>

              {view === 'discover' && (
                <DiscoverSection
                  marketSignals={marketSignals}
                  competitors={competitors}
                  target={selected}
                  onOpenDiligence={() => onOpenDiligence(selected)}
                  onRouteToICP={() => onRouteToICP(selected)}
                  onQualifyLead={() => onQualifyLead(selected)}
                />
              )}

              {view === 'relationships' && (
                <RelationshipsSection
                  relationships={relationships}
                  target={selected}
                  onRequestIntro={() => onRequestIntro(selected)}
                />
              )}

              {view === 'competitors' && (
                <CompetitorsSection
                  competitors={competitors}
                  target={selected}
                />
              )}

              {view === 'scoring' && (
                <ScoringSection
                  target={selected}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

DealOriginationEngine.propTypes = {
  prospects: PropTypes.array,
  marketSignals: PropTypes.array,
  relationships: PropTypes.array,
  competitors: PropTypes.array,
  onCreateLead: PropTypes.func,
  onQualifyLead: PropTypes.func,
  onRequestIntro: PropTypes.func,
  onOpenDiligence: PropTypes.func,
  onRouteToICP: PropTypes.func,
  onScoreRecompute: PropTypes.func
};

function HeatBar({ value }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-28 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
        <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
      <span className="text-sm font-medium text-foreground dark:text-gray-200 w-8 text-right">{Math.round(value)}</span>
    </div>
  );
}

function HeatBadge({ value }) {
  const color =
    value >= 80 ? 'bg-success/10 text-success dark:bg-green-900/30 dark:text-green-300'
    : value >= 60 ? 'bg-warning/10 text-warning dark:bg-yellow-900/30 dark:text-yellow-300'
    : 'bg-destructive/10 text-destructive dark:bg-red-900/30 dark:text-red-300';
  return (
    <span className={cn('px-2 py-1 text-xs rounded-full', color)}>Score {Math.round(value)}</span>
  );
}

function SectionCard({ title, icon: Icon, children, action }) {
  return (
    <div className="border border-border dark:border-gray-700 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-primary" />
          <div className="font-medium text-foreground dark:text-white">{title}</div>
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function DiscoverSection({ marketSignals, competitors, target, onOpenDiligence, onRouteToICP, onQualifyLead }) {
  const relatedSignals = (marketSignals || []).filter(s => s.company === target.company_name || s.sector === target.sector).slice(0, 5);
  const peerSet = (competitors || []).filter(c => c.sector === target.sector).slice(0, 5);

  return (
    <div className="space-y-4">
      <SectionCard title="Market Signals" icon={Compass} action={
        <button onClick={onRouteToICP} className="text-sm text-primary dark:text-indigo-400 hover:underline">Route to ICP</button>
      }>
        <div className="space-y-2">
          {relatedSignals.map((s, i) => (
            <div key={i} className="flex items-center justify-between text-sm">
              <div className="text-foreground dark:text-gray-300">{s.title}</div>
              <div className="text-muted-foreground dark:text-gray-400">{s.time || 'recent'}</div>
            </div>
          ))}
          {relatedSignals.length === 0 && (
            <div className="text-sm text-muted-foreground">No related signals.</div>
          )}
        </div>
      </SectionCard>

      <SectionCard title="Peer Landscape" icon={Radar}>
        <div className="space-y-2 text-sm">
          {peerSet.map((c, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="text-foreground dark:text-gray-200">{c.name}</div>
              <div className="text-muted-foreground dark:text-gray-400">{c.positioning || '—'}</div>
            </div>
          ))}
          {peerSet.length === 0 && <div className="text-muted-foreground">No peers identified.</div>}
        </div>
      </SectionCard>

      <div className="flex items-center gap-2">
        <button onClick={onQualifyLead} className="px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 text-sm">Qualify Lead</button>
        <button onClick={onOpenDiligence} className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-sm">Open Diligence</button>
      </div>
    </div>
  );
}

function RelationshipsSection({ relationships, target, onRequestIntro }) {
  const related = (relationships || []).filter(r => r.company === target.company_name || r.firm === target.firm);
  const strength = related.length ? Math.round(related.reduce((s, r) => s + (r.strength || 0), 0) / related.length) : 0;

  return (
    <div className="space-y-4">
      <SectionCard title="Relationship Graph" icon={Network} action={
        <button onClick={onRequestIntro} className="inline-flex items-center gap-1 text-sm px-2 py-1 rounded bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
          <Link2 className="w-4 h-4" /> Request Intro
        </button>
      }>
        <div className="text-sm text-foreground dark:text-gray-300 mb-2">Avg Strength: {strength}</div>
        <div className="space-y-2 text-sm">
          {related.map((r) => (
            <div key={r.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <div>
                  <div className="text-foreground dark:text-gray-100">{r.contact}</div>
                  <div className="text-muted-foreground dark:text-gray-400 text-xs">{r.role} • {r.firm}</div>
                </div>
              </div>
              <HeatBadge value={r.strength || 0} />
            </div>
          ))}
          {related.length === 0 && <div className="text-muted-foreground">No mapped relationships.</div>}
        </div>
      </SectionCard>
    </div>
  );
}

function CompetitorsSection({ competitors, target }) {
  const peers = (competitors || []).filter(c => c.sector === target.sector);
  return (
    <div className="space-y-3 text-sm">
      {peers.map((c) => (
        <div key={c.id} className="flex items-center justify-between border border-border dark:border-gray-700 rounded-lg p-3">
          <div>
            <div className="font-medium text-foreground dark:text-gray-100">{c.name}</div>
            <div className="text-xs text-muted-foreground dark:text-gray-400">Position: {c.positioning || '—'}</div>
          </div>
          <HeatBadge value={c.score || 50} />
        </div>
      ))}
      {peers.length === 0 && <div className="text-muted-foreground">No direct competitors tracked.</div>}
    </div>
  );
}

function ScoringSection({ target }) {
  // Placeholders for a multi-factor scoring breakdown
  const factors = [
    { name: 'Market Growth', weight: 0.25, score: clamp(target.market_growth_score ?? 0, 0, 100) },
    { name: 'Team Strength', weight: 0.20, score: clamp(target.team_score ?? 0, 0, 100) },
    { name: 'Unit Economics', weight: 0.20, score: clamp(target.unit_econ_score ?? 0, 0, 100) },
    { name: 'Competitive Position', weight: 0.20, score: clamp(target.position_score ?? 0, 0, 100) },
    { name: 'Portfolio Fit', weight: 0.15, score: clamp(target.fit_score ?? 0, 0, 100) }
  ];
  const composite = Math.round(factors.reduce((s, f) => s + f.weight * f.score, 0));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="font-medium text-foreground dark:text-gray-100">Composite Score</div>
        <HeatBadge value={composite} />
      </div>
      <div className="space-y-2">
        {factors.map((f) => (
          <div key={f.name}>
            <div className="flex items-center justify-between text-sm">
              <span className="text-foreground dark:text-gray-300">{f.name}</span>
              <span className="text-muted-foreground dark:text-gray-400">Weight {(f.weight*100).toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="h-2 rounded-full bg-indigo-600" style={{ width: `${f.score}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="text-xs text-muted-foreground dark:text-gray-400">Note: Replace with live AI scoring and predictive models.</div>
    </div>
  );
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

DealOriginationEngine.defaultProps = defaultProps;
