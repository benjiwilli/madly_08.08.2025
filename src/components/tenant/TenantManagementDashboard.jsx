/**
 * Tenant Management Dashboard
 * Phase 7.1: Multi-tenant organization management interface
 * Provides comprehensive tenant administration and monitoring
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { 
  Building2, 
  Users,
  Plus,
  Trash2,
  Edit,
  Eye,
  CheckCircle,
  Clock
} from 'lucide-react';
import { enterpriseManager } from '@/utils/enterprise';
import { formatDistanceToNow, format } from 'date-fns';

const TenantManagementDashboard = ({ 
  currentUser,
  onTenantSelect,
  onTenantUpdate 
}) => {
  // State management
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [organizationForm, setOrganizationForm] = useState({
    name: '',
    domain: '',
    subdomain: '',
    plan: 'starter',
    status: 'active',
    settings: {
      allowInvites: true,
      allowSelfRegistration: false,
      maxUsers: 10,
      features: {
        workflows: true,
        analytics: false,
        integrations: false,
        whiteLabel: false
      }
    },
    branding: {
      primaryColor: '#3b82f6',
      logo: '',
      favicon: ''
    }
  });
  const [tenantStats, setTenantStats] = useState({});
  const [usageMetrics, setUsageMetrics] = useState({});

  // Load organizations
  const loadOrganizations = useCallback(async () => {
    try {
      setLoading(true);
      
      // Only show organizations user has admin access to
      const orgs = await enterpriseManager.getOrganizations();
      setOrganizations(orgs);

      // Load statistics for each organization
      const stats = {};
      const metrics = {};
      
      for (const org of orgs) {
        const orgStats = await enterpriseManager.getOrganizationStats(org.id);
        const orgMetrics = await enterpriseManager.getUsageMetrics(org.id);
        stats[org.id] = orgStats;
        metrics[org.id] = orgMetrics;
      }
      
      setTenantStats(stats);
      setUsageMetrics(metrics);

    } catch (error) {
      console.error('Failed to load organizations:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrganizations();
  }, [loadOrganizations]);

  const resetForm = () => {
    setOrganizationForm({
      name: '',
      domain: '',
      subdomain: '',
      plan: 'starter',
      status: 'active',
      settings: {
        allowInvites: true,
        allowSelfRegistration: false,
        maxUsers: 10,
        features: {
          workflows: true,
          analytics: false,
          integrations: false,
          whiteLabel: false
        }
      },
      branding: {
        primaryColor: '#3b82f6',
        logo: '',
        favicon: ''
      }
    });
  };

  const createOrganization = async () => {
    try {
      const newOrg = await enterpriseManager.createOrganization({
        ...organizationForm,
        createdBy: currentUser?.id
      });
      
      await loadOrganizations();
      setShowCreateDialog(false);
      resetForm();
      
      if (onTenantUpdate) {
        onTenantUpdate(newOrg);
      }
    } catch (error) {
      console.error('Failed to create organization:', error);
      alert('Failed to create organization: ' + error.message);
    }
  };

  const updateOrganization = async () => {
    try {
      if (!selectedOrganization) return;
      
      const updatedOrg = await enterpriseManager.updateOrganization(
        selectedOrganization.id,
        organizationForm
      );
      
      await loadOrganizations();
      setShowEditDialog(false);
      setSelectedOrganization(null);
      resetForm();
      
      if (onTenantUpdate) {
        onTenantUpdate(updatedOrg);
      }
    } catch (error) {
      console.error('Failed to update organization:', error);
      alert('Failed to update organization: ' + error.message);
    }
  };

  const deleteOrganization = async (orgId) => {
    try {
      // Confirm deletion
      const confirmed = window.confirm(
        'Are you sure you want to delete this organization? This action cannot be undone.'
      );
      
      if (!confirmed) return;
      
      await enterpriseManager.deleteOrganization(orgId);
      await loadOrganizations();
    } catch (error) {
      console.error('Failed to delete organization:', error);
      alert('Failed to delete organization: ' + error.message);
    }
  };

  const editOrganization = (org) => {
    setSelectedOrganization(org);
    setOrganizationForm({
      name: org.name,
      domain: org.domain || '',
      subdomain: org.subdomain || '',
      plan: org.plan || 'starter',
      status: org.status || 'active',
      settings: org.settings || organizationForm.settings,
      branding: org.branding || organizationForm.branding
    });
    setShowEditDialog(true);
  };

  const viewOrganizationDetails = (org) => {
    setSelectedOrganization(org);
    setShowDetailsDialog(true);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'suspended':
        return 'bg-yellow-100 text-yellow-800';
      case 'trial':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlanColor = (plan) => {
    switch (plan) {
      case 'enterprise':
        return 'bg-purple-100 text-purple-800';
      case 'professional':
        return 'bg-blue-100 text-blue-800';
      case 'starter':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateUsagePercentage = (current, limit) => {
    if (!limit || limit === 0) return 0;
    return Math.round((current / limit) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Tenant Management</h2>
          <p className="text-gray-600">Manage multi-tenant organizations and settings</p>
        </div>
        
        <Button onClick={() => setShowCreateDialog(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Organization
        </Button>
      </div>

      {/* Organizations Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Organizations</p>
                <p className="text-2xl font-bold">{organizations.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {organizations.filter(org => org.status === 'active').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Trial</p>
                <p className="text-2xl font-bold text-blue-600">
                  {organizations.filter(org => org.plan === 'trial').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-600" />
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold">
                  {Object.values(tenantStats).reduce((sum, stats) => sum + (stats?.userCount || 0), 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Organizations Table */}
      <Card>
        <CardHeader>
          <CardTitle>Organizations</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading organizations...</div>
          ) : organizations.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No organizations found. Create your first organization to get started.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {organizations.map((org) => {
                  const stats = tenantStats[org.id] || {};
                  const metrics = usageMetrics[org.id] || {};
                  
                  return (
                    <TableRow key={org.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{org.name}</div>
                          <div className="text-sm text-gray-500">
                            {org.subdomain ? `${org.subdomain}.deallab.com` : org.domain || 'No domain'}
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge className={getPlanColor(org.plan)}>
                          {org.plan || 'starter'}
                        </Badge>
                      </TableCell>
                      
                      <TableCell>
                        <Badge className={getStatusColor(org.status)}>
                          {org.status || 'active'}
                        </Badge>
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-sm">
                          {stats.userCount || 0} / {org.settings?.maxUsers || 10}
                        </div>
                        <Progress 
                          value={calculateUsagePercentage(stats.userCount || 0, org.settings?.maxUsers || 10)} 
                          className="w-16 h-1 mt-1"
                        />
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-sm">
                          <div>API: {metrics.apiCalls || 0}</div>
                          <div>Storage: {metrics.storageUsed || 0} MB</div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="text-sm">
                          {org.created_at 
                            ? formatDistanceToNow(new Date(org.created_at), { addSuffix: true })
                            : 'Unknown'
                          }
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => viewOrganizationDetails(org)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editOrganization(org)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteOrganization(org.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create Organization Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Create New Organization</DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="basic" className="w-full">
            <TabsList>
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="branding">Branding</TabsTrigger>
            </TabsList>
            
            <TabsContent value="basic" className="space-y-4">
              <div>
                <Label htmlFor="name">Organization Name</Label>
                <Input
                  id="name"
                  value={organizationForm.name}
                  onChange={(e) => setOrganizationForm({ ...organizationForm, name: e.target.value })}
                  placeholder="Acme Corporation"
                />
              </div>
              
              <div>
                <Label htmlFor="subdomain">Subdomain</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="subdomain"
                    value={organizationForm.subdomain}
                    onChange={(e) => setOrganizationForm({ ...organizationForm, subdomain: e.target.value })}
                    placeholder="acme"
                  />
                  <span className="text-sm text-gray-500">.deallab.com</span>
                </div>
              </div>
              
              <div>
                <Label htmlFor="domain">Custom Domain (Optional)</Label>
                <Input
                  id="domain"
                  value={organizationForm.domain}
                  onChange={(e) => setOrganizationForm({ ...organizationForm, domain: e.target.value })}
                  placeholder="deallab.acme.com"
                />
              </div>
              
              <div>
                <Label htmlFor="plan">Plan</Label>
                <Select
                  value={organizationForm.plan}
                  onValueChange={(value) => setOrganizationForm({ ...organizationForm, plan: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="starter">Starter</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>
            
            <TabsContent value="settings" className="space-y-4">
              <div>
                <Label htmlFor="maxUsers">Maximum Users</Label>
                <Input
                  id="maxUsers"
                  type="number"
                  value={organizationForm.settings.maxUsers}
                  onChange={(e) => setOrganizationForm({
                    ...organizationForm,
                    settings: { ...organizationForm.settings, maxUsers: parseInt(e.target.value) }
                  })}
                />
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Allow Invites</Label>
                  <Switch
                    checked={organizationForm.settings.allowInvites}
                    onCheckedChange={(checked) => setOrganizationForm({
                      ...organizationForm,
                      settings: { ...organizationForm.settings, allowInvites: checked }
                    })}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Allow Self Registration</Label>
                  <Switch
                    checked={organizationForm.settings.allowSelfRegistration}
                    onCheckedChange={(checked) => setOrganizationForm({
                      ...organizationForm,
                      settings: { ...organizationForm.settings, allowSelfRegistration: checked }
                    })}
                  />
                </div>
              </div>
              
              <div>
                <Label>Features</Label>
                <div className="space-y-2 mt-2">
                  {Object.entries(organizationForm.settings.features).map(([feature, enabled]) => (
                    <div key={feature} className="flex items-center justify-between">
                      <Label className="capitalize">{feature.replace(/([A-Z])/g, ' $1')}</Label>
                      <Switch
                        checked={enabled}
                        onCheckedChange={(checked) => setOrganizationForm({
                          ...organizationForm,
                          settings: {
                            ...organizationForm.settings,
                            features: { ...organizationForm.settings.features, [feature]: checked }
                          }
                        })}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="branding" className="space-y-4">
              <div>
                <Label htmlFor="primaryColor">Primary Color</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="primaryColor"
                    type="color"
                    value={organizationForm.branding.primaryColor}
                    onChange={(e) => setOrganizationForm({
                      ...organizationForm,
                      branding: { ...organizationForm.branding, primaryColor: e.target.value }
                    })}
                    className="w-16 h-10"
                  />
                  <Input
                    value={organizationForm.branding.primaryColor}
                    onChange={(e) => setOrganizationForm({
                      ...organizationForm,
                      branding: { ...organizationForm.branding, primaryColor: e.target.value }
                    })}
                    placeholder="#3b82f6"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="logo">Logo URL</Label>
                <Input
                  id="logo"
                  value={organizationForm.branding.logo}
                  onChange={(e) => setOrganizationForm({
                    ...organizationForm,
                    branding: { ...organizationForm.branding, logo: e.target.value }
                  })}
                  placeholder="https://example.com/logo.png"
                />
              </div>
              
              <div>
                <Label htmlFor="favicon">Favicon URL</Label>
                <Input
                  id="favicon"
                  value={organizationForm.branding.favicon}
                  onChange={(e) => setOrganizationForm({
                    ...organizationForm,
                    branding: { ...organizationForm.branding, favicon: e.target.value }
                  })}
                  placeholder="https://example.com/favicon.ico"
                />
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={createOrganization}>
              Create Organization
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Organization Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Edit Organization: {selectedOrganization?.name}</DialogTitle>
          </DialogHeader>
          
          {/* Same form structure as create dialog */}
          <Tabs defaultValue="basic" className="w-full">
            <TabsList>
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
              <TabsTrigger value="branding">Branding</TabsTrigger>
            </TabsList>
            
            {/* Form content identical to create dialog */}
            <TabsContent value="basic" className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Organization Name</Label>
                <Input
                  id="edit-name"
                  value={organizationForm.name}
                  onChange={(e) => setOrganizationForm({ ...organizationForm, name: e.target.value })}
                  placeholder="Acme Corporation"
                />
              </div>
              
              <div>
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={organizationForm.status}
                  onValueChange={(value) => setOrganizationForm({ ...organizationForm, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="trial">Trial</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={updateOrganization}>
              Update Organization
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Organization Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Organization Details: {selectedOrganization?.name}</DialogTitle>
          </DialogHeader>
          
          {selectedOrganization && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="users">Users</TabsTrigger>
                <TabsTrigger value="usage">Usage</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium">Organization ID</div>
                    <div className="text-sm text-gray-600">{selectedOrganization.id}</div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium">Created At</div>
                    <div className="text-sm text-gray-600">
                      {selectedOrganization.created_at 
                        ? format(new Date(selectedOrganization.created_at), 'PPP')
                        : 'Unknown'
                      }
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium">Plan</div>
                    <Badge className={getPlanColor(selectedOrganization.plan)}>
                      {selectedOrganization.plan || 'starter'}
                    </Badge>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium">Status</div>
                    <Badge className={getStatusColor(selectedOrganization.status)}>
                      {selectedOrganization.status || 'active'}
                    </Badge>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="usage" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-sm font-medium mb-2">API Usage</div>
                      <div className="text-2xl font-bold">
                        {usageMetrics[selectedOrganization.id]?.apiCalls || 0}
                      </div>
                      <div className="text-xs text-gray-500">calls this month</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-sm font-medium mb-2">Storage Usage</div>
                      <div className="text-2xl font-bold">
                        {usageMetrics[selectedOrganization.id]?.storageUsed || 0} MB
                      </div>
                      <div className="text-xs text-gray-500">of allocated storage</div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TenantManagementDashboard;
