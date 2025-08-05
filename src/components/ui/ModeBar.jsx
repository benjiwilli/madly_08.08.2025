import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getPref, setPref } from '../../utils/prefs';
import { BarChart3, Maximize2, TestTube, Beaker, UserCog, LayoutGrid, MonitorSmartphone } from 'lucide-react';

// Simple Toggle Button
function Toggle({ id, icon: Icon, label, checked, onChange }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md border text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${checked ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-card border-border text-foreground hover:bg-muted'}`}
      aria-pressed={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

export default function ModeBar({ namespace = 'modebar', onChange }) {
  const auth = useAuth();
  const [state, setState] = useState({
    analytics: getPref(namespace, auth, 'analytics', true),
    fullView: getPref(namespace, auth, 'fullView', false),
    testInsights: getPref(namespace, auth, 'testInsights', false),
    testPatterns: getPref(namespace, auth, 'testPatterns', false),
    personalization: getPref(namespace, auth, 'personalization', true),
    autoArrange: getPref(namespace, auth, 'autoArrange', true),
    immersive: getPref(namespace, auth, 'immersive', '2d'), // '2d' | '3d' | 'vr'
  });

  // Persist and announce changes
  useEffect(() => {
    Object.entries(state).forEach(([k, v]) => setPref(namespace, auth, k, v));
    onChange?.(state);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const toggle = useCallback((key) => {
    setState((s) => ({ ...s, [key]: !s[key] }));
  }, []);

  const setImmersive = useCallback((mode) => {
    setState((s) => ({ ...s, immersive: mode }));
  }, []);

  return (
    <div className="sticky top-[64px] z-30 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-2 flex items-center gap-2 overflow-x-auto">
        <Toggle id="analytics" icon={BarChart3} label="Analytics" checked={state.analytics} onChange={() => toggle('analytics')} />
        <Toggle id="fullView" icon={Maximize2} label="Full View" checked={state.fullView} onChange={() => toggle('fullView')} />
        <Toggle id="testInsights" icon={TestTube} label="Test Insights" checked={state.testInsights} onChange={() => toggle('testInsights')} />
        <Toggle id="testPatterns" icon={Beaker} label="Test Patterns" checked={state.testPatterns} onChange={() => toggle('testPatterns')} />
        <Toggle id="personalization" icon={UserCog} label="Personalization" checked={state.personalization} onChange={() => toggle('personalization')} />
        <Toggle id="autoArrange" icon={LayoutGrid} label="Auto-arrange" checked={state.autoArrange} onChange={() => toggle('autoArrange')} />

        <div className="ml-3 inline-flex items-center gap-1" role="group" aria-label="Immersive mode selector">
          <span className="text-xs text-muted-foreground hidden sm:inline">Immersive:</span>
          {(['2d','3d','vr']).map((m) => (
            <button
              key={m}
              className={`px-2 py-1 text-xs rounded-md border focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${state.immersive === m ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-card border-border hover:bg-muted'}`}
              aria-pressed={state.immersive === m}
              onClick={() => setImmersive(m)}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
          <MonitorSmartphone className="w-4 h-4" />
          <span className="hidden md:inline">Modes persist per user</span>
        </div>
      </div>
    </div>
  );
}
