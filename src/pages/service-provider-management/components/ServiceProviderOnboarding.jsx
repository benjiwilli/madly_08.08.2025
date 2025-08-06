import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus,
  Building2,
  FileText,
  Shield,
  CheckCircle,
  AlertCircle,
  Clock,
  Upload,
  Download,
  Users,
  Star,
  MapPin,
  Phone,
  Mail,
  Globe,
  Calendar,
  DollarSign,
  Award,
  X,
  Plus,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

const ServiceProviderOnboarding = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [showNewProviderForm, setShowNewProviderForm] = useState(false);
  const [formData, setFormData] = useState({
    basicInfo: {
      companyName: '',
      category: '',
      description: '',
      website: '',
      establishedYear: '',
      employeeCount: '',
      headquarters: ''
    },
    contacts: {
      primaryContact: '',
      email: '',
      phone: '',
      alternateContact: '',
      alternateEmail: '',
      alternatePhone: ''
    },
    services: {
      primaryServices: [],
      specializations: [],
      certifications: [],
      serviceAreas: []
    },
    compliance: {
      insurance: false,
      background: false,
      financials: false,
      references: false,
      agreements: false
    },
    documents: []
  });

  const [onboardingPipeline] = useState([
    {
      id: 1,
      companyName: 'Digital Innovation Labs',
      category: 'IT Services',
      contact: 'Alex Thompson',
      email: 'alex@digitalinnovation.com',
      status: 'Document Review',
      progress: 75,
      submittedDate: '2024-01-18',
      assignedTo: 'Sarah Johnson',
      nextAction: 'Final compliance check',
      documents: ['Insurance Certificate', 'Service Agreement', 'References']
    },
    {
      id: 2,
      companyName: 'Global Consulting Partners',
      category: 'Consulting',
      contact: 'Maria Rodriguez',
      email: 'maria@globalconsulting.com',
      status: 'Initial Review',
      progress: 45,
      submittedDate: '2024-01-20',
      assignedTo: 'Mike Davis',
      nextAction: 'Background verification',
      documents: ['Company Profile', 'Financial Statements']
    },
    {
      id: 3,
      companyName: 'Legal Excellence Group',
      category: 'Legal',
      contact: 'David Chen',
      email: 'david@legalexcellence.com',
      status: 'Pending Documents',
      progress: 20,
      submittedDate: '2024-01-22',
      assignedTo: 'Lisa Wilson',
      nextAction: 'Request missing documents',
      documents: ['Company Registration']
    }
  ]);

  const steps = [
    { id: 1, title: 'Basic Information', icon: Building2 },
    { id: 2, title: 'Contact Details', icon: Users },
    { id: 3, title: 'Services & Capabilities', icon: Star },
    { id: 4, title: 'Compliance & Documentation', icon: Shield },
    { id: 5, title: 'Review & Submit', icon: CheckCircle }
  ];

  const categories = [
    'Legal Services',
    'IT Services',
    'Consulting',
    'Financial Services',
    'HR Services',
    'Facilities Management',
    'Marketing & PR',
    'Other'
  ];

  const employeeRanges = [
    '1-10',
    '11-50',
    '51-100',
    '101-250',
    '251-500',
    '500+'
  ];

  const statusColors = {
    'Document Review': 'bg-primary/10 text-blue-800',
    'Initial Review': 'bg-warning/10 text-yellow-800',
    'Pending Documents': 'bg-destructive/10 text-red-800',
    'Approved': 'bg-success/10 text-green-800',
    'Rejected': 'bg-muted text-foreground'
  };

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleArrayChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: [...prev[section][field], value]
      }
    }));
  };

  const removeArrayItem = (section, field, index) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: prev[section][field].filter((_, i) => i !== index)
      }
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  value={formData.basicInfo.companyName}
                  onChange={(e) => handleInputChange('basicInfo', 'companyName', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter company name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Category *
                </label>
                <select
                  value={formData.basicInfo.category}
                  onChange={(e) => handleInputChange('basicInfo', 'category', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Website
                </label>
                <input
                  type="url"
                  value={formData.basicInfo.website}
                  onChange={(e) => handleInputChange('basicInfo', 'website', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Established Year
                </label>
                <input
                  type="number"
                  value={formData.basicInfo.establishedYear}
                  onChange={(e) => handleInputChange('basicInfo', 'establishedYear', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="2020"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Employee Count
                </label>
                <select
                  value={formData.basicInfo.employeeCount}
                  onChange={(e) => handleInputChange('basicInfo', 'employeeCount', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select range</option>
                  {employeeRanges.map(range => (
                    <option key={range} value={range}>{range}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Headquarters
                </label>
                <input
                  type="text"
                  value={formData.basicInfo.headquarters}
                  onChange={(e) => handleInputChange('basicInfo', 'headquarters', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="City, State/Country"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Company Description
              </label>
              <textarea
                value={formData.basicInfo.description}
                onChange={(e) => handleInputChange('basicInfo', 'description', e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Brief description of the company and its services"
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Primary Contact Name *
                </label>
                <input
                  type="text"
                  value={formData.contacts.primaryContact}
                  onChange={(e) => handleInputChange('contacts', 'primaryContact', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={formData.contacts.email}
                  onChange={(e) => handleInputChange('contacts', 'email', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="email@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={formData.contacts.phone}
                  onChange={(e) => handleInputChange('contacts', 'phone', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Alternate Contact Name
                </label>
                <input
                  type="text"
                  value={formData.contacts.alternateContact}
                  onChange={(e) => handleInputChange('contacts', 'alternateContact', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Alternate Email
                </label>
                <input
                  type="email"
                  value={formData.contacts.alternateEmail}
                  onChange={(e) => handleInputChange('contacts', 'alternateEmail', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="backup@company.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Alternate Phone
                </label>
                <input
                  type="tel"
                  value={formData.contacts.alternatePhone}
                  onChange={(e) => handleInputChange('contacts', 'alternatePhone', e.target.value)}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+1 (555) 987-6543"
                />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Primary Services
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.services.primaryServices.map((service, index) => (
                  <span key={index} className="inline-flex items-center px-3 py-1 bg-primary/10 text-blue-800 text-sm rounded-full">
                    {service}
                    <button
                      onClick={() => removeArrayItem('services', 'primaryServices', index)}
                      className="ml-2 text-primary hover:text-blue-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add service"
                  className="flex-1 px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.target.value.trim()) {
                      handleArrayChange('services', 'primaryServices', e.target.value.trim());
                      e.target.value = '';
                    }
                  }}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Specializations
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.services.specializations.map((spec, index) => (
                  <span key={index} className="inline-flex items-center px-3 py-1 bg-success/10 text-green-800 text-sm rounded-full">
                    {spec}
                    <button
                      onClick={() => removeArrayItem('services', 'specializations', index)}
                      className="ml-2 text-success hover:text-green-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                placeholder="Add specialization"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    handleArrayChange('services', 'specializations', e.target.value.trim());
                    e.target.value = '';
                  }
                }}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Certifications
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.services.certifications.map((cert, index) => (
                  <span key={index} className="inline-flex items-center px-3 py-1 bg-purple-100 text-purple-800 text-sm rounded-full">
                    {cert}
                    <button
                      onClick={() => removeArrayItem('services', 'certifications', index)}
                      className="ml-2 text-primary hover:text-purple-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                type="text"
                placeholder="Add certification"
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    handleArrayChange('services', 'certifications', e.target.value.trim());
                    e.target.value = '';
                  }
                }}
              />
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="bg-muted/50 p-4 rounded-lg">
              <h4 className="font-medium text-foreground mb-4">Required Documentation</h4>
              <div className="space-y-3">
                {[
                  { key: 'insurance', label: 'Insurance Certificate' },
                  { key: 'background', label: 'Background Check Results' },
                  { key: 'financials', label: 'Financial Statements' },
                  { key: 'references', label: 'Client References' },
                  { key: 'agreements', label: 'Service Agreements Template' }
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-3 bg-white rounded border">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.compliance[item.key]}
                        onChange={(e) => handleInputChange('compliance', item.key, e.target.checked)}
                        className="h-4 w-4 text-primary focus:ring-blue-500 border-border rounded"
                      />
                      <label className="ml-3 text-sm font-medium text-foreground">
                        {item.label}
                      </label>
                    </div>
                    <button className="inline-flex items-center px-3 py-1 border border-border rounded-md text-sm font-medium text-foreground bg-white hover:bg-muted/50">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <div className="bg-muted/50 p-6 rounded-lg">
              <h4 className="font-medium text-foreground mb-4">Review Application</h4>
              <div className="space-y-4">
                <div>
                  <h5 className="font-medium text-foreground">Basic Information</h5>
                  <p className="text-sm text-muted-foreground">
                    {formData.basicInfo.companyName} - {formData.basicInfo.category}
                  </p>
                </div>
                <div>
                  <h5 className="font-medium text-foreground">Primary Contact</h5>
                  <p className="text-sm text-muted-foreground">
                    {formData.contacts.primaryContact} - {formData.contacts.email}
                  </p>
                </div>
                <div>
                  <h5 className="font-medium text-foreground">Services</h5>
                  <p className="text-sm text-muted-foreground">
                    {formData.services.primaryServices.join(', ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const OnboardingPipelineCard = ({ provider }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-foreground">{provider.companyName}</h3>
          <p className="text-sm text-muted-foreground">{provider.category}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[provider.status]}`}>
          {provider.status}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Contact</span>
          <span className="font-medium">{provider.contact}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Assigned to</span>
          <span className="font-medium">{provider.assignedTo}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Submitted</span>
          <span className="font-medium">{provider.submittedDate}</span>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-muted-foreground">Progress</span>
          <span className="font-medium">{provider.progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full"
            style={{ width: `${provider.progress}%` }}
          />
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-muted-foreground mb-2">Documents</p>
        <div className="flex flex-wrap gap-1">
          {provider.documents.map((doc, index) => (
            <span key={index} className="px-2 py-1 bg-primary/5 text-primary text-xs rounded-md">
              {doc}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <p className="text-sm text-muted-foreground">{provider.nextAction}</p>
        <button className="text-primary hover:text-primary text-sm font-medium">
          View Details
        </button>
      </div>
    </div>
  );

  if (showNewProviderForm) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">New Service Provider</h2>
            <p className="text-sm text-muted-foreground">Add a new service provider to your network</p>
          </div>
          <button
            onClick={() => setShowNewProviderForm(false)}
            className="inline-flex items-center px-3 py-2 border border-border rounded-lg text-sm font-medium text-foreground bg-white hover:bg-muted/50"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </button>
        </div>

        {/* Progress Steps */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center justify-between mb-6">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                  currentStep >= step.id ? 'bg-blue-600 text-white' : 'bg-gray-200 text-muted-foreground'
                }`}>
                  {currentStep > step.id ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <step.icon className="h-4 w-4" />
                  )}
                </div>
                <span className={`ml-2 text-sm ${
                  currentStep >= step.id ? 'text-primary font-medium' : 'text-muted-foreground'
                }`}>
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div className={`ml-4 w-16 h-0.5 ${
                    currentStep > step.id ? 'bg-blue-600' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>

          {/* Step Content */}
          <div className="min-h-96">
            {renderStepContent()}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-100">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className={`inline-flex items-center px-4 py-2 border rounded-lg text-sm font-medium ${
                currentStep === 1
                  ? 'border-border text-gray-400 cursor-not-allowed'
                  : 'border-border text-foreground bg-white hover:bg-muted/50'
              }`}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </button>
            <button
              onClick={currentStep === steps.length ? () => console.log('Submit') : nextStep}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
            >
              {currentStep === steps.length ? 'Submit Application' : 'Next'}
              {currentStep < steps.length && <ArrowRight className="h-4 w-4 ml-2" />}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Service Provider Onboarding</h2>
          <p className="text-sm text-muted-foreground">Manage new provider applications and onboarding process</p>
        </div>
        <button
          onClick={() => setShowNewProviderForm(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Provider
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-warning" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
              <p className="text-2xl font-bold text-foreground">12</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-primary" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-foreground">8</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-success" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Approved</p>
              <p className="text-2xl font-bold text-foreground">156</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Avg. Time</p>
              <p className="text-2xl font-bold text-foreground">7d</p>
            </div>
          </div>
        </div>
      </div>

      {/* Onboarding Pipeline */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-foreground">Onboarding Pipeline</h3>
          <button className="text-primary hover:text-primary text-sm font-medium">
            View All
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {onboardingPipeline.map((provider) => (
            <OnboardingPipelineCard key={provider.id} provider={provider} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServiceProviderOnboarding;