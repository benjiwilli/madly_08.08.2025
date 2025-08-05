import React, { useState, useMemo, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { predictTimelineRisk } from '../../../utils/ai-ml';

const AdvancedMilestoneTimeline = ({ 
  milestones = [], 
  selectedCompany, 
  onMilestoneSelect,
  onMilestoneUpdate,
  selectedMilestone 
}) => {
  const [viewMode, setViewMode] = useState('list'); // list, gantt, kanban
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');
  // Gantt controls
  const [zoom, setZoom] = useState('month'); // week | month | quarter
  const [range, setRange] = useState(() => {
    // default range: current month window
    const start = new Date();
    start.setDate(1);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    end.setDate(0);
    return { start, end };
  });
  // Gantt advanced extensions state
  const [groupBy, setGroupBy] = useState('none'); // none | phase | owner
  const [expandedGroups, setExpandedGroups] = useState({});
  const [dragState, setDragState] = useState(null); // { id, origStart, origEnd, deltaDays }
  const [hoverId, setHoverId] = useState(null);
  const [highlightLinks, setHighlightLinks] = useState({ in: new Set(), out: new Set() });
  const timelineRootRef = useRef(null);
  const axisRef = useRef(null);
  const bodyScrollRef = useRef(null);
  const coordsRef = useRef(new Map()); // id -> {rowY, startX, endX, rowIndex}

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-success bg-success/10 border-success/20';
      case 'in-progress': return 'text-primary bg-primary/10 border-primary/20';
      case 'at-risk': return 'text-warning bg-warning/10 border-warning/20';
      case 'delayed': return 'text-error bg-error/10 border-error/20';
      case 'not-started': return 'text-muted-foreground bg-muted border-border';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'text-error border-error';
      case 'high': return 'text-warning border-warning';
      case 'medium': return 'text-primary border-primary';
      case 'low': return 'text-muted-foreground border-muted-foreground';
      default: return 'text-muted-foreground border-muted-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return 'CheckCircle2';
      case 'in-progress': return 'PlayCircle';
      case 'at-risk': return 'AlertTriangle';
      case 'delayed': return 'Clock';
      case 'not-started': return 'Circle';
      default: return 'Circle';
    }
  };

  // AI-powered risk prediction
  const riskPredictions = useMemo(() => {
    return milestones.map(milestone => {
      const prediction = predictTimelineRisk([
        { stage: milestone.phase, enteredAt: milestone.startDate, exitedAt: milestone.endDate }
      ]);
      return {
        ...milestone,
        riskLevel: prediction?.risk || 'low',
        expectedSlipDays: prediction?.expectedSlipDays || 0,
        riskDrivers: prediction?.drivers || []
      };
    });
  }, [milestones]);

  // Filter and sort milestones
  const filteredMilestones = useMemo(() => {
    let filtered = riskPredictions;
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(m => m.status === filterStatus);
    }
    
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'dueDate':
          return new Date(a.endDate) - new Date(b.endDate);
        case 'priority':
          const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'risk':
          const riskOrder = { high: 3, medium: 2, low: 1 };
          return riskOrder[b.riskLevel] - riskOrder[a.riskLevel];
        case 'progress':
          return b.progress - a.progress;
        default:
          return 0;
      }
    });
    
    return filtered;
  }, [riskPredictions, filterStatus, sortBy]);

  const handleMilestoneClick = (milestone) => {
    onMilestoneSelect(milestone);
  };

  const handleStatusChange = (milestoneId, newStatus) => {
    onMilestoneUpdate(milestoneId, { status: newStatus });
  };

  const renderListView = () => (
    <div className="space-y-3">
      {filteredMilestones.map((milestone) => (
        <div
          key={milestone.id}
          className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
            selectedMilestone?.id === milestone.id 
              ? 'border-primary bg-primary/5' 
              : 'border-border hover:border-primary/30'
          }`}
          onClick={() => handleMilestoneClick(milestone)}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center space-x-3 flex-1">
              <Icon 
                name={getStatusIcon(milestone.status)} 
                size={20} 
                className={getStatusColor(milestone.status).split(' ')[0]}
              />
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground truncate">{milestone.title}</h3>
                <p className="text-sm text-muted-foreground truncate">{milestone.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(milestone.priority)}`}>
                {milestone.priority}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(milestone.status)}`}>
                {milestone.status.replace('-', ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <Icon name="User" size={14} />
                <span>{milestone.owner}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Icon name="Calendar" size={14} />
                <span>Due: {milestone.endDate}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Icon name="Building" size={14} />
                <span>{milestone.phase}</span>
              </div>
            </div>
            
            {/* AI Risk Indicator */}
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                milestone.riskLevel === 'high' ? 'bg-error' :
                milestone.riskLevel === 'medium' ? 'bg-warning' : 'bg-success'
              }`} />
              <span className="text-xs text-muted-foreground">
                {milestone.expectedSlipDays > 0 ? `+${milestone.expectedSlipDays}d` : 'On track'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex-1 mr-4">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Progress</span>
                <span>{milestone.progress}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="bg-primary rounded-full h-2 transition-all duration-300"
                  style={{ width: `${milestone.progress}%` }}
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-1">
              {milestone.dependencies?.map((dep, idx) => (
                <div key={idx} className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                  <Icon name="Link" size={12} className="text-muted-foreground" />
                </div>
              ))}
            </div>
          </div>

          {/* Risk Drivers */}
          {milestone.riskDrivers?.length > 0 && (
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <Icon name="AlertTriangle" size={12} />
                <span>Risk factors: {milestone.riskDrivers.join(', ')}</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  // Helpers for Gantt
  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const dayDiff = (a, b) => Math.round((b - a) / (1000 * 60 * 60 * 24));
  const getScale = () => {
    switch (zoom) {
      case 'week': return 7;
      case 'quarter': return 91;
      default: return 30; // month
    }
  };
  const visibleStart = range.start;
  const visibleEnd = range.end;
  const totalDays = Math.max(1, dayDiff(visibleStart, visibleEnd));
  const pxPerDay = 16 / (getScale() / 30); // base sizing responsive to zoom
  const snapUnitDays = zoom === 'quarter' ? 7 : 1;

  const moveRange = (days) => {
    const s = new Date(visibleStart); s.setDate(s.getDate() + days);
    const e = new Date(visibleEnd); e.setDate(e.getDate() + days);
    setRange({ start: s, end: e });
  };

  const setZoomPreset = (level) => {
    const now = new Date();
    if (level === 'week') {
      const start = new Date(now); start.setDate(now.getDate() - 3);
      const end = new Date(now); end.setDate(now.getDate() + 4);
      setRange({ start, end });
    } else if (level === 'month') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setRange({ start, end });
    } else {
      // quarter
      const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
      const start = new Date(now.getFullYear(), qStartMonth, 1);
      const end = new Date(now.getFullYear(), qStartMonth + 3, 0);
      setRange({ start, end });
    }
    setZoom(level);
  };

  // sync horizontal scroll between header and body
  useEffect(() => {
    const body = bodyScrollRef.current;
    const axis = axisRef.current;
    if (!body || !axis) return;
    const onScroll = () => {
      axis.scrollLeft = body.scrollLeft;
    };
    body.addEventListener('scroll', onScroll);
    return () => body.removeEventListener('scroll', onScroll);
  }, []);

  const renderTimeHeader = () => {
    const markers = [];
    const step = zoom === 'week' ? 1 : 7; // day or week markers
    for (let i = 0; i <= totalDays; i += step) {
      const d = new Date(visibleStart); d.setDate(d.getDate() + i);
      markers.push(
        <div key={i} className="flex-1 border-r border-border text-[10px] text-muted-foreground text-center py-1">
          {d.toISOString().slice(5, 10)}
        </div>
      );
    }
    return (
      <div className="flex w-full min-w-[720px]">
        {markers}
      </div>
    );
  };

  const toPxFromDate = (d) => clamp(dayDiff(visibleStart, d), 0, totalDays) * pxPerDay;

  const startDrag = (e, m, barLeft) => {
    e.preventDefault();
    const startClientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const origStart = new Date(m.startDate);
    const origEnd = new Date(m.endDate);
    setDragState({ id: m.id, origStart, origEnd, deltaDays: 0, startClientX, barLeft });
    const onMove = (ev) => {
      const clientX = ev.clientX ?? ev.touches?.[0]?.clientX ?? 0;
      const deltaPx = clientX - startClientX;
      const rawDeltaDays = deltaPx / pxPerDay;
      const snapped = Math.round(rawDeltaDays / snapUnitDays) * snapUnitDays;
      setDragState((s) => s ? { ...s, deltaDays: snapped } : s);
      document.body.style.cursor = 'ew-resize';
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onUp);
      document.body.style.cursor = '';
      setDragState((s) => {
        if (!s) return null;
        if (s.deltaDays !== 0 && onMilestoneUpdate) {
          const newStart = new Date(s.origStart); newStart.setDate(newStart.getDate() + s.deltaDays);
          const newEnd = new Date(s.origEnd); newEnd.setDate(newEnd.getDate() + s.deltaDays);
          onMilestoneUpdate(s.id, { startDate: newStart.toISOString().slice(0,10), endDate: newEnd.toISOString().slice(0,10) });
        }
        return null;
      });
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onUp);
  };

  const renderGanttRow = (m, rowIndex) => {
    const msStart = new Date(m.startDate);
    const msEnd = new Date(m.endDate);
    const startOffset = clamp(dayDiff(visibleStart, msStart), 0, totalDays);
    const endOffset = clamp(dayDiff(visibleStart, msEnd), 0, totalDays);
    const barLeft = Math.min(startOffset, totalDays) * pxPerDay;
    const barWidth = Math.max(6, (Math.min(endOffset, totalDays) - startOffset) * pxPerDay);

    const color =
      m.status === 'completed' ? 'bg-success'
      : m.status === 'in-progress' ? 'bg-primary'
      : m.status === 'at-risk' ? 'bg-warning'
      : m.status === 'delayed' ? 'bg-error'
      : 'bg-muted-foreground';

    // store coordinates for dependency routing without hooks in render
    {
      const startX = barLeft;
      const endX = barLeft + barWidth;
      const rowY = rowIndex * 44 + 22; // approximate centerline per row (row height ~44 incl. borders)
      // update map synchronously (eslint-safe, not a hook)
      coordsRef.current.set(m.id, { startX, endX, rowY, rowIndex });
    }

    return (
      <div
        key={m.id}
        className="flex items-center space-x-4 py-2 border-b border-border"
        onMouseEnter={() => {
          setHoverId(m.id);
          const out = new Set(m.dependencies || []);
          const incoming = new Set(
            filteredMilestones.filter(x => (x.dependencies || []).includes(m.id)).map(x => x.id)
          );
          setHighlightLinks({ in: incoming, out });
        }}
        onMouseLeave={() => { setHoverId(null); setHighlightLinks({ in: new Set(), out: new Set() }); }}
      >
        <div className="w-56 pr-2">
          <div className="text-sm font-medium truncate">{m.title}</div>
          <div className="text-[11px] text-muted-foreground truncate">{m.owner} • {m.phase}</div>
        </div>
        <div className="flex-1">
          <div className="relative h-7 bg-muted/50 rounded">
            {/* Today marker */}
            <div
              className="absolute top-0 bottom-0 w-px bg-error/50"
              style={{ left: `${clamp(dayDiff(visibleStart, new Date()), 0, totalDays) * pxPerDay}px` }}
            />
            {/* Bar */}
            <div
              className={`absolute h-5 ${color} rounded flex items-center text-[10px] text-white/90 cursor-ew-resize select-none`}
              style={{ left: `${barLeft}px`, width: `${barWidth}px`, top: '4px' }}
              title={`${m.title} • ${m.startDate} → ${m.endDate} • ${m.progress}%`}
              onClick={() => handleMilestoneClick(m)}
              onMouseDown={(e) => startDrag(e, m, barLeft)}
              onTouchStart={(e) => startDrag(e, m, barLeft)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  const delta = e.key === 'ArrowLeft' ? -snapUnitDays : snapUnitDays;
                  const newStart = new Date(m.startDate); newStart.setDate(newStart.getDate() + delta);
                  const newEnd = new Date(m.endDate); newEnd.setDate(newEnd.getDate() + delta);
                  onMilestoneUpdate?.(m.id, { startDate: newStart.toISOString().slice(0,10), endDate: newEnd.toISOString().slice(0,10) });
                }
              }}
            >
              <div
                className="h-full bg-black/15 rounded-l"
                style={{ width: `${clamp(m.progress, 0, 100)}%` }}
              />
              <span className="px-2 truncate">{m.progress}%</span>
            </div>

            {/* Drag ghost + tooltip */}
            {dragState?.id === m.id && dragState.deltaDays !== 0 && (
              <>
                <div
                  className="absolute h-5 rounded bg-foreground/20 pointer-events-none"
                  style={{
                    left: `${barLeft + dragState.deltaDays * pxPerDay}px`,
                    width: `${barWidth}px`,
                    top: '4px'
                  }}
                />
                <div
                  className="absolute -mt-6 px-2 py-0.5 text-[10px] bg-popover text-popover-foreground border border-border rounded shadow pointer-events-none"
                  style={{ left: `${barLeft + dragState.deltaDays * pxPerDay}px` }}
                >
                  {(() => {
                    const ns = new Date(m.startDate); ns.setDate(ns.getDate() + dragState.deltaDays);
                    const ne = new Date(m.endDate); ne.setDate(ne.getDate() + dragState.deltaDays);
                    return `${ns.toISOString().slice(0,10)} → ${ne.toISOString().slice(0,10)}`;
                  })()}
                </div>
              </>
            )}
            {/* Dependencies indicator bubble at bar end */}
            {m.dependencies?.length ? (
              <div
                className={`absolute -right-2 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full ${hoverId===m.id ? 'bg-primary' : 'bg-foreground/30'}`}
                style={{ left: `${barLeft + barWidth}px` }}
                title={`Dependencies: ${m.dependencies.length}`}
              />
            ) : null}
          </div>
        </div>
        <div className="w-28 text-xs text-muted-foreground text-right">
          {m.startDate} → {m.endDate}
        </div>
      </div>
    );
  };

  const renderGanttControls = () => (
    <div className="flex items-center justify-between mb-2">
      <div className="flex items-center gap-2">
        <Button size="sm" variant="ghost" iconName="ChevronLeft" onClick={() => moveRange(-7)}>Prev</Button>
        <Button size="sm" variant="ghost" iconName="ChevronRight" onClick={() => moveRange(7)}>Next</Button>
        <div className="ml-2 text-xs text-muted-foreground">
          Visible: {visibleStart.toISOString().slice(0,10)} → {visibleEnd.toISOString().slice(0,10)}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button size="sm" variant={zoom==='week'?'default':'ghost'} onClick={() => setZoomPreset('week')}>Week</Button>
        <Button size="sm" variant={zoom==='month'?'default':'ghost'} onClick={() => setZoomPreset('month')}>Month</Button>
        <Button size="sm" variant={zoom==='quarter'?'default':'ghost'} onClick={() => setZoomPreset('quarter')}>Quarter</Button>
      </div>
    </div>
  );

  // Dependency SVG overlay
  const renderDependenciesOverlay = (rowsCount) => {
    // Build edges
    const edges = [];
    const map = coordsRef.current;
    filteredMilestones.forEach((m) => {
      (m.dependencies || []).forEach((depId) => {
        const from = map.get(depId);
        const to = map.get(m.id);
        if (!to) return;
        // Clamp if from is missing (off-screen) to left edge
        const fromX = from ? from.endX : 0;
        const fromY = from ? from.rowY : to.rowY;
        const toX = to.startX;
        const toY = to.rowY;

        // Simple L-shaped with small horizontal offset to reduce overlap
        const bandOffset = ((to.rowIndex % 3) - 1) * 4; // -4,0,4 px
        const midX = Math.min(fromX + 12, toX - 8);
        edges.push({ fromX, fromY: fromY + bandOffset, midX, toX, toY: toY + bandOffset, active:
          highlightLinks.out.has(depId) || highlightLinks.in.has(m.id) || hoverId === m.id || hoverId === depId
        });
      });
    });

    const width = Math.max(...[...map.values()].map(v => v.endX), 0) + 40;
    const height = rowsCount * 44;

    return (
      <svg className="absolute inset-0 pointer-events-none" width={width} height={height}>
        {edges.map((e, idx) => {
          const path = `M ${e.fromX} ${e.fromY} L ${e.midX} ${e.fromY} L ${e.midX} ${e.toY} L ${e.toX} ${e.toY}`;
          return (
            <g key={idx}>
              <path d={path} fill="none" stroke={e.active ? 'var(--primary)' : 'var(--border)'} strokeWidth={e.active ? 2 : 1} markerEnd="url(#arrow)" />
            </g>
          );
        })}
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="currentColor" />
          </marker>
        </defs>
      </svg>
    );
  };

  // Grouping utilities
  const computeGroups = (items) => {
    if (groupBy === 'none') return [{ key: 'All', items }];
    const keyFn = groupBy === 'phase' ? (x) => x.phase || 'Unspecified' : (x) => x.owner || 'Unassigned';
    const map = new Map();
    items.forEach((it) => {
      const k = keyFn(it);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(it);
    });
    return [...map.entries()].map(([key, arr]) => ({ key, items: arr }));
  };

  const renderGroupHeader = (groupKey, count) => {
    const expanded = expandedGroups[groupKey] ?? true;
    return (
      <button
        type="button"
        className="w-full flex items-center justify-between px-3 py-2 bg-muted/40 hover:bg-muted/60 border-b border-border text-xs"
        onClick={() => setExpandedGroups((s) => ({ ...s, [groupKey]: !(s[groupKey] ?? true) }))}
      >
        <span className="font-medium text-foreground">{groupKey}</span>
        <span className="flex items-center gap-2 text-muted-foreground">
          {count} items
          <Icon name={expanded ? 'ChevronUp' : 'ChevronDown'} size={14} />
        </span>
      </button>
    );
  };

  const renderGanttView = () => {
    const groups = computeGroups(filteredMilestones);
    // Calculate rows to determine overlay height
    const rowsCount = groups.reduce((acc, g) => acc + ((expandedGroups[g.key] ?? true) ? g.items.length : 0), 0);

    return (
      <div className="space-y-3">
        {renderGanttControls()}

        {/* Top controls row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">Group by</label>
            <select
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
              className="px-2 py-1 text-xs border border-border rounded bg-background"
            >
              <option value="none">None</option>
              <option value="phase">Phase</option>
              <option value="owner">Owner</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              iconName="Image"
              onClick={async () => {
                try {
                  const root = timelineRootRef.current;
                  if (!root) return;
                  // Lazy import html2canvas to avoid bundle weight if unused
                  const { default: html2canvas } = await import('html2canvas');
                  const oldOverflow = root.style.overflow;
                  root.style.overflow = 'visible';
                  const scale = Math.max(2, Math.floor(window.devicePixelRatio || 2));
                  const canvas = await html2canvas(root, {
                    backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--card') || '#fff',
                    scale,
                    useCORS: true,
                    logging: false,
                    windowWidth: root.scrollWidth,
                    windowHeight: root.scrollHeight
                  });
                  root.style.overflow = oldOverflow;
                  const url = canvas.toDataURL('image/png');
                  const a = document.createElement('a');
                  const label = `gantt_${zoom}_${visibleStart.toISOString().slice(0,10)}_${visibleEnd.toISOString().slice(0,10)}.png`;
                  a.href = url; a.download = label; a.click();
                } catch (err) {
                  // eslint-disable-next-line no-console
                  console.error('PNG export failed', err);
                }
              }}
            >
              Export PNG
            </Button>
          </div>
        </div>

        <div className="border rounded overflow-hidden">
          <div className="px-3 py-2 border-b bg-card text-xs font-medium text-muted-foreground sticky top-0 z-10">
            Timeline
          </div>

          {/* Axis header (sticky with horizontal sync) */}
          <div className="px-3 py-2 border-b bg-card overflow-x-auto" ref={axisRef}>
            {renderTimeHeader()}
          </div>

          {/* Scrollable body with overlay and min width for axis alignment */}
          <div className="relative" ref={timelineRootRef}>
            {/* Dependencies overlay below bars for readability */}
            {renderDependenciesOverlay(rowsCount)}

            <div className="overflow-auto" ref={bodyScrollRef}>
              <div className="min-w-[720px]">
                {groups.map((g) => {
                  const expanded = expandedGroups[g.key] ?? true;
                  return (
                    <div key={g.key}>
                      {groupBy !== 'none' && renderGroupHeader(g.key, g.items.length)}
                      {expanded && g.items.map((m, idx) => renderGanttRow(m, idx))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderKanbanView = () => {
    const statusColumns = ['not-started', 'in-progress', 'at-risk', 'completed'];
    
    return (
      <div className="grid grid-cols-4 gap-4 h-full">
        {statusColumns.map((status) => (
          <div key={status} className="bg-muted/30 rounded-lg p-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-foreground capitalize">
                {status.replace('-', ' ')}
              </h3>
              <span className="text-xs text-muted-foreground">
                {filteredMilestones.filter(m => m.status === status).length}
              </span>
            </div>
            <div className="space-y-2">
              {filteredMilestones
                .filter(milestone => milestone.status === status)
                .map((milestone) => (
                  <div
                    key={milestone.id}
                    className="p-3 bg-card border border-border rounded cursor-pointer hover:shadow-sm transition-all"
                    onClick={() => handleMilestoneClick(milestone)}
                  >
                    <h4 className="text-sm font-medium text-foreground mb-1">{milestone.title}</h4>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{milestone.owner}</span>
                      <span>{milestone.progress}%</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Milestone Timeline</h2>
            <p className="text-sm text-muted-foreground">
              {selectedCompany ? `${selectedCompany.name} - ` : ''}Track integration progress
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1 text-sm border border-border rounded bg-background"
            >
              <option value="all">All Status</option>
              <option value="not-started">Not Started</option>
              <option value="in-progress">In Progress</option>
              <option value="at-risk">At Risk</option>
              <option value="delayed">Delayed</option>
              <option value="completed">Completed</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1 text-sm border border-border rounded bg-background"
            >
              <option value="dueDate">Due Date</option>
              <option value="priority">Priority</option>
              <option value="risk">Risk Level</option>
              <option value="progress">Progress</option>
            </select>

            {/* Gantt-only quick export of visible range to CSV */}
            <Button
              size="sm"
              variant="outline"
              iconName="Download"
              onClick={() => {
                const rows = filteredMilestones.map(m => [m.title, m.owner, m.phase, m.startDate, m.endDate, m.status, m.progress].join(','));
                const csv = ['Title,Owner,Phase,Start,End,Status,Progress', ...rows].join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'gantt_visible.csv'; a.click(); URL.revokeObjectURL(url);
              }}
            >
              Export
            </Button>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center space-x-1 border border-border rounded">
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            iconName="List"
            iconSize={14}
            className="rounded-r-none"
          >
            List
          </Button>
          <Button
            variant={viewMode === 'gantt' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('gantt')}
            iconName="BarChart3"
            iconSize={14}
            className="rounded-none border-l border-r"
          >
            Gantt
          </Button>
          <Button
            variant={viewMode === 'kanban' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('kanban')}
            iconName="Columns"
            iconSize={14}
            className="rounded-l-none"
          >
            Kanban
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {viewMode === 'list' && renderListView()}
        {viewMode === 'gantt' && renderGanttView()}
        {viewMode === 'kanban' && renderKanbanView()}
      </div>
    </div>
  );
};

export default AdvancedMilestoneTimeline;
