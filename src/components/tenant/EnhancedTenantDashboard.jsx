/**
 * Enhanced Tenant Management Dashboard
 * Phase 7.1: Complete multi-tenant administration interface
 * Advanced tenant creation, monitoring, and white-label configuration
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
  Globe,
  TrendingUp,
  Copy
} from 'lucide-react';
import { multiTenantDB } from '@/services/multiTenantDatabase';
import { format } from 'date-fns';

const EnhancedTenantDashboard = ({ 
  currentUser,
  onTenantSelect,
  onTenantUpdate 
}) => {
  // State management
  const [tenants, setTenants] = useState([]);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [tenantStats, setTenantStats] = useState({});

  // Form state
  const [tenantForm, setTenantForm] = useState({
    name: '',
    subdomain: '',
    customDomain: '',
    plan: 'professional',
    status: 'active',
    maxUsers: 25,
    maxDeals: 500,
    features: {
      dealPipeline: true,
      financialModeling: true,
      analytics: true,
      reporting: true,
      integrations: true,
      workflowAutomation: true,
      aiAssistant: true,
      whiteLabel: false,
      customDomain: false,
      ssoIntegration: false
    },
    branding: {
      primaryColor: '#3b82f6',
      secondaryColor: '#1e40af',
      logo: '',
      favicon: '',
      customCss: ''
    },
    settings: {
      timezone: 'UTC',
      currency: 'USD',
      dateFormat: 'MM/dd/yyyy',
      enableAuditLog: true,
      requireMFA: false,
      allowSelfRegistration: false,
      dataRetentionDays: 365
    }
  });

  // Load tenants and stats
  const loadTenants = useCallback(async () => {
    setLoading(true);
    try {
      // Load all tenants (super admin view)
      multiTenantDB.clearTenantContext();
      const { data: tenantsData, error } = await multiTenantDB.query('organizations', {
        operation: 'select',
        select: `
          *,
          tenant_settings (*),
          _count_profiles:profiles(count),
          _count_deals:deals(count)
        `,
        allowSuperAdmin: true,
        orderBy: { column: 'created_at', ascending: false }
      });

      if (error) {
        throw new Error(`Failed to load tenants: ${error.message}`);
      }

      setTenants(tenantsData || []);

      // Load usage stats for each tenant
      const statsPromises = tenantsData.map(async (tenant) => {
        try {
          const usage = await multiTenantDB.getTenantUsage(tenant.id);
          return [tenant.id, usage];
        } catch (error) {
          console.error(`Failed to load stats for tenant ${tenant.id}:`, error);
          return [tenant.id, null];
        }
      });

      const statsResults = await Promise.all(statsPromises);
      const stats = Object.fromEntries(statsResults.filter(([, usage]) => usage));
      setTenantStats(stats);

    } catch (error) {
      console.error('Failed to load tenants:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTenants();
  }, [loadTenants]);

  // Reset form
  const resetForm = () => {
    setTenantForm({
      name: '',
      subdomain: '',
      customDomain: '',
      plan: 'professional',
      status: 'active',
      maxUsers: 25,
      maxDeals: 500,
      features: {
        dealPipeline: true,
        financialModeling: true,
        analytics: true,
        reporting: true,
        integrations: true,
        workflowAutomation: true,
        aiAssistant: true,
        whiteLabel: false,
        customDomain: false,
        ssoIntegration: false
      },
      branding: {
        primaryColor: '#3b82f6',
        secondaryColor: '#1e40af',
        logo: '',
        favicon: '',
        customCss: ''
      },
      settings: {
        timezone: 'UTC',
        currency: 'USD',
        dateFormat: 'MM/dd/yyyy',
        enableAuditLog: true,
        requireMFA: false,
        allowSelfRegistration: false,
        dataRetentionDays: 365
      }
    });
  };

  // Create tenant
  const createTenant = async () => {
    try {
      setLoading(true);

      // Validate subdomain availability
      const subdomainAvailable = await validateSubdomainAvailability(tenantForm.subdomain);
      if (!subdomainAvailable) {
        throw new Error('Subdomain is already taken');
      }

      // Create tenant
      const tenant = await multiTenantDB.createTenant({
        name: tenantForm.name,
        subdomain: tenantForm.subdomain,
        subscription_plan: tenantForm.plan,
        status: tenantForm.status,
        max_users: tenantForm.maxUsers,
        max_deals: tenantForm.maxDeals
      });

      // Update tenant settings
      await multiTenantDB.updateTenantSettings(tenant.id, {
        features: tenantForm.features,
        branding: tenantForm.branding,
        preferences: tenantForm.settings
      });

      await loadTenants();
      setShowCreateDialog(false);
      resetForm();

      if (onTenantUpdate) {
        onTenantUpdate(tenant);
      }
    } catch (error) {
      console.error('Failed to create tenant:', error);
      alert('Failed to create tenant: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Update tenant
  const updateTenant = async () => {
    try {
      if (!selectedTenant) return;
      
      setLoading(true);

      // Update tenant basic info
      const { error: updateError } = await multiTenantDB.query('organizations', {
        operation: 'update',
        data: {
          name: tenantForm.name,
          subdomain: tenantForm.subdomain,
          subscription_plan: tenantForm.plan,
          status: tenantForm.status,
          max_users: tenantForm.maxUsers,
          max_deals: tenantForm.maxDeals
        },
        filters: { id: selectedTenant.id },
        allowSuperAdmin: true
      });

      if (updateError) {
        throw updateError;
      }

      // Update tenant settings
      await multiTenantDB.updateTenantSettings(selectedTenant.id, {
        features: tenantForm.features,
        branding: tenantForm.branding,
        preferences: tenantForm.settings
      });

      await loadTenants();
      setSelectedTenant(null);
      resetForm();

    } catch (error) {
      console.error('Failed to update tenant:', error);
      alert('Failed to update tenant: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete tenant
  const deleteTenant = async (tenantId) => {
    try {
      const confirmed = window.confirm(
        'Are you sure you want to delete this tenant? This action cannot be undone.'
      );
      
      if (!confirmed) return;

      await multiTenantDB.deleteTenant(tenantId);
      await loadTenants();
    } catch (error) {
      console.error('Failed to delete tenant:', error);
      alert('Failed to delete tenant: ' + error.message);
    }
  };

  // Validate subdomain availability
  const validateSubdomainAvailability = async (subdomain) => {
    try {
      const { data, error } = await multiTenantDB.query('organizations', {
        operation: 'select',
        select: 'id',
        filters: { subdomain },
        allowSuperAdmin: true
      });

      return !error && (!data || data.length === 0);
    } catch (error) {
      return false;
    }
  };

  // Edit tenant (placeholder for future implementation)
  const editTenant = (tenant) => {
    setSelectedTenant(tenant);
    setTenantForm({
      name: tenant.name,
      subdomain: tenant.subdomain || '',
      customDomain: tenant.custom_domain || '',
      plan: tenant.subscription_plan || 'professional',
      status: tenant.status || 'active',
      maxUsers: tenant.max_users || 25,
      maxDeals: tenant.max_deals || 500,
      features: tenant.tenant_settings?.features || tenantForm.features,
      branding: tenant.tenant_settings?.branding || tenantForm.branding,
      settings: tenant.tenant_settings?.preferences || tenantForm.settings
    });
    // Edit dialog would be opened here
    console.log('Edit tenant:', tenant.id);
  };

  // View tenant details (placeholder for future implementation)
  const viewTenantDetails = (tenant) => {
    setSelectedTenant(tenant);
    // Details dialog would be opened here
    console.log('View tenant details:', tenant.id);
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'trial':
        return 'bg-blue-100 text-blue-800';
      case 'suspended':
        return 'bg-yellow-100 text-yellow-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get plan color
  const getPlanColor = (plan) => {
    switch (plan) {
      case 'basic':
        return 'bg-gray-100 text-gray-800';
      case 'professional':
        return 'bg-blue-100 text-blue-800';
      case 'enterprise':
        return 'bg-purple-100 text-purple-800';
      case 'custom':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Calculate usage percentage
  const getUsagePercentage = (used, limit) => {
    return limit > 0 ? Math.min((used / limit) * 100, 100) : 0;
  };

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tenant Management</h1>
          <p className="text-gray-600">Manage multi-tenant organizations and configurations</p>
        </div>
        <Button onClick={() => setShowCreateDialog(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create Tenant
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Tenants</p>
                <p className="text-2xl font-bold">{tenants.length}</p>
              </div>
              <Building2 className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Tenants</p>
                <p className="text-2xl font-bold">
                  {tenants.filter(t => t.status === 'active').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold">
                  {Object.values(tenantStats).reduce((sum, stats) => sum + (stats?.users || 0), 0)}
                </p>
              </div>
              <Users className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Deals</p>
                <p className="text-2xl font-bold">
                  {Object.values(tenantStats).reduce((sum, stats) => sum + (stats?.deals || 0), 0)}
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tenants Table */}
      <Card>
        <CardHeader>
          <CardTitle>Organizations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organization</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Users</TableHead>
                  <TableHead>Deals</TableHead>
                  <TableHead>Storage</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tenants.map((tenant) => {
                  const stats = tenantStats[tenant.id];
                  return (
                    <TableRow key={tenant.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{tenant.name}</div>
                          <div className="text-sm text-gray-500">{tenant.id}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {tenant.subdomain && (
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                {tenant.subdomain}.deallab.com
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(`${tenant.subdomain}.deallab.com`)}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                          {tenant.custom_domain && (
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                <Globe className="w-3 h-3 mr-1" />
                                {tenant.custom_domain}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(tenant.custom_domain)}
                              >
                                <Copy className="w-3 h-3" />
                              </Button>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPlanColor(tenant.subscription_plan)}>
                          {tenant.subscription_plan}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(tenant.status)}>
                          {tenant.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div>{stats?.users || 0} / {tenant.max_users || 25}</div>
                          <Progress 
                            value={getUsagePercentage(stats?.users || 0, tenant.max_users || 25)} 
                            className="h-1"
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div>{stats?.deals || 0} / {tenant.max_deals || 500}</div>
                          <Progress 
                            value={getUsagePercentage(stats?.deals || 0, tenant.max_deals || 500)} 
                            className="h-1"
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div>{stats?.storage || 0} MB / 1000 MB</div>
                          <Progress 
                            value={getUsagePercentage(stats?.storage || 0, 1000)} 
                            className="h-1"
                          />
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(new Date(tenant.created_at), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => viewTenantDetails(tenant)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editTenant(tenant)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteTenant(tenant.id)}
                            className="text-red-600 hover:text-red-800"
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
          </div>
        </CardContent>
      </Card>

      {/* Create Tenant Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Tenant</DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="features">Features</TabsTrigger>
              <TabsTrigger value="branding">Branding</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            
            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Organization Name</Label>
                  <Input
                    id="name"
                    value={tenantForm.name}
                    onChange={(e) => setTenantForm({ ...tenantForm, name: e.target.value })}
                    placeholder="Acme Corporation"
                  />
                </div>
                
                <div>
                  <Label htmlFor="subdomain">Subdomain</Label>
                  <div className="flex">
                    <Input
                      id="subdomain"
                      value={tenantForm.subdomain}
                      onChange={(e) => setTenantForm({ ...tenantForm, subdomain: e.target.value })}
                      placeholder="acme"
                    />
                    <span className="ml-2 self-center text-sm text-gray-500">.deallab.com</span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="plan">Subscription Plan</Label>
                  <Select
                    value={tenantForm.plan}
                    onValueChange={(value) => setTenantForm({ ...tenantForm, plan: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">Basic</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="enterprise">Enterprise</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select
                    value={tenantForm.status}
                    onValueChange={(value) => setTenantForm({ ...tenantForm, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="trial">Trial</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="maxUsers">Max Users</Label>
                  <Input
                    id="maxUsers"
                    type="number"
                    value={tenantForm.maxUsers}
                    onChange={(e) => setTenantForm({ ...tenantForm, maxUsers: parseInt(e.target.value) })}
                  />
                </div>

                <div>
                  <Label htmlFor="maxDeals">Max Deals</Label>
                  <Input
                    id="maxDeals"
                    type="number"
                    value={tenantForm.maxDeals}
                    onChange={(e) => setTenantForm({ ...tenantForm, maxDeals: parseInt(e.target.value) })}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="features" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(tenantForm.features).map(([feature, enabled]) => (
                  <div key={feature} className="flex items-center justify-between p-3 border rounded">
                    <Label className="capitalize font-medium">
                      {feature.replace(/([A-Z])/g, ' $1')}
                    </Label>
                    <Switch
                      checked={enabled}
                      onCheckedChange={(checked) => setTenantForm({
                        ...tenantForm,
                        features: { ...tenantForm.features, [feature]: checked }
                      })}
                    />
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="branding" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={tenantForm.branding.primaryColor}
                      onChange={(e) => setTenantForm({
                        ...tenantForm,
                        branding: { ...tenantForm.branding, primaryColor: e.target.value }
                      })}
                      className="w-16 h-10"
                    />
                    <Input
                      value={tenantForm.branding.primaryColor}
                      onChange={(e) => setTenantForm({
                        ...tenantForm,
                        branding: { ...tenantForm.branding, primaryColor: e.target.value }
                      })}
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={tenantForm.branding.secondaryColor}
                      onChange={(e) => setTenantForm({
                        ...tenantForm,
                        branding: { ...tenantForm.branding, secondaryColor: e.target.value }
                      })}
                      className="w-16 h-10"
                    />
                    <Input
                      value={tenantForm.branding.secondaryColor}
                      onChange={(e) => setTenantForm({
                        ...tenantForm,
                        branding: { ...tenantForm.branding, secondaryColor: e.target.value }
                      })}
                      placeholder="#1e40af"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="logo">Logo URL</Label>
                  <Input
                    id="logo"
                    value={tenantForm.branding.logo}
                    onChange={(e) => setTenantForm({
                      ...tenantForm,
                      branding: { ...tenantForm.branding, logo: e.target.value }
                    })}
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                <div>
                  <Label htmlFor="favicon">Favicon URL</Label>
                  <Input
                    id="favicon"
                    value={tenantForm.branding.favicon}
                    onChange={(e) => setTenantForm({
                      ...tenantForm,
                      branding: { ...tenantForm.branding, favicon: e.target.value }
                    })}
                    placeholder="https://example.com/favicon.ico"
                  />
                </div>

                <div>
                  <Label htmlFor="customCss">Custom CSS</Label>
                  <textarea
                    id="customCss"
                    value={tenantForm.branding.customCss}
                    onChange={(e) => setTenantForm({
                      ...tenantForm,
                      branding: { ...tenantForm.branding, customCss: e.target.value }
                    })}
                    placeholder="/* Custom CSS styles */"
                    className="w-full h-32 p-2 border rounded text-sm font-mono"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="space-y-4">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="timezone">Timezone</Label>
                    <Select
                      value={tenantForm.settings.timezone}
                      onValueChange={(value) => setTenantForm({
                        ...tenantForm,
                        settings: { ...tenantForm.settings, timezone: value }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="America/New_York">Eastern Time</SelectItem>
                        <SelectItem value="America/Chicago">Central Time</SelectItem>
                        <SelectItem value="America/Denver">Mountain Time</SelectItem>
                        <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={tenantForm.settings.currency}
                      onValueChange={(value) => setTenantForm({
                        ...tenantForm,
                        settings: { ...tenantForm.settings, currency: value }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="JPY">JPY</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dateFormat">Date Format</Label>
                    <Select
                      value={tenantForm.settings.dateFormat}
                      onValueChange={(value) => setTenantForm({
                        ...tenantForm,
                        settings: { ...tenantForm.settings, dateFormat: value }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="MM/dd/yyyy">MM/dd/yyyy</SelectItem>
                        <SelectItem value="dd/MM/yyyy">dd/MM/yyyy</SelectItem>
                        <SelectItem value="yyyy-MM-dd">yyyy-MM-dd</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dataRetention">Data Retention (days)</Label>
                    <Input
                      id="dataRetention"
                      type="number"
                      value={tenantForm.settings.dataRetentionDays}
                      onChange={(e) => setTenantForm({
                        ...tenantForm,
                        settings: { ...tenantForm.settings, dataRetentionDays: parseInt(e.target.value) }
                      })}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { key: 'enableAuditLog', label: 'Enable Audit Logging' },
                    { key: 'requireMFA', label: 'Require Multi-Factor Authentication' },
                    { key: 'allowSelfRegistration', label: 'Allow Self Registration' }
                  ].map(({ key, label }) => (
                    <div key={key} className="flex items-center justify-between">
                      <Label>{label}</Label>
                      <Switch
                        checked={tenantForm.settings[key]}
                        onCheckedChange={(checked) => setTenantForm({
                          ...tenantForm,
                          settings: { ...tenantForm.settings, [key]: checked }
                        })}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={createTenant} disabled={loading}>
              {loading ? 'Creating...' : 'Create Tenant'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Additional dialogs would be implemented here for edit, details, domain management, etc. */}
    </div>
  );
};

export default EnhancedTenantDashboard;
