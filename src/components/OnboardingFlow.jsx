import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  User,
  Building,
  Settings,
  Target,
  Users,
  BarChart3,
  Zap,
  ArrowRight,
  SkipForward,
} from 'lucide-react';

const OnboardingFlow = ({ onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    profile: {
      firstName: '',
      lastName: '',
      email: '',
      company: '',
      role: '',
      experience: '',
    },
    preferences: {
      dealTypes: [],
      notifications: {
        email: true,
        push: true,
        inApp: true,
      },
      theme: 'system',
      language: 'en',
    },
    setup: {
      importData: false,
      sampleData: true,
      tutorials: true,
    },
  });
  const [loading, setLoading] = useState(false);

  const steps = [
    {
      id: 'welcome',
      title: 'Welcome to mad lab',
      subtitle: 'Let\'s get you set up for success',
      icon: Zap,
      component: WelcomeStep,
    },
    {
      id: 'profile',
      title: 'Your Profile',
      subtitle: 'Tell us about yourself',
      icon: User,
      component: ProfileStep,
    },
    {
      id: 'company',
      title: 'Company Information',
      subtitle: 'Set up your organization',
      icon: Building,
      component: CompanyStep,
    },
    {
      id: 'preferences',
      title: 'Preferences',
      subtitle: 'Customize your experience',
      icon: Settings,
      component: PreferencesStep,
    },
    {
      id: 'setup',
      title: 'Initial Setup',
      subtitle: 'Configure your workspace',
      icon: Target,
      component: SetupStep,
    },
    {
      id: 'complete',
      title: 'You\'re All Set!',
      subtitle: 'Welcome to your new workspace',
      icon: Check,
      component: CompleteStep,
    },
  ];

  const updateFormData = (section, data) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], ...data },
    }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      // Save onboarding data
      await saveOnboardingData(formData);
      
      // Mark onboarding as complete
      await markOnboardingComplete();
      
      onComplete(formData);
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveOnboardingData = async (data) => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log('Saving onboarding data:', data);
  };

  const markOnboardingComplete = async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Marking onboarding as complete');
  };

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">mad lab</h1>
              <p className="text-blue-100">Complete your setup</p>
            </div>
            <button
              onClick={onSkip}
              className="flex items-center text-blue-100 hover:text-white transition-colors"
            >
              <SkipForward className="w-4 h-4 mr-2" />
              Skip for now
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-100 dark:bg-gray-800 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {Math.round(((currentStep + 1) / steps.length) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <motion.div
              className="bg-blue-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Step Navigation */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;
              
              return (
                <div
                  key={step.id}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                      : isCompleted
                      ? 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300'
                      : 'text-gray-500 dark:text-gray-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium hidden sm:block">
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CurrentStepComponent
                data={formData}
                updateData={updateFormData}
                onNext={nextStep}
                onPrev={prevStep}
                onComplete={handleComplete}
                loading={loading}
                isLastStep={currentStep === steps.length - 1}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className="flex items-center px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Previous
          </button>

          <div className="flex items-center space-x-3">
            {currentStep < steps.length - 1 ? (
              <button
                onClick={nextStep}
                className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-2" />
              </button>
            ) : (
              <button
                onClick={handleComplete}
                disabled={loading}
                className="flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Complete Setup
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Step Components
const WelcomeStep = ({ onNext }) => (
  <div className="text-center">
    <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-6">
      <Zap className="w-10 h-10 text-blue-600 dark:text-blue-400" />
    </div>
    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Welcome to mad lab
    </h2>
    <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
      The comprehensive platform for private equity and M&A professionals. 
      Let's set up your workspace to help you manage deals more efficiently.
    </p>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="text-center">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-3">
          <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
          Deal Management
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Track and manage your deals from start to finish
        </p>
      </div>
      
      <div className="text-center">
        <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto mb-3">
          <BarChart3 className="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
          Analytics
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Powerful insights and reporting tools
        </p>
      </div>
      
      <div className="text-center">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mx-auto mb-3">
          <Users className="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
          Collaboration
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Work together with your team seamlessly
        </p>
      </div>
    </div>

    <button
      onClick={onNext}
      className="flex items-center px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mx-auto"
    >
      Get Started
      <ArrowRight className="w-4 h-4 ml-2" />
    </button>
  </div>
);

const ProfileStep = ({ data, updateData, onNext }) => {
  const handleChange = (field, value) => {
    updateData('profile', { [field]: value });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Your Profile
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Tell us about yourself to personalize your experience
        </p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              First Name
            </label>
            <input
              type="text"
              value={data.profile.firstName}
              onChange={(e) => handleChange('firstName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your first name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Last Name
            </label>
            <input
              type="text"
              value={data.profile.lastName}
              onChange={(e) => handleChange('lastName', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter your last name"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Email Address
          </label>
          <input
            type="email"
            value={data.profile.email}
            onChange={(e) => handleChange('email', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your email address"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Role/Title
          </label>
          <select
            value={data.profile.role}
            onChange={(e) => handleChange('role', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select your role</option>
            <option value="partner">Partner</option>
            <option value="principal">Principal</option>
            <option value="associate">Associate</option>
            <option value="analyst">Analyst</option>
            <option value="director">Director</option>
            <option value="vp">Vice President</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Years of Experience
          </label>
          <select
            value={data.profile.experience}
            onChange={(e) => handleChange('experience', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select experience level</option>
            <option value="0-2">0-2 years</option>
            <option value="3-5">3-5 years</option>
            <option value="6-10">6-10 years</option>
            <option value="11-15">11-15 years</option>
            <option value="15+">15+ years</option>
          </select>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={onNext}
          disabled={!data.profile.firstName || !data.profile.lastName || !data.profile.email}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

const CompanyStep = ({ data, updateData, onNext }) => {
  const handleChange = (field, value) => {
    updateData('profile', { [field]: value });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Company Information
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Set up your organization details
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Company Name
          </label>
          <input
            type="text"
            value={data.profile.company}
            onChange={(e) => handleChange('company', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter your company name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Company Type
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select company type</option>
            <option value="private-equity">Private Equity Firm</option>
            <option value="venture-capital">Venture Capital Firm</option>
            <option value="investment-bank">Investment Bank</option>
            <option value="corporate">Corporate M&A</option>
            <option value="consulting">Consulting Firm</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Company Size
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select company size</option>
            <option value="1-10">1-10 employees</option>
            <option value="11-50">11-50 employees</option>
            <option value="51-200">51-200 employees</option>
            <option value="201-1000">201-1000 employees</option>
            <option value="1000+">1000+ employees</option>
          </select>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={onNext}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

const PreferencesStep = ({ data, updateData, onNext }) => {
  const handlePreferenceChange = (section, field, value) => {
    updateData('preferences', {
      [section]: {
        ...data.preferences[section],
        [field]: value,
      },
    });
  };

  const dealTypes = [
    'M&A',
    'Private Equity',
    'Venture Capital',
    'Growth Equity',
    'Distressed',
    'Real Estate',
    'Infrastructure',
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Preferences
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Customize your experience and notifications
        </p>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Deal Types
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {dealTypes.map((type) => (
              <label
                key={type}
                className="flex items-center p-3 border border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <input
                  type="checkbox"
                  checked={data.preferences.dealTypes.includes(type)}
                  onChange={(e) => {
                    const newTypes = e.target.checked
                      ? [...data.preferences.dealTypes, type]
                      : data.preferences.dealTypes.filter(t => t !== type);
                    updateData('preferences', { dealTypes: newTypes });
                  }}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">
                  {type}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Notifications
          </h3>
          <div className="space-y-3">
            {Object.entries(data.preferences.notifications).map(([key, value]) => (
              <label
                key={key}
                className="flex items-center justify-between p-3 border border-gray-300 dark:border-gray-600 rounded-lg"
              >
                <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => handlePreferenceChange('notifications', key, e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Theme
            </label>
            <select
              value={data.preferences.theme}
              onChange={(e) => handlePreferenceChange('preferences', 'theme', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Language
            </label>
            <select
              value={data.preferences.language}
              onChange={(e) => handlePreferenceChange('preferences', 'language', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={onNext}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

const SetupStep = ({ data, updateData, onNext }) => {
  const handleChange = (field, value) => {
    updateData('setup', { [field]: value });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Initial Setup
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Configure your workspace and import data
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">
            Sample Data
          </h3>
          <p className="text-sm text-blue-700 dark:text-blue-400 mb-3">
            We can populate your workspace with sample deals, contacts, and documents to help you get started.
          </p>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={data.setup.sampleData}
              onChange={(e) => handleChange('sampleData', e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="ml-3 text-sm text-blue-700 dark:text-blue-400">
              Add sample data to my workspace
            </span>
          </label>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <h3 className="font-semibold text-green-900 dark:text-green-300 mb-2">
            Interactive Tutorials
          </h3>
          <p className="text-sm text-green-700 dark:text-green-400 mb-3">
            Learn how to use the platform with step-by-step tutorials.
          </p>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={data.setup.tutorials}
              onChange={(e) => handleChange('tutorials', e.target.checked)}
              className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
            />
            <span className="ml-3 text-sm text-green-700 dark:text-green-400">
              Show interactive tutorials
            </span>
          </label>
        </div>

        <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <h3 className="font-semibold text-purple-900 dark:text-purple-300 mb-2">
            Data Import
          </h3>
          <p className="text-sm text-purple-700 dark:text-purple-400 mb-3">
            Import your existing data from CSV files or other sources.
          </p>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={data.setup.importData}
              onChange={(e) => handleChange('importData', e.target.checked)}
              className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
            />
            <span className="ml-3 text-sm text-purple-700 dark:text-purple-400">
              I want to import existing data
            </span>
          </label>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={onNext}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

const CompleteStep = ({ onComplete, loading }) => (
  <div className="text-center max-w-2xl mx-auto">
    <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
      <Check className="w-10 h-10 text-green-600 dark:text-green-400" />
    </div>
    
    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
      You're All Set!
    </h2>
    
    <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
      Your mad lab workspace has been configured and is ready to use. 
      You can now start managing your deals, collaborating with your team, 
      and analyzing your portfolio.
    </p>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="text-center">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center mx-auto mb-3">
          <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
          Create Your First Deal
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Start tracking a new transaction
        </p>
      </div>
      
      <div className="text-center">
        <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center mx-auto mb-3">
          <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
          Invite Team Members
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Collaborate with your colleagues
        </p>
      </div>
      
      <div className="text-center">
        <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center mx-auto mb-3">
          <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
        </div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
          Explore Analytics
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          View insights and reports
        </p>
      </div>
    </div>

    <button
      onClick={onComplete}
      disabled={loading}
      className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {loading ? (
        <div className="flex items-center">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
          Setting up your workspace...
        </div>
      ) : (
        <div className="flex items-center">
          <Check className="w-4 h-4 mr-2" />
          Get Started
        </div>
      )}
    </button>
  </div>
);

export default OnboardingFlow;