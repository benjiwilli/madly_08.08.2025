// Advanced Audit Logging & Compliance System
import React, { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabase';
import { useRBAC, PERMISSIONS } from '../../contexts/RBACContext';
import Button from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { 
  Shield, 
  Eye, 
  Download, 
  Filter,
  Calendar,
  User,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Search
} from 'lucide-react';

// Audit Event Types
export const AUDIT_EVENTS = {
  USER_LOGIN: 'user_login',
  USER_LOGOUT: 'user_logout',
  DEAL_CREATED: 'deal_created',
  DEAL_UPDATED: 'deal_updated',
  DEAL_DELETED: 'deal_deleted',
  MODEL_CREATED: 'model_created',
  MODEL_UPDATED: 'model_updated',
  MODEL_DELETED: 'model_deleted',
  USER_INVITED: 'user_invited',
  USER_ROLE_CHANGED: 'user_role_changed',
  DATA_EXPORTED: 'data_exported',
  SETTINGS_CHANGED: 'settings_changed',
  INTEGRATION_ACCESSED: 'integration_accessed',
  SECURITY_EVENT: 'security_event'
};

// Audit logging service
export class AuditLogger {
  static async logEvent({
    event_type,
    entity_type,
    entity_id,
    action,
    details = {},
    ip_address = null,
    user_agent = null
  }) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const auditLog = {
        event_type,
        entity_type,
        entity_id,
        action,
        details: JSON.stringify(details),
        user_id: user?.id,
        ip_address: ip_address || await this.getClientIP(),
        user_agent: user_agent || navigator.userAgent,
        timestamp: new Date().toISOString()
      };

      const { error } = await supabase
        .from('audit_logs')
        .insert(auditLog);

      if (error) {
        console.error('Audit logging failed:', error);
      }
    } catch (error) {
      console.error('Audit logging error:', error);
    }
  }

  static async getClientIP() {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return 'unknown';
    }
  }
}

