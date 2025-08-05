import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageScaffold from "../../components/layout/PageScaffold";
import Toolbar from "../../components/layout/Toolbar";
import Button from "../../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/Card";
import ProfileCard from "../../components/ui/ProfileCard";
import { useAuth } from "../../contexts/AuthContext";
import {
  User as UserIcon,
  ArrowLeft,
  Edit3,
  Mail,
  Phone,
  MapPin,
  Building,
  ExternalLink,
  Calendar,
  Activity,
  Award,
  Star,
  TrendingUp,
  BarChart3,
  FileText,
  Users,
  Clock,
  Globe,
  Briefcase
} from "lucide-react";

export default function PublicProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Mock profile data - in a real app, this would come from an API
  const mockProfile = {
    id: id,
    firstName: "Alex",
    lastName: "Morgan",
    email: "alex.morgan@example.com",
    phone: "+1 (555) 010-1234",
    title: "Senior Investment Analyst",
    company: "mad lab",
    location: "New York, NY",
    bio: "Experienced investment professional with over 8 years in private equity and M&A. Specialized in technology sector valuations, financial modeling, and deal structuring. Passionate about leveraging data-driven insights to drive investment decisions and portfolio company growth.",
    website: "https://alexmorgan.com",
    linkedin: "https://linkedin.com/in/alexmorgan",
    profilePicture: "/assets/images/no_image.png",
    joinDate: "2022-03-15T10:00:00Z",
    lastActive: "2024-01-20T10:30:00Z",
    timezone: "America/New_York",
    language: "en",
    expertise: ["Financial Modeling", "DCF Valuation", "LBO Analysis", "Due Diligence", "Portfolio Management"],
    stats: {
      dealsAnalyzed: 47,
      valuationsCompleted: 23,
      reportsGenerated: 18,
      portfolioCompanies: 12,
      yearsExperience: 8,
      teamMembers: 5
    },
    recentActivity: [
      { id: 1, type: "deal_analyzed", description: "Completed analysis for TechCorp Series B", timestamp: "2024-01-20T10:30:00Z" },
      { id: 2, type: "valuation", description: "Updated DCF model for StartupXYZ", timestamp: "2024-01-19T14:20:00Z" },
      { id: 3, type: "report", description: "Generated Q4 Portfolio Performance Report", timestamp: "2024-01-18T09:15:00Z" },
      { id: 4, type: "meeting", description: "Portfolio company board meeting", timestamp: "2024-01-17T16:45:00Z" }
    ],
    achievements: [
      { id: 1, title: "Top Performer 2023", description: "Exceeded deal targets by 150%", date: "2023-12-31" },
      { id: 2, title: "Best Valuation Model", description: "Awarded for innovative DCF approach", date: "2023-09-15" },
      { id: 3, title: "Mentor of the Year", description: "Recognized for team development", date: "2023-06-20" }
    ]
  };

  useEffect(() => {
    // Simulate API call
    const loadProfile = async () => {
      setLoading(true);
      try {
        // In a real app, this would be: const response = await fetch(`/api/profiles/${id}`);
        await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
        
        if (id === 'current' || id === currentUser?.id) {
          setProfile(mockProfile);
        } else {
          // For other users, you might fetch their public profile
          setProfile(mockProfile);
        }
      } catch (err) {
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [id, currentUser]);

  const isOwnProfile = id === 'current' || id === currentUser?.id;

  const getActivityIcon = (type) => {
    switch (type) {
      case 'deal_analyzed': return <TrendingUp className="w-4 h-4" />;
      case 'valuation': return <BarChart3 className="w-4 h-4" />;
      case 'report': return <FileText className="w-4 h-4" />;
      case 'meeting': return <Users className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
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

  if (loading) {
    return (
      <PageScaffold
        header={
          <Toolbar className="z-30">
            <div className="flex items-center gap-2">
              <ArrowLeft className="w-5 h-5" />
              <h2 className="h2">Loading Profile...</h2>
            </div>
          </Toolbar>
        }
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading profile...</div>
        </div>
      </PageScaffold>
    );
  }

  if (error || !profile) {
    return (
      <PageScaffold
        header={
          <Toolbar className="z-30">
            <div className="flex items-center gap-2">
              <ArrowLeft className="w-5 h-5" />
              <h2 className="h2">Profile Not Found</h2>
            </div>
          </Toolbar>
        }
      >
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-muted-foreground mb-4">Profile not found or access denied</div>
            <Button variant="outline" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </div>
        </div>
      </PageScaffold>
    );
  }

  return (
    <PageScaffold
      header={
        <Toolbar className="z-30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                iconName="ArrowLeft"
                onClick={() => navigate(-1)}
              />
              <UserIcon className="w-5 h-5" />
              <h2 className="h2">Profile</h2>
            </div>
            <div className="flex items-center gap-2">
              {isOwnProfile && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  iconName="Edit3"
                  onClick={() => navigate('/settings/profile')}
                >
                  Edit Profile
                </Button>
              )}
              <Button 
                variant="outline" 
                size="sm" 
                iconName="Mail"
                onClick={() => window.open(`mailto:${profile.email}`, '_blank')}
              >
                Contact
              </Button>
            </div>
          </div>
        </Toolbar>
      }
    >
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column - Profile Card */}
        <div className="col-span-12 lg:col-span-4">
          <ProfileCard 
            user={profile}
            variant="detailed"
            showActions={false}
            className="sticky top-6"
          />

          {/* Contact Information */}
          <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                <span>Contact Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <a 
                  href={`mailto:${profile.email}`}
                  className="text-primary hover:underline"
                >
                  {profile.email}
                </a>
              </div>
              {profile.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <a 
                    href={`tel:${profile.phone}`}
                    className="text-primary hover:underline"
                  >
                    {profile.phone}
                  </a>
                </div>
              )}
              {profile.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span>{profile.location}</span>
                </div>
              )}
              {profile.website && (
                <div className="flex items-center gap-2 text-sm">
                  <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  <a 
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {profile.website.replace(/^https?:\/\//, '')}
                  </a>
                </div>
              )}
              {profile.linkedin && (
                <div className="flex items-center gap-2 text-sm">
                  <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  <a 
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    LinkedIn Profile
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Expertise */}
          <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                <span>Areas of Expertise</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.expertise.map((skill, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-primary/10 text-primary text-xs rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Details */}
        <div className="col-span-12 lg:col-span-8">
          {/* Statistics */}
          <Card className="bg-card border border-border rounded-xl shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                <span>Professional Statistics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{profile.stats.dealsAnalyzed}</div>
                  <div className="text-sm text-muted-foreground">Deals Analyzed</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{profile.stats.valuationsCompleted}</div>
                  <div className="text-sm text-muted-foreground">Valuations</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{profile.stats.reportsGenerated}</div>
                  <div className="text-sm text-muted-foreground">Reports</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{profile.stats.portfolioCompanies}</div>
                  <div className="text-sm text-muted-foreground">Portfolio Companies</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{profile.stats.yearsExperience}</div>
                  <div className="text-sm text-muted-foreground">Years Experience</div>
                </div>
                <div className="text-center p-4 bg-muted rounded-lg">
                  <div className="text-2xl font-bold text-primary">{profile.stats.teamMembers}</div>
                  <div className="text-sm text-muted-foreground">Team Members</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                <span>Recent Activity</span>
              </CardTitle>
              <CardDescription>Latest professional activities and achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profile.recentActivity.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 hover:bg-muted rounded-lg transition-colors">
                    <div className="flex-shrink-0">
                      {getActivityIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{item.description}</div>
                      <div className="text-xs text-muted-foreground">
                        {formatDate(item.timestamp)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card className="bg-card border border-border rounded-xl shadow-sm mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                <span>Achievements & Recognition</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profile.achievements.map((achievement) => (
                  <div key={achievement.id} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                    <div className="flex-shrink-0 mt-1">
                      <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{achievement.title}</div>
                      <div className="text-xs text-muted-foreground">{achievement.description}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(achievement.date).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageScaffold>
  );
} 