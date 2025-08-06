import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Building2,
  Star,
  DollarSign,
  Calendar,
  Eye,
  Edit,
  Trash2,
  Plus,
  MapPin,
  Phone,
  Mail,
  Globe,
  Users,
  Award,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';

const VendorDatabase = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');

  const [vendors] = useState([
    {
      id: 1,
      name: 'Legal Partners LLC',
      category: 'Legal',
      rating: 4.8,
      totalSpend: 850000,
      contractValue: 120000,
      location: 'New York, NY',
      contact: 'john.smith@legalpartners.com',
      phone: '+1 (555) 123-4567',
      website: 'www.legalpartners.com',
      employees: '50-100',
      established: 2008,
      lastEngagement: '2024-01-15',
      status: 'Active',
      services: ['M&A Advisory', 'Corporate Law', 'Compliance'],
      certifications: ['ISO 9001', 'ABA Certified'],
      performance: {
        onTime: 95,
        quality: 92,
        responsiveness: 88
      }
    },
    {
      id: 2,
      name: 'Tech Solutions Pro',
      category: 'IT Services',
      rating: 4.6,
      totalSpend: 650000,
      contractValue: 85000,
      location: 'San Francisco, CA',
      contact: 'sarah.johnson@techsolutions.com',
      phone: '+1 (555) 987-6543',
      website: 'www.techsolutions.com',
      employees: '100-250',
      established: 2012,
      lastEngagement: '2024-01-20',
      status: 'Active',
      services: ['Cloud Infrastructure', 'Security', 'Data Analytics'],
      certifications: ['AWS Partner', 'SOC 2 Type II'],
      performance: {
        onTime: 89,
        quality: 94,
        responsiveness: 91
      }
    },
    {
      id: 3,
      name: 'Strategic Consulting Group',
      category: 'Consulting',
      rating: 4.3,
      totalSpend: 1200000,
      contractValue: 200000,
      location: 'Chicago, IL',
      contact: 'mike.davis@strategicgroup.com',
      phone: '+1 (555) 456-7890',
      website: 'www.strategicgroup.com',
      employees: '250-500',
      established: 2005,
      lastEngagement: '2024-01-10',
      status: 'Active',
      services: ['Strategy Development', 'Process Optimization', 'Change Management'],
      certifications: ['PMI Certified', 'Six Sigma Black Belt'],
      performance: {
        onTime: 87,
        quality: 89,
        responsiveness: 85
      }
    },
    {
      id: 4,
      name: 'Facilities Management Inc',
      category: 'Facilities',
      rating: 4.1,
      totalSpend: 420000,
      contractValue: 55000,
      location: 'Boston, MA',
      contact: 'lisa.wilson@facilities.com',
      phone: '+1 (555) 321-0987',
      website: 'www.facilities.com',
      employees: '500+',
      established: 1998,
      lastEngagement: '2024-01-18',
      status: 'Under Review',
      services: ['Building Maintenance', 'Security', 'Cleaning Services'],
      certifications: ['LEED Certified', 'BOMA Member'],
      performance: {
        onTime: 78,
        quality: 82,
        responsiveness: 76
      }
    }
  ]);

  const categories = ['all', 'Legal', 'IT Services', 'Consulting', 'Facilities', 'Finance', 'HR'];

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor.services.some(service => service.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || vendor.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const sortedVendors = [...filteredVendors].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'rating':
        return b.rating - a.rating;
      case 'spend':
        return b.totalSpend - a.totalSpend;
      case 'performance':
        return (b.performance.onTime + b.performance.quality + b.performance.responsiveness) / 3 -
               (a.performance.onTime + a.performance.quality + a.performance.responsiveness) / 3;
      default:
        return 0;
    }
  });

  const VendorCard = ({ vendor }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg shadow-sm border border-border p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">{vendor.name}</h3>
            <p className="text-sm text-muted-foreground">{vendor.category}</p>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Star className="h-4 w-4 text-yellow-400 fill-current" />
          <span className="text-sm font-medium text-foreground">{vendor.rating}</span>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Annual Spend</span>
          <span className="font-medium">${(vendor.totalSpend / 1000).toFixed(0)}K</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Contract Value</span>
          <span className="font-medium">${(vendor.contractValue / 1000).toFixed(0)}K</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Location</span>
          <span className="font-medium">{vendor.location}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Status</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            vendor.status === 'Active' ? 'bg-success/10 text-green-800' :
            vendor.status === 'Under Review' ? 'bg-warning/10 text-yellow-800' :
            'bg-muted text-foreground'
          }`}>
            {vendor.status}
          </span>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-muted-foreground mb-2">Services</p>
        <div className="flex flex-wrap gap-1">
          {vendor.services.slice(0, 3).map((service, index) => (
            <span key={index} className="px-2 py-1 bg-primary/5 text-primary text-xs rounded-md">
              {service}
            </span>
          ))}
          {vendor.services.length > 3 && (
            <span className="px-2 py-1 bg-muted/50 text-muted-foreground text-xs rounded-md">
              +{vendor.services.length - 3} more
            </span>
          )}
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-muted-foreground mb-2">Performance Score</p>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full"
            style={{
              width: `${(vendor.performance.onTime + vendor.performance.quality + vendor.performance.responsiveness) / 3}%`
            }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          {Math.round((vendor.performance.onTime + vendor.performance.quality + vendor.performance.responsiveness) / 3)}% overall
        </p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md">
            <Eye className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-success hover:bg-success/5 rounded-md">
            <Edit className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-destructive hover:bg-destructive/5 rounded-md">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center space-x-2">
          <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md">
            <Phone className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md">
            <Mail className="h-4 w-4" />
          </button>
          <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 rounded-md">
            <Globe className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search vendors, services, or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="name">Sort by Name</option>
            <option value="rating">Sort by Rating</option>
            <option value="spend">Sort by Spend</option>
            <option value="performance">Sort by Performance</option>
          </select>
          <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            Add Vendor
          </button>
        </div>
      </div>

      {/* Results Summary */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {sortedVendors.length} of {vendors.length} vendors
          </p>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md ${
                viewMode === 'grid' ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-muted-foreground'
              }`}
            >
              <div className="grid grid-cols-2 gap-1 w-4 h-4">
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
              </div>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md ${
                viewMode === 'list' ? 'bg-primary/10 text-primary' : 'text-gray-400 hover:text-muted-foreground'
              }`}
            >
              <div className="space-y-1 w-4 h-4">
                <div className="bg-current h-1 rounded-sm"></div>
                <div className="bg-current h-1 rounded-sm"></div>
                <div className="bg-current h-1 rounded-sm"></div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Vendor Grid */}
      <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
        {sortedVendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>

      {sortedVendors.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-foreground">No vendors found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Try adjusting your search criteria or add a new vendor.
          </p>
          <div className="mt-6">
            <button className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Vendor
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorDatabase;