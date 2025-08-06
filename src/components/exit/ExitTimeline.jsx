import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, ChevronLeft, ChevronRight, Flag, Save, Clock } from 'lucide-react';
import Button from '../ui/Button';

function monthStart(date) {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0,0,0,0);
  return d;
}
function addMonths(date, n) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + n);
  return d;
}
function formatMonth(date) {
  return date.toLocaleString('default', { month: 'short', year: 'numeric' });
}
function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function daysBetween(a, b) { return Math.round((b - a) / (1000*60*60*24)); }

const DEFAULT_WINDOW_MONTHS = 12;
const ROW_HEIGHT = 44;
const HEADER_H = 40;
const CELL_W = 90; // px per month
const BAR_H = 22;

export default function ExitTimeline({
  tenantId,
  entityType,
  entityId,
  stage,
  initialMilestones = [],
  onChange = () => {},
  storageKey // optional override
}) {
  const [windowStart, setWindowStart] = useState(() => monthStart(new Date()));
  const [monthsVisible, setMonthsVisible] = useState(DEFAULT_WINDOW_MONTHS);
  const [milestones, setMilestones] = useState(() => initialMilestones);
  const [selected, setSelected] = useState(null);
  const [dirty, setDirty] = useState(false);

  const containerRef = useRef(null);

  // persistence key derived from context
  const key = storageKey || `exit:timeline:${tenantId || 'tenant'}:${entityType || 'type'}:${entityId || 'entity'}:${stage || 'stage'}`;

  // load persisted
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setMilestones(parsed);
      }
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // expose changes
  useEffect(() => { onChange(milestones); }, [milestones, onChange]);

  const months = useMemo(() => {
    return Array.from({ length: monthsVisible }).map((_, i) => {
      const d = addMonths(windowStart, i);
      return { idx: i, start: monthStart(d), label: formatMonth(d) };
    });
  }, [windowStart, monthsVisible]);

  const gridWidth = monthsVisible * CELL_W;

  const addMilestone = () => {
    const m = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: 'New milestone',
      owner: 'Unassigned',
      type: 'task',
      status: 'planned', // planned, in_progress, done, risk
      startDate: new Date().toISOString().slice(0,10),
      endDate: new Date().toISOString().slice(0,10),
      notes: '',
      exit: false
    };
    setMilestones(prev => [...prev, m]);
    setSelected(m.id);
    setDirty(true);
  };

  const removeMilestone = (id) => {
    setMilestones(prev => prev.filter(m => m.id !== id));
    if (selected === id) setSelected(null);
    setDirty(true);
  };

  const updateMilestone = (id, patch) => {
    setMilestones(prev => prev.map(m => m.id === id ? { ...m, ...patch } : m));
    setDirty(true);
  };

  const save = () => {
    try {
      localStorage.setItem(key, JSON.stringify(milestones));
      setDirty(false);
    } catch {}
  };

  // drag to move/resize
  const dragState = useRef(null);
  const onBarMouseDown = (e, id, mode) => {
    const rect = containerRef.current.getBoundingClientRect();
    dragState.current = {
      id, mode,
      originX: e.clientX,
      rectLeft: rect.left
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    e.preventDefault();
  };
  const onMouseMove = (e) => {
    const s = dragState.current;
    if (!s) return;
    const dx = e.clientX - s.originX;
    const monthDelta = dx / CELL_W; // move in month precision
    setMilestones(prev => prev.map(m => {
      if (m.id !== s.id) return m;
      const start = new Date(m.startDate);
      const end = new Date(m.endDate || m.startDate);
      if (s.mode === 'move') {
        const newStart = addMonths(start, monthDelta);
        const newEnd = addMonths(end, monthDelta);
        return {
          ...m,
          startDate: new Date(newStart).toISOString().slice(0,10),
          endDate: new Date(newEnd).toISOString().slice(0,10)
        };
      } else if (s.mode === 'resize-start') {
        const ns = addMonths(start, monthDelta);
        const clamped = ns > end ? end : ns;
        return { ...m, startDate: new Date(clamped).toISOString().slice(0,10) };
      } else if (s.mode === 'resize-end') {
        const ne = addMonths(end, monthDelta);
        const clamped = ne < start ? start : ne;
        return { ...m, endDate: new Date(clamped).toISOString().slice(0,10) };
      }
      return m;
    }));
    setDirty(true);
  };
  const onMouseUp = () => {
    dragState.current = null;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  };

  // compute months to exit based on first milestone marked exit=true (endDate)
  const monthsToExit = useMemo(() => {
    const exitM = milestones
      .map(m => ({...m, end: new Date(m.endDate || m.startDate)}))
      .filter(m => m.exit)
      .sort((a,b)=> a.end - b.end)[0];
    if (!exitM) return null;
    const days = daysBetween(new Date(), exitM.end);
    return Math.max(0, Math.round(days/30));
  }, [milestones]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setWindowStart(prev => addMonths(prev, -1))}>
            <ChevronLeft className="w-4 h-4 mr-1" /> Prev
          </Button>
          <Button variant="outline" onClick={() => setWindowStart(prev => addMonths(prev, 1))}>
            Next <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
          <div className="ml-3 text-sm text-muted-foreground flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{formatMonth(windowStart)} — {formatMonth(addMonths(windowStart, monthsVisible-1))}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-muted-foreground">Months</label>
          <input
            type="number"
            className="input w-20"
            value={monthsVisible}
            min={6}
            max={36}
            onChange={e => setMonthsVisible(clamp(parseInt(e.target.value || '12', 10), 6, 36))}
          />
          <Button variant="outline" onClick={addMilestone}>
            <Plus className="w-4 h-4 mr-1" /> Add Milestone
          </Button>
          <Button variant={dirty ? 'default' : 'outline'} onClick={save} disabled={!dirty}>
            <Save className="w-4 h-4 mr-1" /> Save
          </Button>
        </div>
      </div>

      {/* Summary */}
      <div className="surface p-3 rounded border border-border flex flex-wrap items-center gap-4">
        <div className="text-sm">Total milestones: <span className="font-medium">{milestones.length}</span></div>
        <div className="text-sm flex items-center gap-1">
          <Clock className="w-4 h-4" />
          Avg time to exit: <span className="font-medium">{monthsToExit !== null ? `${monthsToExit}M` : 'TBD'}</span>
        </div>
      </div>

      {/* Grid + Bars */}
      <div className="overflow-x-auto">
        <div className="min-w-full border rounded">
          {/* Header months */}
          <div className="flex" style={{ height: HEADER_H }}>
            {months.map(m => (
              <div
                key={m.idx}
                className="flex items-center justify-center border-r bg-muted/40 text-xs font-medium"
                style={{ width: CELL_W }}
              >
                {m.label}
              </div>
            ))}
          </div>
          {/* Rows */}
          <div ref={containerRef} className="relative" style={{ width: gridWidth }}>
            {milestones.map((m, rowIdx) => {
              const startIdx = Math.max(0, Math.round((new Date(m.startDate) - windowStart) / (1000*60*60*24*30)));
              const endIdx = Math.max(startIdx, Math.round((new Date(m.endDate || m.startDate) - windowStart) / (1000*60*60*24*30)));
              const left = startIdx * CELL_W;
              const width = Math.max(CELL_W * (endIdx - startIdx + 0.05), CELL_W * 0.4);
              const top = rowIdx * ROW_HEIGHT;

              const color =
                m.status === 'done' ? 'bg-green-500' :
                m.status === 'in_progress' ? 'bg-blue-500' :
                m.status === 'risk' ? 'bg-red-500' : 'bg-gray-500';

              return (
                <div key={m.id} className="relative" style={{ height: ROW_HEIGHT }}>
                  {/* row grid lines */}
                  <div className="absolute left-0 right-0 top-0 bottom-0 border-t border-muted/40 pointer-events-none" />
                  {/* milestone bar */}
                  <div
                    className={`absolute rounded shadow-sm text-white text-xs flex items-center ${color} cursor-grab`}
                    style={{ left, top: top + (ROW_HEIGHT - BAR_H)/2, width, height: BAR_H }}
                    onMouseDown={(e) => onBarMouseDown(e, m.id, 'move')}
                    role="button"
                    aria-label={`Milestone ${m.title}`}
                  >
                    {/* resize handles */}
                    <div
                      className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize bg-black/10"
                      onMouseDown={(e) => onBarMouseDown(e, m.id, 'resize-start')}
                    />
                    <div className="px-2 truncate">{m.title}</div>
                    {m.exit && <Flag className="w-3 h-3 ml-1 opacity-90" />}
                    <div
                      className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize bg-black/10"
                      onMouseDown={(e) => onBarMouseDown(e, m.id, 'resize-end')}
                    />
                  </div>

                  {/* row meta panel */}
                  <div className="absolute left-2 top-1 text-xs text-muted-foreground">
                    <span className="font-medium">{m.owner}</span>
                    <span className="mx-1">•</span>
                    <span className="capitalize">{m.type}</span>
                  </div>

                  {/* actions */}
                  <div className="absolute right-2 top-1 flex items-center gap-2">
                    <button
                      className={`px-2 py-0.5 rounded text-[11px] ${selected === m.id ? 'bg-primary text-white' : 'bg-muted'}`}
                      onClick={() => setSelected(selected === m.id ? null : m.id)}
                    >
                      Edit
                    </button>
                    <button
                      className="p-1 rounded bg-red-50 text-destructive hover:bg-red-100"
                      onClick={() => removeMilestone(m.id)}
                      aria-label="Delete milestone"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editor */}
      {selected && (
        <MilestoneEditor
          milestone={milestones.find(m => m.id === selected)}
          onChange={(patch) => updateMilestone(selected, patch)}
        />
      )}
    </div>
  );
}

function MilestoneEditor({ milestone, onChange }) {
  if (!milestone) return null;
  return (
    <div className="surface p-4 rounded border border-border">
      <div className="text-sm font-medium mb-3">Edit Milestone</div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Labeled label="Title">
          <input className="input w-full" value={milestone.title} onChange={e => onChange({ title: e.target.value })} />
        </Labeled>
        <Labeled label="Owner">
          <input className="input w-full" value={milestone.owner} onChange={e => onChange({ owner: e.target.value })} />
        </Labeled>
        <Labeled label="Type">
          <select className="input w-full" value={milestone.type} onChange={e => onChange({ type: e.target.value })}>
            <option value="task">Task</option>
            <option value="legal">Legal</option>
            <option value="financial">Financial</option>
            <option value="commercial">Commercial</option>
            <option value="other">Other</option>
          </select>
        </Labeled>
        <Labeled label="Status">
          <select className="input w-full" value={milestone.status} onChange={e => onChange({ status: e.target.value })}>
            <option value="planned">Planned</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
            <option value="risk">Risk</option>
          </select>
        </Labeled>
        <Labeled label="Start Date">
          <input type="date" className="input w-full" value={(milestone.startDate||'').slice(0,10)} onChange={e => onChange({ startDate: e.target.value })} />
        </Labeled>
        <Labeled label="End Date">
          <input type="date" className="input w-full" value={(milestone.endDate||'').slice(0,10)} onChange={e => onChange({ endDate: e.target.value })} />
        </Labeled>
        <Labeled label="Mark as Exit Date">
          <input type="checkbox" className="h-4 w-4" checked={!!milestone.exit} onChange={e => onChange({ exit: e.target.checked })} />
        </Labeled>
        <div className="md:col-span-3">
          <Labeled label="Notes">
            <textarea className="input w-full min-h-[80px]" value={milestone.notes || ''} onChange={e => onChange({ notes: e.target.value })} />
          </Labeled>
        </div>
      </div>
    </div>
  );
}

function Labeled({ label, children }) {
  return (
    <label className="block">
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      {children}
    </label>
  );
}
