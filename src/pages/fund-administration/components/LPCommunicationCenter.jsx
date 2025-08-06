/**
 * LP Communication Center
 * Investor engagement hub with communication tracking
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Send,
  Mail,
  Phone,
  Calendar,
  MessageSquare,
  Video,
  FileText,
  Bell,
  TrendingUp,
  Eye,
  Filter,
  Search,
  Plus,
  MoreHorizontal
} from 'lucide-react';

const LPCommunicationCenter = () => {
  const [activeView, setActiveView] = useState('dashboard');

  const [lpContacts] = useState([
    {
      id: 1,
      name: 'Sarah Chen',
      organization: 'Pension Fund Alpha',
      role: 'Chief Investment Officer',
      email: 'sarah.chen@pensionfundalpha.com',
      phone: '+1 (555) 123-4567',
      lastContact: '2024-12-28',
      engagement: 'High',
      totalInteractions: 24,
      preferredChannel: 'Email'
    },
    {
      id: 2,
      name: 'Michael Rodriguez',
      organization: 'Insurance Co Beta',
      role: 'Investment Director',
      email: 'm.rodriguez@insurancebeta.com',
      phone: '+1 (555) 234-5678',
      lastContact: '2024-12-25',
      engagement: 'Medium',
      totalInteractions: 18,
      preferredChannel: 'Phone'
    },
    {
      id: 3,
      name: 'Dr. Amanda Foster',
      organization: 'Sovereign Wealth Gamma',
      role: 'Portfolio Manager',
      email: 'a.foster@swgamma.gov',
      phone: '+1 (555) 345-6789',
      lastContact: '2024-12-30',
      engagement: 'High',
      totalInteractions: 32,
      preferredChannel: 'Video Call'
    }
  ]);

  const [recentCommunications] = useState([
    {
      id: 1,
      lpName: 'Pension Fund Alpha',
      contact: 'Sarah Chen',
      type: 'Email',
      subject: 'Q4 2024 Performance Review',
      date: '2024-12-28',
      status: 'Sent',
      opened: true,
      replied: false
    },
    {
      id: 2,
      lpName: 'Insurance Co Beta',
      contact: 'Michael Rodriguez',
      type: 'Phone Call',
      subject: 'Distribution Schedule Discussion',
      date: '2024-12-25',
      status: 'Completed',
      duration: '45 minutes'
    },
    {
      id: 3,
      lpName: 'Sovereign Wealth Gamma',
      contact: 'Dr. Amanda Foster',
      type: 'Video Call',
      subject: 'Annual Strategy Meeting',
      date: '2024-12-30',
      status: 'Scheduled',
      scheduled: '2025-01-15 14:00'
    }
  ]);

  const views = [
    { id: 'dashboard', label: 'Communication Dashboard', icon: Users },
    { id: 'contacts', label: 'LP Contacts', icon: Users },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'campaigns', label: 'Campaigns', icon: Send },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp }
  ];

  const getEngagementColor = (engagement) => {
    switch (engagement) {
      case 'High': return 'bg-success/10 text-green-800';
      case 'Medium': return 'bg-warning/10 text-yellow-800';
      case 'Low': return 'bg-destructive/10 text-red-800';
      default: return 'bg-muted text-foreground';
    }
  };

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total LPs</p>
              <p className="text-2xl font-bold text-foreground mt-1">24</p>
            </div>
            <div className="p-3 rounded-lg bg-primary/10 text-primary">
              <Users size={24} />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Messages Sent</p>
              <p className="text-2xl font-bold text-foreground mt-1">156</p>
              <p className="text-sm text-success mt-1">+12 this week</p>
            </div>
            <div className="p-3 rounded-lg bg-success/10 text-success">
              <Send size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Response Rate</p>
              <p className="text-2xl font-bold text-foreground mt-1">87%</p>
              <p className="text-sm text-success mt-1">+3% vs last month</p>
            </div>
            <div className="p-3 rounded-lg bg-purple-100 text-primary">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Meetings Scheduled</p>
              <p className="text-2xl font-bold text-foreground mt-1">8</p>
              <p className="text-sm text-primary mt-1">Next 30 days</p>
            </div>
            <div className="p-3 rounded-lg bg-orange-100 text-warning">
              <Calendar size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Communications */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Recent Communications</h3>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              New Message
            </button>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {recentCommunications.map((comm) => (
              <div key={comm.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${
                    comm.type === 'Email' ? 'bg-primary/10 text-primary' :
                    comm.type === 'Phone Call' ? 'bg-success/10 text-success' :
                    'bg-purple-100 text-primary'
                  }`}>
                    {comm.type === 'Email' && <Mail size={20} />}
                    {comm.type === 'Phone Call' && <Phone size={20} />}
                    {comm.type === 'Video Call' && <Video size={20} />}
                  </div>
                  <div>
                    <div className="font-medium text-foreground">{comm.subject}</div>
                    <div className="text-sm text-muted-foreground">{comm.lpName} • {comm.contact}</div>
                    <div className="text-sm text-muted-foreground">{comm.date}</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    comm.status === 'Sent' ? 'bg-success/10 text-green-800' :
                    comm.status === 'Completed' ? 'bg-primary/10 text-blue-800' :
                    'bg-warning/10 text-yellow-800'
                  }`}>
                    {comm.status}
                  </span>
                  {comm.opened !== undefined && (
                    <div className="text-xs text-muted-foreground mt-1">
                      {comm.opened ? '✓ Opened' : 'Not opened'}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Upcoming Meetings</h3>
          <div className="space-y-3">
            {[
              { date: '2025-01-15', time: '14:00', lp: 'Sovereign Wealth Gamma', type: 'Strategy Review' },
              { date: '2025-01-20', time: '10:00', lp: 'Pension Fund Alpha', type: 'Quarterly Check-in' },
              { date: '2025-01-25', time: '16:00', lp: 'Endowment Delta', type: 'Portfolio Update' }
            ].map((meeting, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <div className="font-medium text-foreground">{meeting.type}</div>
                  <div className="text-sm text-muted-foreground">{meeting.lp}</div>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  <div>{meeting.date}</div>
                  <div>{meeting.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Action Items</h3>
          <div className="space-y-3">
            {[
              { task: 'Follow up on Q4 distribution questions', lp: 'Insurance Co Beta', due: '2025-01-10' },
              { task: 'Send portfolio company updates', lp: 'Family Office Epsilon', due: '2025-01-12' },
              { task: 'Schedule annual meeting', lp: 'Pension Fund Alpha', due: '2025-01-15' }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                <div>
                  <div className="font-medium text-foreground">{item.task}</div>
                  <div className="text-sm text-muted-foreground">{item.lp}</div>
                </div>
                <div className="text-sm text-muted-foreground">Due: {item.due}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderContacts = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search contacts..."
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <select className="border border-border rounded-lg px-3 py-2">
              <option>All Organizations</option>
              <option>Pension Funds</option>
              <option>Insurance Companies</option>
              <option>Sovereign Wealth</option>
            </select>
            <button className="px-4 py-2 border border-border rounded-lg hover:bg-muted/50 transition-colors flex items-center">
              <Filter size={16} className="mr-2" />
              Filter
            </button>
          </div>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
            <Plus size={16} className="mr-2" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Organization</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Last Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Engagement</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Interactions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {lpContacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="font-medium text-foreground">{contact.name}</div>
                      <div className="text-sm text-muted-foreground">{contact.role}</div>
                      <div className="text-sm text-muted-foreground">{contact.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{contact.organization}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{contact.lastContact}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getEngagementColor(contact.engagement)}`}>
                      {contact.engagement}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{contact.totalInteractions}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-primary hover:text-blue-900">
                        <Mail size={16} />
                      </button>
                      <button className="text-success hover:text-green-900">
                        <Phone size={16} />
                      </button>
                      <button className="text-primary hover:text-purple-900">
                        <Calendar size={16} />
                      </button>
                      <button className="text-muted-foreground hover:text-foreground">
                        <MoreHorizontal size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard': return renderDashboard();
      case 'contacts': return renderContacts();
      case 'messages': return <div className="text-center py-12 text-muted-foreground">Messages view coming soon</div>;
      case 'campaigns': return <div className="text-center py-12 text-muted-foreground">Campaigns view coming soon</div>;
      case 'analytics': return <div className="text-center py-12 text-muted-foreground">Analytics view coming soon</div>;
      default: return renderDashboard();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-lg bg-teal-100 text-teal-600">
              <Users size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">LP Communication Center</h2>
              <p className="text-muted-foreground">Investor engagement hub with communication tracking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-2">
        <div className="flex space-x-1">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === view.id
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              <view.icon size={16} className="mr-2" />
              {view.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <motion.div
        key={activeView}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        {renderContent()}
      </motion.div>
    </div>
  );
};

export default LPCommunicationCenter;