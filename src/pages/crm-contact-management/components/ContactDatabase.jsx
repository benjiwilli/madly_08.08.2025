/**
 * Contact Database Component
 * Manages comprehensive contact database with search, filtering, and detailed profiles
 */

import React, { useState } from 'react';
import {
  Users,
  Eye,
  Edit,
  MoreHorizontal,
  Mail,
  Phone,
  Star,
  Calendar,
  MapPin,
  Upload,
  Download,
  UserPlus
} from 'lucide-react';

import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const ContactDatabase = () => {
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStage, setSelectedStage] = useState('all');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [filterPriority, setFilterPriority] = useState('all');
  const [contactType, setContactType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Sample contact data - in production this would come from APIs
  const [contacts] = useState([
    {
      id: 1,
      name: 'Sarah Chen',
      title: 'Managing Director',
      company: 'Healthcare Growth Partners',
      type: 'LP Investor',
      email: 'sarah.chen@hgp.com',
      phone: '+1 (555) 123-4567',
      location: 'New York, NY',
      lastContact: '2024-08-01',
      relationshipStage: 'Active Discussion',
      priority: 'HIGH',
      dealPotential: 75000000,
      investmentFocus: 'Healthcare Technology',
      checkSize: '25-100M',
      rating: 4.8,
      meetingCount: 12,
      notes: 'Interested in healthcare tech deals, prefers Series B+ investments',
      tags: ['Healthcare', 'Growth', 'LP'],
      avatar: null
    },
    {
      id: 2,
      name: 'Michael Rodriguez',
      title: 'Chief Executive Officer',
      company: 'TechFlow Solutions',
      type: 'Management Team',
      email: 'mrodriguez@techflow.com',
      phone: '+1 (555) 987-6543',
      location: 'Austin, TX',
      lastContact: '2024-07-30',
      relationshipStage: 'Due Diligence',
      priority: 'HIGH',
      dealPotential: 125000000,
      investmentFocus: 'SaaS Technology',
      checkSize: '50-200M',
      rating: 4.9,
      meetingCount: 8,
      notes: 'Potential acquisition target, strong SaaS metrics',
      tags: ['SaaS', 'Technology', 'CEO'],
      avatar: null
    },
    {
      id: 3,
      name: 'Jennifer Walsh',
      title: 'Investment Committee Member',
      company: 'Pension Fund Associates',
      type: 'LP Investor',
      email: 'j.walsh@pfa.org',
      phone: '+1 (555) 456-7890',
      location: 'Chicago, IL',
      lastContact: '2024-07-28',
      relationshipStage: 'First Meeting',
      priority: 'MEDIUM',
      dealPotential: 50000000,
      investmentFocus: 'ESG Investments',
      checkSize: '10-50M',
      rating: 4.2,
      meetingCount: 3,
      notes: 'New LP prospect, focusing on ESG investments',
      tags: ['ESG', 'Pension', 'LP'],
      avatar: null
    },
    {
      id: 4,
      name: 'David Kim',
      title: 'Partner',
      company: 'Legal Partners LLP',
      type: 'Legal Counsel',
      email: 'dkim@legalpartners.com',
      phone: '+1 (555) 234-5678',
      location: 'San Francisco, CA',
      lastContact: '2024-07-25',
      relationshipStage: 'Portfolio',
      priority: 'MEDIUM',
      dealPotential: 5000000,
      investmentFocus: 'Legal Services',
      checkSize: 'Service Provider',
      rating: 4.6,
      meetingCount: 15,
      notes: 'Primary legal counsel for fund formation and M&A transactions',
      tags: ['Legal', 'M&A', 'Services'],
      avatar: null
    },
    {
      id: 5,
      name: 'Amanda Foster',
      title: 'Chief Financial Officer',
      company: 'Growth Dynamics Inc',
      type: 'Management Team',
      email: 'afoster@growthdynamics.com',
      phone: '+1 (555) 345-6789',
      location: 'Boston, MA',
      lastContact: '2024-07-22',
      relationshipStage: 'Term Sheet',
      priority: 'HIGH',
      dealPotential: 85000000,
      investmentFocus: 'B2B Software',
      checkSize: '30-150M',
      rating: 4.7,
      meetingCount: 6,
      notes: 'Strong CFO with excellent financial controls, considering growth investment',
      tags: ['B2B', 'Software', 'CFO'],
      avatar: null
    },
    {
      id: 6,
      name: 'Robert Taylor',
      title: 'Managing Partner',
      company: 'Investment Advisory Services',
      type: 'Advisor',
      email: 'rtaylor@ias.com',
      phone: '+1 (555) 567-8901',
      location: 'Miami, FL',
      lastContact: '2024-07-20',
      relationshipStage: 'Active Discussion',
      priority: 'LOW',
      dealPotential: 15000000,
      investmentFocus: 'Advisory Services',
      checkSize: 'Service Provider',
      rating: 4.1,
      meetingCount: 9,
      notes: 'Provides strategic advisory services, good network for deal sourcing',
      tags: ['Advisory', 'Network', 'Services'],
      avatar: null
    }
  ]);

  const getPriorityColor = (priority) => {
    const colors = {
      HIGH: 'bg-destructive/10 text-red-800',
      MEDIUM: 'bg-orange-100 text-orange-800',
      LOW: 'bg-success/10 text-green-800'
    };
    return colors[priority] || 'bg-muted text-foreground';
  };

  const getStageColor = (stage) => {
    const colors = {
      'New Contact': 'bg-primary/10 text-blue-800',
      'First Meeting': 'bg-indigo-100 text-indigo-800',
      'Active Discussion': 'bg-purple-100 text-purple-800',
      'Due Diligence': 'bg-orange-100 text-orange-800',
      'Term Sheet': 'bg-warning/10 text-yellow-800',
      'Closing': 'bg-destructive/10 text-red-800',
      'Portfolio': 'bg-success/10 text-green-800',
      'Exit': 'bg-muted text-foreground'
    };
    return colors[stage] || 'bg-muted text-foreground';
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesType = contactType === 'All' || contact.type === contactType;
    const matchesSearch = !searchQuery || 
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === 'all' || contact.priority === filterPriority.toUpperCase();
    
    return matchesType && matchesSearch && matchesPriority;
  });

  const sortedContacts = [...filteredContacts].sort((a, b) => {
    switch (sortBy) {
      case 'lastContact':
        return new Date(b.lastContact) - new Date(a.lastContact);
      case 'name':
        return a.name.localeCompare(b.name);
      case 'priority':
        const priorityOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      case 'dealPotential':
        return b.dealPotential - a.dealPotential;
      default:
        return 0;
    }
  });

  const renderContactCard = (contact) => (
    <Card key={contact.id} className="hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">{contact.name}</h3>
              <p className="text-sm text-muted-foreground">{contact.title}</p>
              <p className="text-sm text-muted-foreground">{contact.company}</p>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            <Button size="sm" variant="ghost">
              <Eye className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost">
              <Edit className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center space-x-2 text-sm">
            <Mail className="w-4 h-4 text-gray-400" />
            <span className="text-muted-foreground">{contact.email}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <Phone className="w-4 h-4 text-gray-400" />
            <span className="text-muted-foreground">{contact.phone}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <MapPin className="w-4 h-4 text-gray-400" />
            <span className="text-muted-foreground">{contact.location}</span>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Badge className={getPriorityColor(contact.priority)}>
            {contact.priority}
          </Badge>
          <Badge className={getStageColor(contact.relationshipStage)}>
            {contact.relationshipStage}
          </Badge>
          <Badge variant="outline">{contact.type}</Badge>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Deal Potential</span>
            <span className="font-medium">
              ${contact.dealPotential ? (contact.dealPotential / 1000000).toFixed(0) + 'M' : 'N/A'}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-muted-foreground">Last Contact</span>
            <span className="font-medium">
              {new Date(contact.lastContact).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm mt-1">
            <span className="text-muted-foreground">Rating</span>
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="font-medium">{contact.rating}</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-sm text-muted-foreground line-clamp-2">{contact.notes}</p>
        </div>

        <div className="mt-4 flex justify-between">
          <Button size="sm" variant="outline">
            <Mail className="w-4 h-4 mr-1" />
            Email
          </Button>
          <Button size="sm" variant="outline">
            <Calendar className="w-4 h-4 mr-1" />
            Schedule
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderContactTable = () => (
    <Card>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Stage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Deal Potential
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Last Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedContacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-muted/50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                        <Users className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">{contact.name}</div>
                        <div className="text-sm text-muted-foreground">{contact.title}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-foreground">{contact.company}</div>
                    <div className="text-sm text-muted-foreground">{contact.location}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant="outline">{contact.type}</Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge className={getStageColor(contact.relationshipStage)}>
                      {contact.relationshipStage}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-foreground">
                      ${contact.dealPotential ? (contact.dealPotential / 1000000).toFixed(0) + 'M' : 'N/A'}
                    </div>
                    <Badge className={getPriorityColor(contact.priority)}>
                      {contact.priority}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                    {new Date(contact.lastContact).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-1">
                      <Button size="sm" variant="ghost">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Mail className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Database Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Contact Database ({sortedContacts.length} contacts)
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm">
                <Upload className="w-4 h-4 mr-1" />
                Import
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
              <Button variant="primary" size="sm">
                <UserPlus className="w-4 h-4 mr-1" />
                Add Contact
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-foreground mb-1">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="lastContact">Last Contact</option>
                <option value="name">Name</option>
                <option value="priority">Priority</option>
                <option value="dealPotential">Deal Potential</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-foreground mb-1">
                Filter by Priority
              </label>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="w-full border-border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Priorities</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-foreground mb-1">
                View Mode
              </label>
              <div className="flex space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'table' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                >
                  Table
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Display */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedContacts.map(renderContactCard)}
        </div>
      ) : (
        renderContactTable()
      )}

      {/* Empty State */}
      {sortedContacts.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No contacts found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or add a new contact to get started.
            </p>
            <Button variant="primary">
              <UserPlus className="w-4 h-4 mr-2" />
              Add New Contact
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ContactDatabase;
