import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import { Checkbox } from "../../components/ui/Checkbox";
import { useUserPrefs } from "../../contexts/UserPrefsContext.jsx";
import { useTheme } from "../../contexts/ThemeContext";
import PageScaffold from "../../components/layout/PageScaffold";
import PageToolbar from "../../components/layout/PageToolbar";
import { 
  Settings as SettingsIcon, 
  Palette, 
  Bell, 
  Eye, 
  BarChart3, 
  Brain, 
  Zap,
  User,
  Shield
} from "lucide-react";

export default function Settings() {
  const { state, setFlag, setDensity } = useUserPrefs();
  const { theme, setThemeMode } = useTheme();
  const flags = state?.featureFlags || {};
  const density = state?.ui?.density || 'comfortable';

  const toggle = (key) => {
    setFlag(key, !flags[key]);
  };

  return (
    <PageScaffold
      header={
        <div>
          <PageToolbar
            title={
              <div className="flex items-center gap-2">
                <SettingsIcon className="w-6 h-6" />
                <span>Settings</span>
              </div>
            }
            tabs={[
              { id: 'profile', label: 'Profile', icon: 'User' },
              { id: 'preferences', label: 'Preferences', icon: 'Sliders' },
              { id: 'security', label: 'Security', icon: 'Shield' },
            ]}
            activeTab={'preferences'}
            onTabChange={(id) => console.log('Settings tab:', id)}
            primaryActions={[
              { key: 'save', label: 'Save', icon: 'Save', onClick: () => console.log('Save settings') }
            ]}
            secondaryActions={[
              { key: 'help', label: 'Help', icon: 'HelpCircle', onClick: () => console.log('Open help') }
            ]}
            overflowItems={[
              { key: 'export', label: 'Export Settings', icon: 'Download', onClick: () => console.log('Export settings') },
              { key: 'import', label: 'Import Settings', icon: 'Upload', onClick: () => console.log('Import settings') },
            ]}
          />
        </div>
      }
    >

      {/* Theme Settings */}
      <Card className="surface">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Palette className="w-5 h-5" />
            <span>Appearance</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Theme</label>
            <div className="flex space-x-2">
              <Button
                variant={theme === 'light' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setThemeMode('light')}
              >
                Light
              </Button>
              <Button
                variant={theme === 'dark' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setThemeMode('dark')}
              >
                Dark
              </Button>
              <Button
                variant={theme === 'system' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setThemeMode('system')}
              >
                System
              </Button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Density</label>
            <div className="flex items-center gap-2">
              <Button
                variant={density === 'comfortable' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDensity('comfortable')}
              >
                Comfortable
              </Button>
              <Button
                variant={density === 'compact' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setDensity('compact')}
              >
                Compact
              </Button>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Global setting that reduces paddings, table row height, and toolbar spacing.
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Flags */}
      <Card className="surface">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="w-5 h-5" />
            <span>Feature Flags</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="section-label flex items-center gap-2">
                <Brain className="w-4 h-4" />
                <span>AI & Analytics</span>
              </h3>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enablePersonalization}
                  onChange={() => toggle("enablePersonalization")}
                />
                <span className="text-sm">Personalization</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableRealTimeInsights}
                  onChange={() => toggle("enableRealTimeInsights")}
                />
                <span className="text-sm">Real-time Insights</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableSmartRecommendations}
                  onChange={() => toggle("enableSmartRecommendations")}
                />
                <span className="text-sm">Smart Recommendations</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableAdvancedAnalytics}
                  onChange={() => toggle("enableAdvancedAnalytics")}
                />
                <span className="text-sm">Advanced Analytics</span>
              </label>
            </div>

            <div className="space-y-3">
              <h3 className="section-label flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span>Dashboard & UI</span>
              </h3>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableAutoArrange}
                  onChange={() => toggle("enableAutoArrange")}
                />
                <span className="text-sm">Auto-arrange Widgets</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableInteractiveDashboard}
                  onChange={() => toggle("enableInteractiveDashboard")}
                />
                <span className="text-sm">Interactive Dashboard</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableRealTimeCharts}
                  onChange={() => toggle("enableRealTimeCharts")}
                />
                <span className="text-sm">Real-time Charts</span>
              </label>
            </div>

            <div className="space-y-3">
              <h3 className="section-label flex items-center gap-2">
                <Eye className="w-4 h-4" />
                <span>Advanced Features</span>
              </h3>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableWorkflowDesigner}
                  onChange={() => toggle("enableWorkflowDesigner")}
                />
                <span className="text-sm">Workflow Designer</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableSmartTasks}
                  onChange={() => toggle("enableSmartTasks")}
                />
                <span className="text-sm">Smart Tasks</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enablePredictiveAnalytics}
                  onChange={() => toggle("enablePredictiveAnalytics")}
                />
                <span className="text-sm">Predictive Analytics</span>
              </label>
            </div>

            <div className="space-y-3">
              <h3 className="section-label flex items-center gap-2">
                <Bell className="w-4 h-4" />
                <span>Notifications</span>
              </h3>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableFeedbackSystem}
                  onChange={() => toggle("enableFeedbackSystem")}
                />
                <span className="text-sm">Feedback System</span>
              </label>
              <label className="flex items-center space-x-3">
                <Checkbox
                  checked={!!flags.enableRecommendationEngine}
                  onChange={() => toggle("enableRecommendationEngine")}
                />
                <span className="text-sm">Recommendation Engine</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Preferences */}
      <Card className="surface">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <User className="w-5 h-5" />
            <span>User Preferences</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium">Clear Local Storage</h3>
              <p className="body text-muted-foreground">
                Reset all local preferences and cached data
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.clear();
                window.location.reload();
              }}
            >
              Clear All Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card className="surface">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5" />
            <span>About</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="body text-muted-foreground space-y-2">
            <p>
              Feature flags control access to preview features and experimental functionality. 
              Toggle flags to enable or disable specific features.
            </p>
            <p>
              <strong>Current Theme:</strong> {theme === 'system' ? 'System Default' : theme.charAt(0).toUpperCase() + theme.slice(1)}
            </p>
            <p>
              <strong>Active Features:</strong> {Object.values(flags).filter(Boolean).length} of {Object.keys(flags).length}
            </p>
          </div>
        </CardContent>
      </Card>
    </PageScaffold>
  );
}
