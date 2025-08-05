import React from 'react';
import {
  Activity,
  Layout,
  TestTube,
  Inspect,
  Wand2,
  Rows3,
  Tv
} from 'lucide-react';
import { getPref, setPref, togglePref } from '../../lib/prefs';
import { useAuth } from '../../contexts/AuthContext';

// Compact, keyboard-accessible mode bar with persisted state
export default function ModeBar() {
  const { user, userProfile } = useAuth();
  const userId = user?.id || userProfile?.id || 'anon';

  const [state, setState] = React.useState(() => ({
    analytics: getPref(userId, 'dashboard.analytics', true),
    fullView: getPref(userId, 'dashboard.fullView', false),
    testInsights: getPref(userId, 'dashboard.testInsights', false),
    testPatterns: getPref(userId, 'dashboard.testPatterns', false),
    personalization: getPref(userId, 'dashboard.personalization', true),
    autoArrange: getPref(userId, 'dashboard.autoArrange', true),
    immersive: getPref(userId, 'dashboard.immersive', '2d'), // '2d' | '3d' | 'vr'
  }));

  const toggle = (key) => {
    const nextVal = togglePref(userId, `dashboard.${key}`, state[key]);
    setState((s) => ({ ...s, [key]: nextVal }));
  };

  const setImmersive = (mode) => {
    setPref(userId, 'dashboard.immersive', mode);
    setState((s) => ({ ...s, immersive: mode }));
  };

  const Item = ({ active, onClick, icon: Icon, label }) => (
    <button
      className={`inline-flex items-center gap-2 px-3 py-2 rounded-md border text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
        active ? 'bg-primary/10 border-primary/30 text-foreground' : 'bg-card border-border text-muted-foreground hover:text-foreground'
      }`}
      onClick={onClick}
      aria-pressed={!!active}
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <div className="w-full border-b border-border bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-2 flex items-center gap-2 flex-wrap">
        <Item active={state.analytics} onClick={() => toggle('analytics')} icon={Activity} label="Analytics" />
        <Item active={state.fullView} onClick={() => toggle('fullView')} icon={Layout} label="Full View" />
        <Item active={state.testInsights} onClick={() => toggle('testInsights')} icon={Inspect} label="Test Insights" />
        <Item active={state.testPatterns} onClick={() => toggle('testPatterns')} icon={TestTube} label="Test Patterns" />
        <Item active={state.personalization} onClick={() => toggle('personalization')} icon={Wand2} label="Personalization" />
        <Item active={state.autoArrange} onClick={() => toggle('autoArrange')} icon={Rows3} label="Auto-arrange" />

        <div className="ml-auto inline-flex items-center gap-1" role="group" aria-label="Immersive mode">
          {['2d', '3d', 'vr'].map((m) => (
            <button
              key={m}
              className={`px-2 py-2 rounded-md text-xs border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                state.immersive === m ? 'bg-primary/10 border-primary/30 text-foreground' : 'bg-card border-border text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setImmersive(m)}
              aria-pressed={state.immersive === m}
              aria-label={`Set immersive mode ${m}`}
            >
              {m.toUpperCase()}
            </button>
          ))}
          <Tv className="w-4 h-4 ml-2 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
}
