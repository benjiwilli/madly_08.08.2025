import React, { useState, useEffect } from 'react';
import { FileText, Brain, Download, Eye, Edit, Star, Zap, Award, CheckCircle2, Clock, Globe, TrendingUp } from 'lucide-react';

/**
 * Marketing Material Generator
 * AI-powered content creation for exit marketing materials
 */
export default function MarketingMaterialGenerator({ 
  marketingMaterials = [], 
  valuationScenarios = [],
  onMaterialUpdate, 
  intelligenceEnabled = true 
}) {
  const [activeTemplate, setActiveTemplate] = useState('cim');
  const [generationStatus, setGenerationStatus] = useState('ready');
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // Mock marketing materials data
  const materialTemplates = {
    cim: {
      name: 'Confidential Information Memorandum',
      description: 'Comprehensive investment overview for buyers',
      sections: [
        'Executive Summary',
        'Investment Highlights',
        'Company Overview',
        'Market Analysis',
        'Financial Performance',
        'Management Team',
        'Growth Strategy',
        'Risk Factors'
      ],
      estimated_pages: 45,
      generation_time: '15-20 minutes',
      customization_level: 'high'
    },
    teaser: {
      name: 'Executive Teaser',
      description: 'High-level overview to generate initial interest',
      sections: [
        'Investment Overview',
        'Key Investment Highlights',
        'Financial Summary',
        'Transaction Overview'
      ],
      estimated_pages: 4,
      generation_time: '3-5 minutes',
      customization_level: 'medium'
    },
    presentation: {
      name: 'Management Presentation',
      description: 'Investor presentation for management meetings',
      sections: [
        'Company Introduction',
        'Market Opportunity',
        'Business Model',
        'Financial Highlights',
        'Growth Strategy',
        'Investment Rationale'
      ],
      estimated_pages: 25,
      generation_time: '10-15 minutes',
      customization_level: 'high'
    },
    factsheet: {
      name: 'Investment Fact Sheet',
      description: 'Key metrics and highlights summary',
      sections: [
        'Company Snapshot',
        'Key Metrics',
        'Market Position',
        'Recent Performance'
      ],
      estimated_pages: 2,
      generation_time: '2-3 minutes',
      customization_level: 'low'
    }
  };

  // Mock generated materials
  const generatedMaterials = [
    {
      id: 1,
      type: 'cim',
      title: 'TechCorp Solutions - CIM v2.1',
      status: 'completed',
      created_date: '2024-02-08',
      last_updated: '2024-02-10',
      version: '2.1',
      pages: 47,
      ai_confidence: 92,
      review_status: 'approved',
      downloads: 15,
      views: 28,
      feedback_score: 4.8
    },
    {
      id: 2,
      type: 'teaser',
      title: 'Executive Teaser - TechCorp',
      status: 'completed',
      created_date: '2024-02-05',
      last_updated: '2024-02-06',
      version: '1.2',
      pages: 4,
      ai_confidence: 89,
      review_status: 'approved',
      downloads: 32,
      views: 67,
      feedback_score: 4.6
    },
    {
      id: 3,
      type: 'presentation',
      title: 'Management Presentation Q2 2024',
      status: 'in_review',
      created_date: '2024-02-12',
      last_updated: '2024-02-12',
      version: '1.0',
      pages: 28,
      ai_confidence: 87,
      review_status: 'pending',
      downloads: 3,
      views: 8,
      feedback_score: null
    },
    {
      id: 4,
      type: 'factsheet',
      title: 'Q1 2024 Fact Sheet',
      status: 'draft',
      created_date: '2024-02-14',
      last_updated: '2024-02-14',
      version: '0.9',
      pages: 2,
      ai_confidence: 94,
      review_status: 'draft',
      downloads: 0,
      views: 2,
      feedback_score: null
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_review': return 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'draft': return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
      case 'generating': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getReviewStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-success dark:text-green-400';
      case 'pending': return 'text-warning dark:text-yellow-400';
      case 'draft': return 'text-muted-foreground dark:text-gray-400';
      case 'rejected': return 'text-destructive dark:text-red-400';
      default: return 'text-muted-foreground dark:text-gray-400';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 90) return 'text-success dark:text-green-400';
    if (confidence >= 80) return 'text-warning dark:text-yellow-400';
    return 'text-destructive dark:text-red-400';
  };

  const handleGenerateMaterial = (templateType) => {
    setGenerationStatus('generating');
    setActiveTemplate(templateType);
    // Simulate AI generation process
    setTimeout(() => {
      setGenerationStatus('completed');
    }, 3000);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-primary" />
            Marketing Material Generator
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            AI-powered content creation for exit marketing materials
          </p>
        </div>
        {intelligenceEnabled && (
          <div className="bg-primary/5 dark:bg-blue-900/20 px-2 py-1 rounded text-xs font-medium text-primary dark:text-blue-300">
            AI Powered
          </div>
        )}
      </div>

      {/* Material Templates */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Material Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(materialTemplates).map(([key, template]) => (
            <div 
              key={key}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                activeTemplate === key 
                  ? 'border-blue-500 bg-primary/5 dark:bg-blue-900/20' 
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => setActiveTemplate(key)}
            >
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-primary" />
                <h4 className="font-semibold text-foreground dark:text-white text-sm">
                  {template.name}
                </h4>
              </div>
              <p className="text-xs text-muted-foreground dark:text-gray-400 mb-3">
                {template.description}
              </p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Pages</span>
                  <span className="font-medium text-foreground dark:text-white">{template.estimated_pages}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Generation</span>
                  <span className="font-medium text-foreground dark:text-white">{template.generation_time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground dark:text-gray-400">Customization</span>
                  <span className="font-medium text-foreground dark:text-white capitalize">{template.customization_level}</span>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); handleGenerateMaterial(key); }}
                className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs"
                disabled={generationStatus === 'generating'}
              >
                {generationStatus === 'generating' && activeTemplate === key ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border border-white border-t-transparent" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Brain className="w-3 h-3" />
                    Generate
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Template Details */}
      {activeTemplate && (
        <div className="bg-muted/50 dark:bg-gray-900/50 rounded-lg p-4 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <FileText className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold text-foreground dark:text-white">
              {materialTemplates[activeTemplate].name}
            </h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-2">Content Sections</h4>
              <ul className="space-y-1">
                {materialTemplates[activeTemplate].sections.map((section, idx) => (
                  <li key={idx} className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-green-500 flex-shrink-0" />
                    {section}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-foreground dark:text-white mb-2">AI Enhancement Features</h4>
              <ul className="space-y-1">
                <li className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                  <Zap className="w-3 h-3 text-blue-500 flex-shrink-0" />
                  Automated data integration from valuation models
                </li>
                <li className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                  <Globe className="w-3 h-3 text-blue-500 flex-shrink-0" />
                  Real-time market intelligence incorporation
                </li>
                <li className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                  <TrendingUp className="w-3 h-3 text-blue-500 flex-shrink-0" />
                  Dynamic financial performance visualization
                </li>
                <li className="text-sm text-foreground dark:text-gray-300 flex items-center gap-2">
                  <Award className="w-3 h-3 text-blue-500 flex-shrink-0" />
                  Industry-specific benchmarking and positioning
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Generated Materials */}
      <div>
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Generated Materials</h3>
        <div className="space-y-4">
          {generatedMaterials.map((material) => (
            <div 
              key={material.id}
              className={`border rounded-lg p-4 cursor-pointer transition-all ${
                selectedMaterial?.id === material.id 
                  ? 'border-blue-500 bg-primary/5 dark:bg-blue-900/20' 
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => setSelectedMaterial(selectedMaterial?.id === material.id ? null : material)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <FileText className="w-5 h-5 text-primary" />
                    <h4 className="font-semibold text-foreground dark:text-white">{material.title}</h4>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(material.status)}`}>
                      {material.status.replace('_', ' ')}
                    </div>
                    <div className="bg-muted dark:bg-gray-700 px-2 py-1 rounded text-xs font-medium text-foreground dark:text-gray-300">
                      v{material.version}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Type</span>
                      <p className="font-medium text-foreground dark:text-white capitalize">{material.type}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Pages</span>
                      <p className="font-medium text-foreground dark:text-white">{material.pages}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">AI Confidence</span>
                      <p className={`font-medium ${getConfidenceColor(material.ai_confidence)}`}>
                        {material.ai_confidence}%
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Review Status</span>
                      <p className={`font-medium capitalize ${getReviewStatusColor(material.review_status)}`}>
                        {material.review_status}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground dark:text-gray-400">Downloads</span>
                      <p className="font-medium text-foreground dark:text-white">{material.downloads}</p>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground dark:text-gray-400 mt-2">
                    Created: {material.created_date} • Last Updated: {material.last_updated}
                  </p>

                  {material.feedback_score && (
                    <div className="flex items-center gap-2 mt-2">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm font-medium text-foreground dark:text-white">
                        {material.feedback_score}/5.0
                      </span>
                      <span className="text-sm text-muted-foreground dark:text-gray-400">
                        ({material.views} views)
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-primary hover:bg-primary/5 dark:hover:bg-blue-900/20 rounded-lg transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {selectedMaterial?.id === material.id && (
                <div className="mt-4 pt-4 border-t border-border dark:border-gray-700">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div>
                      <h5 className="font-medium text-foreground dark:text-white mb-2">Document Metrics</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Total Views</span>
                          <span className="font-medium text-foreground dark:text-white">{material.views}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Downloads</span>
                          <span className="font-medium text-foreground dark:text-white">{material.downloads}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Avg. Rating</span>
                          <span className="font-medium text-foreground dark:text-white">
                            {material.feedback_score || 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-foreground dark:text-white mb-2">AI Analysis</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Content Quality</span>
                          <span className={`font-medium ${getConfidenceColor(material.ai_confidence)}`}>
                            {material.ai_confidence >= 90 ? 'Excellent' : material.ai_confidence >= 80 ? 'Good' : 'Fair'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Market Alignment</span>
                          <span className="font-medium text-success dark:text-green-400">High</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground dark:text-gray-400">Data Accuracy</span>
                          <span className="font-medium text-success dark:text-green-400">Verified</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-foreground dark:text-white mb-2">Quick Actions</h5>
                      <div className="space-y-2">
                        <button className="w-full flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                          <Download className="w-4 h-4" />
                          Download PDF
                        </button>
                        <button className="w-full flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
                          <Edit className="w-4 h-4" />
                          Edit Content
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {intelligenceEnabled && (
        <div className="mt-6 p-4 bg-primary/5 dark:bg-blue-900/20 rounded-lg border border-primary/20 dark:border-blue-800">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-5 h-5 text-primary" />
            <h4 className="font-medium text-blue-900 dark:text-blue-100">AI Content Insights</h4>
          </div>
          <p className="text-sm text-blue-800 dark:text-blue-200">
            Your CIM v2.1 shows strong engagement metrics with 4.8/5.0 rating. AI analysis suggests emphasizing 
            the technology differentiation and market leadership position in future materials. Consider updating 
            financial projections to reflect Q1 2024 performance improvements.
          </p>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mt-6">
        <button className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
          <Brain className="w-4 h-4" />
          Generate New Material
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Eye className="w-4 h-4" />
          Preview All
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Download className="w-4 h-4" />
          Bulk Export
        </button>
      </div>
    </div>
  );
}