const AuditTrail = () => {
  const { hasPermission } = useRBAC();
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    event_type: '',
    user_id: '',
    entity_type: '',
    date_from: '',
    date_to: '',
    search: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    if (hasPermission(PERMISSIONS.VIEW_AUDIT_LOGS)) {
      loadAuditLogs();
    }
  }, [filters, currentPage]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('audit_logs')
        .select(`
          *,
          user_profiles(first_name, last_name, email)
        `, { count: 'exact' })
        .order('timestamp', { ascending: false })
        .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1);

      // Apply filters
      if (filters.event_type) {
        query = query.eq('event_type', filters.event_type);
      }
      if (filters.user_id) {
        query = query.eq('user_id', filters.user_id);
      }
      if (filters.entity_type) {
        query = query.eq('entity_type', filters.entity_type);
      }
      if (filters.date_from) {
        query = query.gte('timestamp', filters.date_from);
      }
      if (filters.date_to) {
        query = query.lte('timestamp', filters.date_to);
      }
      if (filters.search) {
        query = query.or(
          `action.ilike.%${filters.search}%,details.ilike.%${filters.search}%`
        );
      }

      const { data, error, count } = await query;

      if (error) throw error;

      setAuditLogs(data || []);
      setTotalPages(Math.ceil(count / itemsPerPage));
    } catch (error) {
      console.error('Error loading audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportAuditLogs = async () => {
    try {
      // Log the export action
      await AuditLogger.logEvent({
        event_type: AUDIT_EVENTS.DATA_EXPORTED,
        entity_type: 'audit_logs',
        action: 'Export audit logs',
        details: { filters, timestamp: new Date().toISOString() }
      });

      // Export logic would go here
      alert('Audit logs export initiated. You will receive an email when ready.');
    } catch (error) {
      console.error('Error exporting audit logs:', error);
    }
  };

  const getEventIcon = (eventType) => {
    switch (eventType) {
      case AUDIT_EVENTS.USER_LOGIN:
      case AUDIT_EVENTS.USER_LOGOUT:
        return <User className="w-4 h-4 text-blue-500" />;
      case AUDIT_EVENTS.SECURITY_EVENT:
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case AUDIT_EVENTS.DATA_EXPORTED:
        return <Download className="w-4 h-4 text-purple-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getEventSeverity = (eventType) => {
    const highRisk = [
      AUDIT_EVENTS.SECURITY_EVENT,
      AUDIT_EVENTS.USER_ROLE_CHANGED,
      AUDIT_EVENTS.DATA_EXPORTED
    ];
    
    const mediumRisk = [
      AUDIT_EVENTS.DEAL_DELETED,
      AUDIT_EVENTS.MODEL_DELETED,
      AUDIT_EVENTS.SETTINGS_CHANGED
    ];

    if (highRisk.includes(eventType)) return 'high';
    if (mediumRisk.includes(eventType)) return 'medium';
    return 'low';
  };

  const AuditLogCard = ({ log }) => {
    const severity = getEventSeverity(log.event_type);
    
    return (
      <Card className={`mb-3 border-l-4 ${
        severity === 'high' ? 'border-l-red-500' : 
        severity === 'medium' ? 'border-l-yellow-500' : 
        'border-l-green-500'
      }`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              {getEventIcon(log.event_type)}
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="font-medium text-sm">{log.action}</h4>
                  <Badge variant={
                    severity === 'high' ? 'destructive' : 
                    severity === 'medium' ? 'default' : 
                    'secondary'
                  }>
                    {log.event_type.replace('_', ' ')}
                  </Badge>
                </div>
                
                <div className="text-xs text-gray-600 space-y-1">
                  <p>
                    <User className="w-3 h-3 inline mr-1" />
                    {log.user_profiles ? 
                      `${log.user_profiles.first_name} ${log.user_profiles.last_name}` : 
                      'System'
                    }
                  </p>
                  <p>
                    <Clock className="w-3 h-3 inline mr-1" />
                    {new Date(log.timestamp).toLocaleString()}
                  </p>
                  {log.ip_address && (
                    <p>IP: {log.ip_address}</p>
                  )}
                </div>

                {log.details && log.details !== '{}' && (
                  <div className="mt-2 text-xs">
                    <details className="cursor-pointer">
                      <summary className="text-blue-600 hover:text-blue-800">
                        View Details
                      </summary>
                      <pre className="mt-1 text-gray-600 whitespace-pre-wrap text-xs">
                        {JSON.stringify(JSON.parse(log.details), null, 2)}
                      </pre>
                    </details>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (!hasPermission(PERMISSIONS.VIEW_AUDIT_LOGS)) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to view audit logs.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Trail & Compliance</h1>
          <p className="text-gray-600">Monitor all system activities and security events</p>
        </div>
        
        {hasPermission(PERMISSIONS.EXPORT_DATA) && (
          <Button onClick={exportAuditLogs}>
            <Download className="w-4 h-4 mr-2" />
            Export Logs
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Filters & Search
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Event Type</label>
              <select
                value={filters.event_type}
                onChange={(e) => setFilters({...filters, event_type: e.target.value})}
                className="w-full border rounded-md px-3 py-2 text-sm"
              >
                <option value="">All Events</option>
                {Object.values(AUDIT_EVENTS).map((event) => (
                  <option key={event} value={event}>
                    {event.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Entity Type</label>
              <select
                value={filters.entity_type}
                onChange={(e) => setFilters({...filters, entity_type: e.target.value})}
                className="w-full border rounded-md px-3 py-2 text-sm"
              >
                <option value="">All Entities</option>
                <option value="deal">Deals</option>
                <option value="model">Models</option>
                <option value="user">Users</option>
                <option value="organization">Organization</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">From Date</label>
              <input
                type="date"
                value={filters.date_from}
                onChange={(e) => setFilters({...filters, date_from: e.target.value})}
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">To Date</label>
              <input
                type="date"
                value={filters.date_to}
                onChange={(e) => setFilters({...filters, date_to: e.target.value})}
                className="w-full border rounded-md px-3 py-2 text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  value={filters.search}
                  onChange={(e) => setFilters({...filters, search: e.target.value})}
                  placeholder="Search actions, details..."
                  className="w-full border rounded-md pl-10 pr-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 mt-4">
            <Button 
              onClick={loadAuditLogs}
              size="sm"
            >
              Apply Filters
            </Button>
            <Button 
              variant="outline"
              size="sm"
              onClick={() => {
                setFilters({
                  event_type: '',
                  user_id: '',
                  entity_type: '',
                  date_from: '',
                  date_to: '',
                  search: ''
                });
                setCurrentPage(1);
              }}
            >
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Activity className="w-6 h-6 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Total Events</p>
                <p className="text-lg font-bold">{auditLogs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Security Events</p>
                <p className="text-lg font-bold">
                  {auditLogs.filter(log => getEventSeverity(log.event_type) === 'high').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <User className="w-6 h-6 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Unique Users</p>
                <p className="text-lg font-bold">
                  {new Set(auditLogs.map(log => log.user_id)).size}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="w-6 h-6 text-purple-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Last 24h</p>
                <p className="text-lg font-bold">
                  {auditLogs.filter(log => 
                    new Date(log.timestamp) > new Date(Date.now() - 24*60*60*1000)
                  ).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Logs */}
      <div>
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {auditLogs.map((log) => (
              <AuditLogCard key={log.id} log={log} />
            ))}

            {/* Pagination */}
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-600">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AuditTrail;
