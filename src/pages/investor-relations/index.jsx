import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Calendar,
  FileText,
  PieChart,
  Clock,
  CheckCircle,
  AlertTriangle,
  Search,
  Mail,
  Plus,
  Filter
} from 'lucide-react';

// Layout Components
import PageScaffold from '../../components/layout/PageScaffold';
import PageToolbar from '../../components/layout/PageToolbar';
import Breadcrumb from '../../components/ui/Breadcrumb';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';

// Feature Components
import LPPortalDashboard from './components/LPPortalDashboard';
import QuarterlyReporting from './components/QuarterlyReporting';
import CapitalCallManagement from './components/CapitalCallManagement';
import InvestorMeetings from './components/InvestorMeetings';
import PerformanceAttribution from './components/PerformanceAttribution';
import InvestorCommunications from './components/InvestorCommunications';

/**
 * Investor Relations Center
 * Comprehensive LP communication, reporting, and relationship management platform
 * Core features: LP portal, quarterly reporting, capital calls, meeting management, performance attribution
 */

const defaultIRFilters = { text: '', type: '', status: '', rm: '', sort: { by: 'name', dir: 'asc' } };
const persistIRView = (k, v) => { try { localStorage.setItem(`ir:view:${k}`, JSON.stringify(v)); } catch {} };
const loadIRView = (k, fb) => { try { const r = localStorage.getItem(`ir:view:${k}`); return r ? JSON.parse(r) : fb; } catch { return fb; } };
const toCSV = (rows, headers) => { const cols = headers || Object.keys(rows[0]||{}); const esc = v => `${v??''}`.replaceAll('"','""'); return [cols.join(','), ...rows.map(r=> cols.map(c=>`"${esc(r[c])}"`).join(','))].join('\n'); };

