// Organization & Team Management System
import React, { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabase';
import { useRBAC, PERMISSIONS, USER_ROLES } from '../../contexts/RBACContext';
import Button from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/Avatar';
import { 
  Users, 
  UserPlus, 
  Settings, 
  Shield, 
  Mail, 
  Phone,
  Calendar,
  Activity,
  Download,
  Upload,
  Trash2,
  Edit3
} from 'lucide-react';

const OrganizationManagement = () => {
  const { hasPermission, organization, userRole } = useRBAC();
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);

  useEffect(() => {
    if (hasPermission(PERMISSIONS.VIEW_USERS)) {
      loadOrganizationData();
    }
  }, []);

  const loadOrganizationData = async () => {
    try {
      const [usersData, teamsData, invitationsData] = await Promise.all([
        loadUsers(),
        loadTeams(),
        loadInvitations()
      ]);
      
      setUsers(usersData);
      setTeams(teamsData);
      setInvitations(invitationsData);
    } catch (error) {
      console.error('Error loading organization data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    const { data } = await supabase
      .from('user_profiles')
      .select('*, user_teams(teams(*))')
      .eq('organization_id', organization?.id);
    return data || [];
  };

  const loadTeams = async () => {
    const { data } = await supabase
      .from('teams')
      .select('*, user_teams(user_profiles(*))')
      .eq('organization_id', organization?.id);
    return data || [];
  };

  const loadInvitations = async () => {
    const { data } = await supabase
      .from('user_invitations')
      .select('*')
      .eq('organization_id', organization?.id)
      .eq('status', 'pending');
    return data || [];
  };

  const InviteUserModal = () => {
    const [formData, setFormData] = useState({
      email: '',
      role: USER_ROLES.VIEWER,
      teams: []
    });

    const handleInvite = async () => {
      try {
        const { error } = await supabase
          .from('user_invitations')
          .insert({
            email: formData.email,
            role: formData.role,
            organization_id: organization.id,
            invited_by: (await supabase.auth.getUser()).data.user.id,
            teams: formData.teams
          });

        if (!error) {
          setShowInviteModal(false);
          loadOrganizationData();
          // Send invitation email (would integrate with email service)
        }
      } catch (error) {
        console.error('Error sending invitation:', error);
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <h3 className="text-lg font-semibold mb-4">Invite Team Member</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full border rounded-md px-3 py-2"
                placeholder="user@company.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
                className="w-full border rounded-md px-3 py-2"
              >
                {Object.entries(USER_ROLES).map(([key, value]) => (
                  <option key={value} value={value}>
                    {key.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Teams (Optional)</label>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {teams.map((team) => (
                  <label key={team.id} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.teams.includes(team.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({...formData, teams: [...formData.teams, team.id]});
                        } else {
                          setFormData({...formData, teams: formData.teams.filter(id => id !== team.id)});
                        }
                      }}
                      className="mr-2"
                    />
                    {team.name}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex space-x-2 mt-6">
            <Button onClick={handleInvite} className="flex-1">
              Send Invitation
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowInviteModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const UserCard = ({ user }) => (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={user.avatar_url} />
              <AvatarFallback>
                {user.first_name?.[0]}{user.last_name?.[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-semibold">{user.first_name} {user.last_name}</h4>
              <p className="text-sm text-gray-600">{user.email}</p>
              <div className="flex items-center space-x-2 mt-1">
                <Badge variant={user.role === USER_ROLES.SUPER_ADMIN ? 'destructive' : 'default'}>
                  {user.role.replace('_', ' ')}
                </Badge>
                <span className="text-xs text-gray-500">
                  Last active: {new Date(user.last_seen).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          
          {hasPermission(PERMISSIONS.MANAGE_USERS) && (
            <div className="flex space-x-2">
              <Button size="sm" variant="outline">
                <Edit3 className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
        
        {user.user_teams?.length > 0 && (
          <div className="mt-3">
            <span className="text-sm font-medium">Teams: </span>
            {user.user_teams.map((userTeam) => (
              <Badge key={userTeam.teams.id} variant="outline" className="mr-1">
                {userTeam.teams.name}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const TeamCard = ({ team }) => (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold">{team.name}</h4>
            <p className="text-sm text-gray-600">{team.description}</p>
            <div className="flex items-center space-x-4 mt-2">
              <span className="text-sm text-gray-500">
                <Users className="w-4 h-4 inline mr-1" />
                {team.user_teams?.length || 0} members
              </span>
              <span className="text-sm text-gray-500">
                <Calendar className="w-4 h-4 inline mr-1" />
                Created {new Date(team.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
          
          {hasPermission(PERMISSIONS.MANAGE_USERS) && (
            <div className="flex space-x-2">
              <Button size="sm" variant="outline">
                <UserPlus className="w-4 h-4" />
              </Button>
              <Button size="sm" variant="outline">
                <Edit3 className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );

  const OverviewTab = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold">{users.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Shield className="w-8 h-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Teams</p>
              <p className="text-2xl font-bold">{teams.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Mail className="w-8 h-8 text-yellow-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pending Invites</p>
              <p className="text-2xl font-bold">{invitations.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center">
            <Activity className="w-8 h-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold">
                {users.filter(u => new Date(u.last_seen) > new Date(Date.now() - 7*24*60*60*1000)).length}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  if (loading) {
    return <div className="flex items-center justify-center h-64">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Organization Management</h1>
          <p className="text-gray-600">{organization?.name}</p>
        </div>
        
        {hasPermission(PERMISSIONS.MANAGE_USERS) && (
          <div className="flex space-x-2">
            <Button onClick={() => setShowInviteModal(true)}>
              <UserPlus className="w-4 h-4 mr-2" />
              Invite User
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'users', 'teams', 'invitations'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && <OverviewTab />}
      
      {activeTab === 'users' && (
        <div>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Team Members ({users.length})</h3>
          </div>
          {users.map((user) => (
            <UserCard key={user.id} user={user} />
          ))}
        </div>
      )}

      {activeTab === 'teams' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Teams ({teams.length})</h3>
            {hasPermission(PERMISSIONS.MANAGE_USERS) && (
              <Button>Create Team</Button>
            )}
          </div>
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      )}

      {activeTab === 'invitations' && (
        <div>
          <div className="mb-4">
            <h3 className="text-lg font-semibold">Pending Invitations ({invitations.length})</h3>
          </div>
          {invitations.map((invitation) => (
            <Card key={invitation.id} className="mb-4">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{invitation.email}</p>
                    <p className="text-sm text-gray-600">Role: {invitation.role}</p>
                    <p className="text-xs text-gray-500">
                      Sent {new Date(invitation.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {hasPermission(PERMISSIONS.MANAGE_USERS) && (
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">Resend</Button>
                      <Button size="sm" variant="destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showInviteModal && <InviteUserModal />}
    </div>
  );
};

export default OrganizationManagement;
