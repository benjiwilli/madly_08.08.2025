import React, { useState } from "react";
import PageScaffold from "../../components/layout/PageScaffold";
import Toolbar from "../../components/layout/Toolbar";
import Button from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card";
import { Checkbox } from "../../components/ui/Checkbox";
import AppImage from "../../components/AppImage";
import { useUserPrefs } from "../../contexts/UserPrefsContext";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import {
  User as UserIcon,
  Shield,
  Bell,
  Key,
  Mail,
  Phone,
  Camera,
  Save,
  Lock,
  Trash2,
  Settings,
  Activity,
  Clock,
  Calendar,
  MapPin,
  Building,
  Award,
  Edit3,
  Download,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle,
  Info,
  ExternalLink,
  Palette,
  Moon,
  Sun,
  Monitor
} from "lucide-react";

export default function ProfileSettings() {

  const { theme, setTheme } = useTheme();
  const { user, userProfile, updateProfile } = useAuth();
  
  const [isLoading, setIsLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  const [profile, setProfile] = useState({
    firstName: userProfile?.first_name || "Alex",
    lastName: userProfile?.last_name || "Morgan",
    email: userProfile?.email || user?.email || "alex.morgan@example.com",
    phone: userProfile?.phone || "+1 (555) 010-1234",
    title: userProfile?.title || "Senior Analyst",
    company: userProfile?.company || "mad lab",
    bio: userProfile?.bio || "Focused on valuation, analytics and automation. Building better workflows.",
    location: userProfile?.location || "New York, NY",
    website: userProfile?.website || "",
    linkedin: userProfile?.linkedin || "",
    timezone: userProfile?.timezone || "America/New_York",
    language: userProfile?.language || "en",
    newsletter: userProfile?.newsletter !== false,
    productUpdates: userProfile?.productUpdates !== false,
    alerts: userProfile?.alerts !== false,
    marketing: userProfile?.marketing !== false,
    profilePicture: userProfile?.profile_picture || "/assets/images/no_image.png"
  });

  const [security, setSecurity] = useState({
    twoFactor: userProfile?.two_factor_enabled || false,
    sessionTimeout: userProfile?.session_timeout || 30,
    signInAlerts: userProfile?.sign_in_alerts !== false,
    passwordLastChanged: userProfile?.password_last_changed || "2024-01-15",
    lastLogin: userProfile?.last_login || "2024-01-20T10:30:00Z",
    loginHistory: userProfile?.login_history || []
  });

  const [preferences, setPreferences] = useState({
    theme: theme,
    compactMode: userProfile?.compact_mode || false,
    autoSave: userProfile?.auto_save !== false,
    notifications: {
      email: userProfile?.notifications?.email !== false,
      push: userProfile?.notifications?.push !== false,
      sms: userProfile?.notifications?.sms || false
    },
    privacy: {
      profileVisibility: userProfile?.privacy?.profile_visibility || "team",
      activityVisibility: userProfile?.privacy?.activity_visibility || "team",
      searchVisibility: userProfile?.privacy?.search_visibility !== false
    }
  });

  const [activity] = useState({
    recentActivity: [
      { id: 1, type: "login", description: "Signed in from New York", timestamp: "2024-01-20T10:30:00Z", ip: "192.168.1.1" },
      { id: 2, type: "deal_created", description: "Created deal: TechCorp Acquisition", timestamp: "2024-01-19T14:20:00Z" },
      { id: 3, type: "report_generated", description: "Generated Q4 Portfolio Report", timestamp: "2024-01-18T09:15:00Z" },
      { id: 4, type: "valuation_completed", description: "Completed DCF valuation for StartupXYZ", timestamp: "2024-01-17T16:45:00Z" }
    ],
    stats: {
      dealsCreated: 24,
      valuationsCompleted: 18,
      reportsGenerated: 12,
      loginCount: 156
    }
  });

  const onChange = (key, value) => setProfile((p) => ({ ...p, [key]: value }));
  const onChangeSec = (key, value) => setSecurity((s) => ({ ...s, [key]: value }));
  const onChangePrefs = (key, value) => setPreferences((p) => ({ ...p, [key]: value }));

  const inputClass = "text-sm border border-border rounded-md px-3 py-2 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring transition-colors w-full";

  const handleSave = async () => {
    setIsLoading(true);
    setSaveStatus(null);
    
    try {
      const updates = {
        first_name: profile.firstName,
        last_name: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        title: profile.title,
        company: profile.company,
        bio: profile.bio,
        location: profile.location,
        website: profile.website,
        linkedin: profile.linkedin,
        timezone: profile.timezone,
        language: profile.language,
        newsletter: profile.newsletter,
        product_updates: profile.productUpdates,
        alerts: profile.alerts,
        marketing: profile.marketing,
        two_factor_enabled: security.twoFactor,
        session_timeout: security.sessionTimeout,
        sign_in_alerts: security.signInAlerts,
        compact_mode: preferences.compactMode,
        auto_save: preferences.autoSave,
        notifications: preferences.notifications,
        privacy: preferences.privacy
      };

      const result = await updateProfile(updates);
      
      if (result?.success) {
        setSaveStatus({ type: 'success', message: 'Profile updated successfully!' });
        setTimeout(() => setSaveStatus(null), 3000);
      } else {
        setSaveStatus({ type: 'error', message: result?.error || 'Failed to update profile' });
      }
    } catch (error) {
      setSaveStatus({ type: 'error', message: 'An error occurred while saving' });
    } finally {
      setIsLoading(false);
    }
  };



  const handleProfilePictureUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Implement file upload logic
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfile(p => ({ ...p, profilePicture: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'login': return <Key className="w-4 h-4" />;
      case 'deal_created': return <Building className="w-4 h-4" />;
      case 'report_generated': return <Activity className="w-4 h-4" />;
      case 'valuation_completed': return <Award className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'preferences', label: 'Preferences', icon: Settings },
    { id: 'activity', label: 'Activity', icon: Activity }
  ];

  return (
    <PageScaffold
      header={
        <Toolbar className="z-30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserIcon className="w-5 h-5" />
              <h2 className="h2">Profile Settings</h2>
            </div>
            <div className="flex items-center gap-2">
              {saveStatus && (
                <div className={`flex items-center gap-2 text-sm ${
                  saveStatus.type === 'success' ? 'text-success' : 'text-destructive'
                }`}>
                  {saveStatus.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  {saveStatus.message}
                </div>
              )}
              <Button 
                variant="default" 
                size="sm" 
                iconName="Save"
                loading={isLoading}
                onClick={handleSave}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </Toolbar>
      }
    >
      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-muted p-1 rounded-lg">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-12 gap-6">
          {/* Left: Profile Summary */}
          <div className="col-span-12 lg:col-span-4">
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  <span>Profile Picture</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center text-center rhythm-section">
                  <div className="relative">
                    <AppImage
                      src={profile.profilePicture}
                      alt="Profile"
                      className="w-32 h-32 rounded-full border border-border object-cover shadow-lg"
                    />
                    <label className="absolute bottom-0 right-0 bg-card border border-border rounded-full p-2 shadow-sm hover:bg-accent cursor-pointer transition-colors">
                      <Camera className="w-4 h-4" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleProfilePictureUpload}
                      />
                    </label>
                  </div>
                  <div className="space-y-2 mt-4">
                    <div className="text-xl font-semibold tracking-tight">
                      {profile.firstName} {profile.lastName}
                    </div>
                    <div className="text-sm text-muted-foreground">{profile.title}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <Building className="w-3 h-3" />
                      {profile.company}
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {profile.location}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Palette className="w-3 h-3" />
                      Theme: {theme === "system" ? "System" : theme}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  <span>Notifications</span>
                </CardTitle>
                <CardDescription>Manage your notification preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <label className="flex items-center gap-3">
                  <Checkbox
                    checked={profile.newsletter}
                    onChange={(e) => onChange("newsletter", !!e.target.checked)}
                  />
                  <div>
                    <div className="text-sm font-medium">Newsletter</div>
                    <div className="text-xs text-muted-foreground">Weekly updates and insights</div>
                  </div>
                </label>
                <label className="flex items-center gap-3">
                  <Checkbox
                    checked={profile.productUpdates}
                    onChange={(e) => onChange("productUpdates", !!e.target.checked)}
                  />
                  <div>
                    <div className="text-sm font-medium">Product updates</div>
                    <div className="text-xs text-muted-foreground">New features and improvements</div>
                  </div>
                </label>
                <label className="flex items-center gap-3">
                  <Checkbox
                    checked={profile.alerts}
                    onChange={(e) => onChange("alerts", !!e.target.checked)}
                  />
                  <div>
                    <div className="text-sm font-medium">Critical alerts</div>
                    <div className="text-xs text-muted-foreground">Important security and system alerts</div>
                  </div>
                </label>
                <label className="flex items-center gap-3">
                  <Checkbox
                    checked={profile.marketing}
                    onChange={(e) => onChange("marketing", !!e.target.checked)}
                  />
                  <div>
                    <div className="text-sm font-medium">Marketing communications</div>
                    <div className="text-xs text-muted-foreground">Promotional content and offers</div>
                  </div>
                </label>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  <span>Quick Stats</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{activity.stats.dealsCreated}</div>
                    <div className="text-xs text-muted-foreground">Deals Created</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{activity.stats.valuationsCompleted}</div>
                    <div className="text-xs text-muted-foreground">Valuations</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{activity.stats.reportsGenerated}</div>
                    <div className="text-xs text-muted-foreground">Reports</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{activity.stats.loginCount}</div>
                    <div className="text-xs text-muted-foreground">Logins</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right: Forms */}
          <div className="col-span-12 lg:col-span-8">
            {/* Basic Information */}
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5" />
                  <span>Basic Information</span>
                </CardTitle>
                <CardDescription>Update your personal and professional information</CardDescription>
              </CardHeader>
              <CardContent className="rhythm-card">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="section-label">First name</label>
                    <input
                      className={inputClass}
                      value={profile.firstName}
                      onChange={(e) => onChange("firstName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="section-label">Last name</label>
                    <input
                      className={inputClass}
                      value={profile.lastName}
                      onChange={(e) => onChange("lastName", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="section-label">Email</label>
                    <div className="flex items-center gap-2">
                      <input
                        className={inputClass}
                        type="email"
                        value={profile.email}
                        onChange={(e) => onChange("email", e.target.value)}
                      />
                      <Button variant="outline" size="sm" iconName="Mail">
                        Verify
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="section-label">Phone</label>
                    <div className="flex items-center gap-2">
                      <input
                        className={inputClass}
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => onChange("phone", e.target.value)}
                      />
                      <Button variant="outline" size="sm" iconName="Phone">
                        Verify
                      </Button>
                    </div>
                  </div>
                  <div>
                    <label className="section-label">Job Title</label>
                    <input
                      className={inputClass}
                      value={profile.title}
                      onChange={(e) => onChange("title", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="section-label">Company</label>
                    <input
                      className={inputClass}
                      value={profile.company}
                      onChange={(e) => onChange("company", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="section-label">Location</label>
                    <input
                      className={inputClass}
                      value={profile.location}
                      onChange={(e) => onChange("location", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="section-label">Website</label>
                    <input
                      className={inputClass}
                      type="url"
                      value={profile.website}
                      onChange={(e) => onChange("website", e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="section-label">Bio</label>
                    <textarea
                      className={inputClass}
                      rows={4}
                      value={profile.bio}
                      onChange={(e) => onChange("bio", e.target.value)}
                      placeholder="Tell us about yourself..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Professional Links */}
            <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ExternalLink className="w-5 h-5" />
                  <span>Professional Links</span>
                </CardTitle>
                <CardDescription>Add your professional profiles and links</CardDescription>
              </CardHeader>
              <CardContent className="rhythm-card">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="section-label">LinkedIn Profile</label>
                    <input
                      className={inputClass}
                      type="url"
                      value={profile.linkedin}
                      onChange={(e) => onChange("linkedin", e.target.value)}
                      placeholder="https://linkedin.com/in/yourprofile"
                    />
                  </div>
                  <div>
                    <label className="section-label">Personal Website</label>
                    <input
                      className={inputClass}
                      type="url"
                      value={profile.website}
                      onChange={(e) => onChange("website", e.target.value)}
                      placeholder="https://yourwebsite.com"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8">
            {/* Security Settings */}
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  <span>Security Settings</span>
                </CardTitle>
                <CardDescription>Manage your account security and authentication</CardDescription>
              </CardHeader>
              <CardContent className="rhythm-card">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <label className="flex items-center gap-3">
                        <Checkbox
                          checked={security.twoFactor}
                          onChange={(e) => onChangeSec("twoFactor", !!e.target.checked)}
                        />
                        <div>
                          <div className="text-sm font-medium">Two-factor authentication</div>
                          <div className="text-xs text-muted-foreground">Add an extra layer of security</div>
                        </div>
                      </label>
                      <label className="flex items-center gap-3">
                        <Checkbox
                          checked={security.signInAlerts}
                          onChange={(e) => onChangeSec("signInAlerts", !!e.target.checked)}
                        />
                        <div>
                          <div className="text-sm font-medium">Sign-in alerts</div>
                          <div className="text-xs text-muted-foreground">Get notified of new sign-ins</div>
                        </div>
                      </label>
                    </div>
                    <div>
                      <label className="section-label">Session timeout (minutes)</label>
                      <input
                        className={inputClass}
                        type="number"
                        min={5}
                        max={240}
                        value={security.sessionTimeout}
                        onChange={(e) => onChangeSec("sessionTimeout", Number(e.target.value))}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Automatically sign out after inactivity
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="section-label">Password</label>
                    <div className="flex items-center gap-2">
                      <input 
                        className={inputClass} 
                        type={showPassword ? "text" : "password"} 
                        placeholder="New password" 
                      />
                      <Button 
                        variant="outline" 
                        size="sm" 
                        iconName={showPassword ? "EyeOff" : "Eye"}
                        onClick={() => setShowPassword(!showPassword)}
                      />
                      <Button variant="default" size="sm" iconName="Key">
                        Update
                      </Button>
                    </div>
                    <p className="body text-muted-foreground mt-2">
                      Use at least 12 characters, including numbers and symbols.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Security History */}
            <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>Security History</span>
                </CardTitle>
                <CardDescription>Recent security events and login activity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-success/50 rounded-full"></div>
                      <div>
                        <div className="text-sm font-medium">Last password change</div>
                        <div className="text-xs text-muted-foreground">{formatDate(security.passwordLastChanged)}</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-primary/50 rounded-full"></div>
                      <div>
                        <div className="text-sm font-medium">Last login</div>
                        <div className="text-xs text-muted-foreground">{formatDate(security.lastLogin)}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-4">
            {/* Security Status */}
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  <span>Security Status</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Two-factor auth</span>
                    <div className={`w-3 h-3 rounded-full ${security.twoFactor ? 'bg-success/50' : 'bg-destructive/50'}`}></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Strong password</span>
                    <div className="w-3 h-3 rounded-full bg-success/50"></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Recent activity</span>
                    <div className="w-3 h-3 rounded-full bg-success/50"></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Email verified</span>
                    <div className="w-3 h-3 rounded-full bg-success/50"></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Danger Zone */}
            <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                  <Lock className="w-5 h-5" />
                  <span>Danger Zone</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="rhythm-card">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">Delete Account</div>
                      <div className="text-xs text-muted-foreground">
                        Permanently remove your account and data.
                      </div>
                    </div>
                    <Button variant="destructive" size="sm" iconName="Trash2">
                      Delete
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">Export Data</div>
                      <div className="text-xs text-muted-foreground">
                        Download all your data.
                      </div>
                    </div>
                    <Button variant="outline" size="sm" iconName="Download">
                      Export
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8">
            {/* Appearance */}
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  <span>Appearance</span>
                </CardTitle>
                <CardDescription>Customize your interface appearance</CardDescription>
              </CardHeader>
              <CardContent className="rhythm-card">
                <div className="space-y-6">
                  <div>
                    <label className="section-label">Theme</label>
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => setTheme('light')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md border transition-colors ${
                          theme === 'light' 
                            ? 'border-primary bg-primary/10 text-primary' 
                            : 'border-border hover:bg-accent'
                        }`}
                      >
                        <Sun className="w-4 h-4" />
                        Light
                      </button>
                      <button
                        onClick={() => setTheme('dark')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md border transition-colors ${
                          theme === 'dark' 
                            ? 'border-primary bg-primary/10 text-primary' 
                            : 'border-border hover:bg-accent'
                        }`}
                      >
                        <Moon className="w-4 h-4" />
                        Dark
                      </button>
                      <button
                        onClick={() => setTheme('system')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md border transition-colors ${
                          theme === 'system' 
                            ? 'border-primary bg-primary/10 text-primary' 
                            : 'border-border hover:bg-accent'
                        }`}
                      >
                        <Monitor className="w-4 h-4" />
                        System
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <label className="flex items-center gap-3">
                      <Checkbox
                        checked={preferences.compactMode}
                        onChange={(e) => onChangePrefs("compactMode", !!e.target.checked)}
                      />
                      <div>
                        <div className="text-sm font-medium">Compact mode</div>
                        <div className="text-xs text-muted-foreground">Reduce spacing and padding</div>
                      </div>
                    </label>
                    <label className="flex items-center gap-3">
                      <Checkbox
                        checked={preferences.autoSave}
                        onChange={(e) => onChangePrefs("autoSave", !!e.target.checked)}
                      />
                      <div>
                        <div className="text-sm font-medium">Auto-save</div>
                        <div className="text-xs text-muted-foreground">Automatically save changes</div>
                      </div>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Privacy Settings */}
            <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  <span>Privacy Settings</span>
                </CardTitle>
                <CardDescription>Control your profile and activity visibility</CardDescription>
              </CardHeader>
              <CardContent className="rhythm-card">
                <div className="space-y-6">
                  <div>
                    <label className="section-label">Profile Visibility</label>
                    <select 
                      className={inputClass}
                      value={preferences.privacy.profileVisibility}
                      onChange={(e) => onChangePrefs("privacy", { ...preferences.privacy, profileVisibility: e.target.value })}
                    >
                      <option value="public">Public</option>
                      <option value="team">Team Only</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  <div>
                    <label className="section-label">Activity Visibility</label>
                    <select 
                      className={inputClass}
                      value={preferences.privacy.activityVisibility}
                      onChange={(e) => onChangePrefs("privacy", { ...preferences.privacy, activityVisibility: e.target.value })}
                    >
                      <option value="public">Public</option>
                      <option value="team">Team Only</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  <label className="flex items-center gap-3">
                    <Checkbox
                      checked={preferences.privacy.searchVisibility}
                      onChange={(e) => onChangePrefs("privacy", { ...preferences.privacy, searchVisibility: !!e.target.checked })}
                    />
                    <div>
                      <div className="text-sm font-medium">Allow search indexing</div>
                      <div className="text-xs text-muted-foreground">Make your profile discoverable in search</div>
                    </div>
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-4">
            {/* Notification Preferences */}
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  <span>Notification Channels</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <label className="flex items-center gap-3">
                    <Checkbox
                      checked={preferences.notifications.email}
                      onChange={(e) => onChangePrefs("notifications", { ...preferences.notifications, email: !!e.target.checked })}
                    />
                    <div>
                      <div className="text-sm font-medium">Email</div>
                      <div className="text-xs text-muted-foreground">Receive notifications via email</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3">
                    <Checkbox
                      checked={preferences.notifications.push}
                      onChange={(e) => onChangePrefs("notifications", { ...preferences.notifications, push: !!e.target.checked })}
                    />
                    <div>
                      <div className="text-sm font-medium">Push Notifications</div>
                      <div className="text-xs text-muted-foreground">Browser push notifications</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3">
                    <Checkbox
                      checked={preferences.notifications.sms}
                      onChange={(e) => onChangePrefs("notifications", { ...preferences.notifications, sms: !!e.target.checked })}
                    />
                    <div>
                      <div className="text-sm font-medium">SMS</div>
                      <div className="text-xs text-muted-foreground">Text message notifications</div>
                    </div>
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Activity Tab */}
      {activeTab === 'activity' && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8">
            {/* Recent Activity */}
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  <span>Recent Activity</span>
                </CardTitle>
                <CardDescription>Your recent actions and system events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activity.recentActivity.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 hover:bg-muted rounded-lg transition-colors">
                      <div className="flex-shrink-0">
                        {getActivityIcon(item.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium">{item.description}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(item.timestamp)}
                          {item.ip && ` • ${item.ip}`}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="col-span-12 lg:col-span-4">
            {/* Activity Summary */}
            <Card className="bg-card border border-border rounded-xl shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  <span>Activity Summary</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-4 bg-primary/10 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{activity.stats.dealsCreated}</div>
                    <div className="text-sm text-muted-foreground">Deals Created</div>
                  </div>
                  <div className="text-center p-4 bg-primary/10 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{activity.stats.valuationsCompleted}</div>
                    <div className="text-sm text-muted-foreground">Valuations Completed</div>
                  </div>
                  <div className="text-center p-4 bg-primary/10 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{activity.stats.reportsGenerated}</div>
                    <div className="text-sm text-muted-foreground">Reports Generated</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </PageScaffold>
  );
}