const InvestorRelationsCenter = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [investors, setInvestors] = useState([]);
  const [reports, setReports] = useState([]);
  const [meetings, setMeetings] = useState([]);
  const [capitalCalls, setCapitalCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState(() => loadIRView('default', defaultIRFilters));

  const tabs = [
    { id: 'overview', label: 'Overview', icon: PieChart },
    { id: 'lp-portal', label: 'LP Portal', icon: Users },
    { id: 'reporting', label: 'Quarterly Reports', icon: FileText },
    { id: 'capital-calls', label: 'Capital Calls', icon: DollarSign },
    { id: 'meetings', label: 'Meetings', icon: Calendar },
    { id: 'performance', label: 'Performance Attribution', icon: TrendingUp },
    { id: 'communications', label: 'Communications', icon: Mail }
  ];

  useEffect(() => {
    loadInvestorData();
  }, []);

  const loadInvestorData = async () => {
    try {
      setLoading(true);
      
      // Simulate loading investor relations data
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      setInvestors([
        {
          id: 'lp_001',
          name: 'CalPERS',
          type: 'Public Pension',
          commitment: 50000000,
          funded: 32500000,
          distributed: 15000000,
          nav: 48750000,
          irr: 18.5,
          moic: 1.42,
          relationship_manager: 'Sarah Chen',
          status: 'active',
          vintage_year: 2022,
          last_contact: '2024-12-15'
        },
        {
          id: 'lp_002',
          name: 'Yale Endowment',
          type: 'Endowment',
          commitment: 25000000,
          funded: 16250000,
          distributed: 8500000,
          nav: 23100000,
          irr: 22.1,
          moic: 1.56,
          relationship_manager: 'Michael Torres',
          status: 'active',
          vintage_year: 2022,
          last_contact: '2024-12-10'
        }
      ]);

      setReports([
        {
          id: 'qr_001',
          quarter: 'Q4 2024',
          status: 'sent',
          date_sent: '2025-01-15',
          recipients: 24,
          type: 'Quarterly',
          size: '3.2 MB'
        },
        {
          id: 'qr_002',
          quarter: 'Q3 2024',
          status: 'sent',
          date_sent: '2024-10-15',
          recipients: 24,
          type: 'Quarterly',
          size: '2.8 MB'
        }
      ]);

      setMeetings([
        {
          id: 'mtg_001',
          title: 'Annual LP Meeting 2025',
          date: '2025-03-15',
          type: 'Annual Meeting',
          attendees: 18,
          status: 'scheduled',
          location: 'New York, NY'
        }
      ]);

      setCapitalCalls([
        {
          id: 'cc_001',
          number: 'CC-009',
          amount: 18500000,
          due_date: '2025-02-15',
          status: 'pending',
          response_rate: 85
        }
      ]);

    } catch (error) {
      console.error('Error loading investor data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredInvestors = useMemo(() => {
    const text = (searchQuery || filters.text || '').toLowerCase();
    const f = filters;
    return (investors||[]).filter(lp => {
      const matchesText = !text || lp.name.toLowerCase().includes(text) || lp.type.toLowerCase().includes(text) || (lp.relationship_manager||'').toLowerCase().includes(text);
      const matchesType = !f.type || lp.type === f.type;
      const matchesStatus = !f.status || lp.status === f.status;
      const matchesRM = !f.rm || lp.relationship_manager === f.rm;
      return matchesText && matchesType && matchesStatus && matchesRM;
    }).sort((a,b)=>{
      const { by, dir } = f.sort || { by: 'name', dir: 'asc' };
      const av = a[by]; const bv = b[by];
      const cmp = av > bv ? 1 : av < bv ? -1 : 0; return dir === 'desc' ? -cmp : cmp;
    });
  }, [investors, filters, searchQuery]);

  useEffect(()=> { persistIRView('default', { ...filters, text: searchQuery }); }, [filters, searchQuery]);

  const exportInvestorsCSV = () => {
    const rows = filteredInvestors.map(lp => ({ id: lp.id, name: lp.name, type: lp.type, commitment: lp.commitment, funded: lp.funded, distributed: lp.distributed, nav: lp.nav, irr: lp.irr, moic: lp.moic, rm: lp.relationship_manager, status: lp.status, vintage: lp.vintage_year }));
    const csv = toCSV(rows, ['id','name','type','commitment','funded','distributed','nav','irr','moic','rm','status','vintage']);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'investors.csv'; a.click(); URL.revokeObjectURL(url);
  };

  // Quick portfolio insight chip (simple heuristic)
  const riskLevel = useMemo(()=> {
    const atRisk = filteredInvestors.filter(lp => lp.status !== 'active' || (lp.irr||0) < 10).length;
    return atRisk > 5 ? 'high' : atRisk > 0 ? 'medium' : 'low';
  }, [filteredInvestors]);

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total LPs</p>
              <p className="text-3xl font-bold text-foreground">24</p>
            </div>
            <div className="p-3 bg-primary/5 rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-success">+2 new this quarter</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Commitments</p>
              <p className="text-3xl font-bold text-foreground">$500M</p>
            </div>
            <div className="p-3 bg-success/5 rounded-lg">
              <DollarSign className="text-success" size={24} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-success">98% of target reached</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Average IRR</p>
              <p className="text-3xl font-bold text-foreground">19.8%</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <TrendingUp className="text-primary" size={24} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-success">Top quartile performance</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Actions</p>
              <p className="text-3xl font-bold text-foreground">3</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <AlertTriangle className="text-warning" size={24} />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-warning">Capital call due Feb 15</p>
          </div>
        </div>
      </div>

      {/* Recent Activity & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-success/5 rounded-lg">
                <CheckCircle className="text-success" size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Q4 2024 reports sent</p>
                <p className="text-xs text-muted-foreground">January 15, 2025</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/5 rounded-lg">
                <Calendar className="text-primary" size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Annual LP meeting scheduled</p>
                <p className="text-xs text-muted-foreground">March 15, 2025</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <DollarSign className="text-primary" size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Capital call CC-008 completed</p>
                <p className="text-xs text-muted-foreground">December 30, 2024</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Upcoming Events</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <Clock className="text-warning" size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Capital Call CC-009 due</p>
                <p className="text-xs text-muted-foreground">February 15, 2025</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/5 rounded-lg">
                <FileText className="text-primary" size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Q1 2025 reporting deadline</p>
                <p className="text-xs text-muted-foreground">April 15, 2025</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-success/5 rounded-lg">
                <Calendar className="text-success" size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">Annual LP Meeting</p>
                <p className="text-xs text-muted-foreground">March 15, 2025</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button
            variant="outline"
            className="p-4 h-auto flex-col space-y-2"
            onClick={() => setActiveTab('reporting')}
          >
            <FileText size={24} className="text-primary" />
            <span className="text-sm font-medium">Generate Report</span>
          </Button>
          <Button
            variant="outline"
            className="p-4 h-auto flex-col space-y-2"
            onClick={() => setActiveTab('capital-calls')}
          >
            <DollarSign size={24} className="text-success" />
            <span className="text-sm font-medium">Capital Call</span>
          </Button>
          <Button
            variant="outline"
            className="p-4 h-auto flex-col space-y-2"
            onClick={() => setActiveTab('meetings')}
          >
            <Calendar size={24} className="text-primary" />
            <span className="text-sm font-medium">Schedule Meeting</span>
          </Button>
          <Button
            variant="outline"
            className="p-4 h-auto flex-col space-y-2"
            onClick={() => setActiveTab('communications')}
          >
            <Mail size={24} className="text-warning" />
            <span className="text-sm font-medium">Send Update</span>
          </Button>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'lp-portal':
        return <LPPortalDashboard investors={investors} />;
      case 'reporting':
        return <QuarterlyReporting reports={reports} investors={investors} />;
      case 'capital-calls':
        return <CapitalCallManagement capitalCalls={capitalCalls} investors={investors} />;
      case 'meetings':
        return <InvestorMeetings meetings={meetings} investors={investors} />;
      case 'performance':
        return <PerformanceAttribution investors={investors} />;
      case 'communications':
        return <InvestorCommunications investors={investors} />;
      default:
        return renderOverview();
    }
  };

  return (
    <PageScaffold
      header={
        <PageToolbar
          title="Investor Relations Center"
          icon={Users}
          actions={
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search investors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-card border border-border rounded">
                <Icon name="Brain" size={14} className="text-primary" />
                <span className="text-sm text-foreground">
                  {riskLevel === 'high' ? 'High Risk' : riskLevel === 'medium' ? 'Medium Risk' : 'All Good'}
                </span>
              </div>
              <Button variant="outline" onClick={() => setFilters(defaultIRFilters)}>
                <Filter size={16} className="mr-2" />
                Clear Filters
              </Button>
              <Button variant="outline" onClick={exportInvestorsCSV}>
                <FileText size={16} className="mr-2" />
                Export CSV
              </Button>
              <Button>
                <Plus size={16} className="mr-2" />
                Add Investor
              </Button>
            </div>
          }
          tabs={tabs.map(t => ({ id: t.id, label: t.label, icon: t.icon }))}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      }
    >
      {/* Breadcrumb under toolbar */}
      <div className="px-4 md:px-6">
        <Breadcrumb 
          items={[
            { label: 'Dashboard', path: '/dashboard', icon: 'Home' },
            { label: 'Investor Relations Center', path: '/investor-relations', active: true }
          ]}
          className="mt-1" 
        />
      </div>

      {/* Quiet KPI band */}
      <div className="px-4 md:px-6 mt-4">
        <div className="surface rhythm-card">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total LPs</p>
                  <p className="text-2xl font-semibold">24</p>
                </div>
                <div className="p-2 rounded-lg bg-primary/5">
                  <Users className="text-primary" size={20} />
                </div>
              </div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Commitments</p>
                  <p className="text-2xl font-semibold">$500M</p>
                </div>
                <div className="p-2 rounded-lg bg-success/5">
                  <DollarSign className="text-success" size={20} />
                </div>
              </div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Average IRR</p>
                  <p className="text-2xl font-semibold">19.8%</p>
                </div>
                <div className="p-2 rounded-lg bg-purple-50">
                  <TrendingUp className="text-primary" size={20} />
                </div>
              </div>
            </div>
            <div className="col-span-12 sm:col-span-6 lg:col-span-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Actions</p>
                  <p className="text-2xl font-semibold">3</p>
                </div>
                <div className="p-2 rounded-lg bg-orange-50">
                  <AlertTriangle className="text-warning" size={20} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Inject a compact filters bar above overview */}
      {activeTab === 'overview' && (
        <div className="px-4 md:px-6 mt-4">
          <div className="surface">
            <div className="rhythm-card">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <select value={filters.type} onChange={(e)=> setFilters(f=> ({...f, type: e.target.value}))} className="input">
                  <option value="">All Types</option>
                  <option value="Public Pension">Public Pension</option>
                  <option value="Endowment">Endowment</option>
                  <option value="Sovereign Wealth">Sovereign Wealth</option>
                  <option value="Family Office">Family Office</option>
                </select>
                <select value={filters.status} onChange={(e)=> setFilters(f=> ({...f, status: e.target.value}))} className="input">
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="prospect">Prospect</option>
                  <option value="inactive">Inactive</option>
                </select>
                <input className="input" placeholder="Relationship Manager" value={filters.rm}
                       onChange={(e)=> setFilters(f=> ({...f, rm: e.target.value}))} />
                <select value={filters.sort.by} onChange={(e)=> setFilters(f=> ({...f, sort: { ...f.sort, by: e.target.value }}))} className="input">
                  <option value="name">Name</option>
                  <option value="commitment">Commitment</option>
                  <option value="irr">IRR</option>
                  <option value="moic">MOIC</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content surface */}
      <div className="px-4 md:px-6 mt-6">
        <div className="surface-elevated rhythm-card">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12">{renderTabContent()}</div>
          </div>
        </div>
      </div>
    </PageScaffold>
  );
};

export default InvestorRelationsCenter;
