import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import { Checkbox } from '../ui/Checkbox';
import Input from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileText, 
  MessageSquare,
  Users,
  Calendar,
  Plus,
  Filter,
  Search
} from 'lucide-react';
import { cn } from '../../utils/cn';

const DILIGENCE_CATEGORIES = {
  financial: {
    name: 'Financial Due Diligence',
    icon: FileText,
    color: 'bg-blue-500',
    items: [
      'Historical Financial Statements (3-5 years)',
      'Management Accounts and Monthly Reports',
      'Audited Financial Statements',
      'Working Capital Analysis',
      'Revenue Recognition Policies',
      'Debt Schedule and Covenant Analysis',
      'Cash Flow Projections',
      'Tax Returns and Tax Position',
      'Accounts Receivable Aging',
      'Inventory Analysis'
    ]
  },
  legal: {
    name: 'Legal Due Diligence',
    icon: FileText,
    color: 'bg-purple-500',
    items: [
      'Corporate Structure and Cap Table',
      'Material Contracts and Agreements',
      'Employment Agreements and HR Policies',
      'Intellectual Property Portfolio',
      'Litigation History and Pending Cases',
      'Regulatory Compliance Documentation',
      'Real Estate Leases and Property Rights',
      'Insurance Policies and Claims History',
      'Environmental Compliance Reports',
      'Data Privacy and Security Policies'
    ]
  },
  commercial: {
    name: 'Commercial Due Diligence',
    icon: Users,
    color: 'bg-green-500',
    items: [
      'Market Size and Growth Analysis',
      'Competitive Landscape Assessment',
      'Customer Concentration and Retention',
      'Sales Pipeline and Conversion Rates',
      'Pricing Strategy and Analysis',
      'Product Portfolio and Roadmap',
      'Distribution Channels and Partnerships',
      'Brand Positioning and Marketing',
      'Supplier Relationships and Dependencies',
      'Regulatory and Industry Trends'
    ]
  },
  operational: {
    name: 'Operational Due Diligence',
    icon: FileText,
    color: 'bg-orange-500',
    items: [
      'Management Team Assessment',
      'Organizational Structure and KPIs',
      'IT Systems and Infrastructure',
      'Supply Chain and Operations',
      'Quality Management Systems',
      'Health and Safety Procedures',
      'ESG and Sustainability Practices',
      'Business Continuity Planning',
      'Key Person Dependencies',
      'Operational Synergies Identification'
    ]
  }
};

const QA_STATUS = {
  pending: { label: 'Pending Response', color: 'bg-yellow-500', icon: Clock },
  answered: { label: 'Answered', color: 'bg-green-500', icon: CheckCircle2 },
  follow_up: { label: 'Follow-up Required', color: 'bg-orange-500', icon: AlertTriangle }
};

export default function DiligenceChecklist({ dealId, onUpdate, readonly = false }) {
  const [checklist, setChecklist] = useState({});
  const [qaItems, setQaItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('financial');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [newQAItem, setNewQAItem] = useState({ question: '', category: 'financial' });
  const [showAddQA, setShowAddQA] = useState(false);

  useEffect(() => {
    initializeChecklist();
    loadQAItems();
  }, [dealId]);

  const initializeChecklist = () => {
    const initialChecklist = {};
    Object.keys(DILIGENCE_CATEGORIES).forEach(category => {
      initialChecklist[category] = {};
      DILIGENCE_CATEGORIES[category].items.forEach(item => {
        initialChecklist[category][item] = {
          completed: false,
          assignee: '',
          dueDate: '',
          notes: '',
          documents: [],
          priority: 'medium'
        };
      });
    });
    setChecklist(initialChecklist);
  };

  const loadQAItems = () => {
    // Simulate loading Q&A items from API
    const sampleQAs = [
      {
        id: 1,
        question: 'Can you provide details on the revenue recognition policy changes in 2023?',
        answer: '',
        category: 'financial',
        status: 'pending',
        assignee: 'CFO',
        dueDate: '2024-08-15',
        createdBy: 'John Smith',
        createdAt: '2024-08-01'
      },
      {
        id: 2,
        question: 'What is the status of the pending litigation with ABC Corp?',
        answer: 'The litigation was settled out of court in Q2 2024 with no material impact.',
        category: 'legal',
        status: 'answered',
        assignee: 'Legal Counsel',
        dueDate: '2024-08-10',
        createdBy: 'Sarah Johnson',
        createdAt: '2024-07-28'
      }
    ];
    setQaItems(sampleQAs);
  };

  const updateChecklistItem = (category, item, field, value) => {
    if (readonly) return;
    
    setChecklist(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [item]: {
          ...prev[category][item],
          [field]: value
        }
      }
    }));

    onUpdate?.({
      type: 'checklist_update',
      category,
      item,
      field,
      value
    });
  };

  const addQAItem = () => {
    if (!newQAItem.question.trim()) return;

    const qaItem = {
      id: Date.now(),
      question: newQAItem.question,
      answer: '',
      category: newQAItem.category,
      status: 'pending',
      assignee: '',
      dueDate: '',
      createdBy: 'Current User',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setQaItems(prev => [qaItem, ...prev]);
    setNewQAItem({ question: '', category: 'financial' });
    setShowAddQA(false);

    onUpdate?.({
      type: 'qa_added',
      qaItem
    });
  };

  const updateQAItem = (id, field, value) => {
    if (readonly) return;

    setQaItems(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));

    onUpdate?.({
      type: 'qa_updated',
      id,
      field,
      value
    });
  };

  const getCompletionStats = () => {
    const stats = {};
    let totalItems = 0;
    let completedItems = 0;

    Object.keys(DILIGENCE_CATEGORIES).forEach(category => {
      const categoryItems = checklist[category] || {};
      const items = Object.values(categoryItems);
      const completed = items.filter(item => item.completed).length;
      
      stats[category] = {
        total: items.length,
        completed,
        percentage: items.length > 0 ? Math.round((completed / items.length) * 100) : 0
      };

      totalItems += items.length;
      completedItems += completed;
    });

    stats.overall = {
      total: totalItems,
      completed: completedItems,
      percentage: totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0
    };

    return stats;
  };

  const filteredQAItems = qaItems.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || item.status === filterStatus;
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    
    return matchesSearch && matchesFilter && matchesCategory;
  });

  const stats = getCompletionStats();

  return (
    <div className="space-y-6">
      {/* Header with Overall Progress */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Due Diligence Checklist
            </CardTitle>
            <Badge variant="outline" className="text-lg px-3 py-1">
              {stats.overall.percentage}% Complete
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(DILIGENCE_CATEGORIES).map(([key, category]) => {
              const categoryStats = stats[key] || { completed: 0, total: 0, percentage: 0 };
              const IconComponent = category.icon;
              
              return (
                <div
                  key={key}
                  className={cn(
                    "p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md",
                    activeCategory === key ? "border-primary bg-primary/5" : "border-border"
                  )}
                  onClick={() => setActiveCategory(key)}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={cn("w-3 h-3 rounded-full", category.color)} />
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="text-sm font-medium">{category.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {categoryStats.completed}/{categoryStats.total} items
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                    <div
                      className={cn("h-2 rounded-full", category.color)}
                      style={{ width: `${categoryStats.percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tabs for Checklist vs Q&A */}
      <div className="flex space-x-4 border-b">
        <button
          className={cn(
            "px-4 py-2 font-medium text-sm transition-colors",
            activeCategory !== 'qa' 
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => setActiveCategory(activeCategory === 'qa' ? 'financial' : activeCategory)}
        >
          Checklist Items
        </button>
        <button
          className={cn(
            "px-4 py-2 font-medium text-sm transition-colors",
            activeCategory === 'qa'
              ? "border-b-2 border-primary text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => setActiveCategory('qa')}
        >
          Q&A Management ({qaItems.length})
        </button>
      </div>

      {/* Checklist View */}
      {activeCategory !== 'qa' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {React.createElement(DILIGENCE_CATEGORIES[activeCategory].icon, { className: "w-5 h-5" })}
              {DILIGENCE_CATEGORIES[activeCategory].name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {DILIGENCE_CATEGORIES[activeCategory].items.map(item => {
                const itemData = checklist[activeCategory]?.[item] || {};
                
                return (
                  <div key={item} className="flex items-start gap-3 p-4 border rounded-lg">
                    <Checkbox
                      checked={itemData.completed ?? false}
                      onChange={(e) => updateChecklistItem(activeCategory, item, 'completed', e.target.checked)}
                      disabled={readonly}
                      aria-label={`Mark "${item}" as ${itemData.completed ? 'incomplete' : 'complete'}`}
                    />
                    <div className="flex-1 space-y-2">
                      <div className="font-medium">{item}</div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <Input
                          placeholder="Assignee"
                          value={itemData.assignee ?? ''}
                          onChange={(e) => updateChecklistItem(activeCategory, item, 'assignee', e.target.value)}
                          disabled={readonly}
                          size="sm"
                          aria-label={`Assignee for ${item}`}
                        />
                        <Input
                          type="date"
                          value={itemData.dueDate ?? ''}
                          onChange={(e) => updateChecklistItem(activeCategory, item, 'dueDate', e.target.value)}
                          disabled={readonly}
                          size="sm"
                          aria-label={`Due date for ${item}`}
                        />
                        <select
                          className="px-3 py-1 text-sm border border-border rounded-md"
                          value={itemData.priority ?? 'medium'}
                          onChange={(e) => updateChecklistItem(activeCategory, item, 'priority', e.target.value)}
                          disabled={readonly}
                          aria-label={`Priority for ${item}`}
                        >
                          <option value="low">Low Priority</option>
                          <option value="medium">Medium Priority</option>
                          <option value="high">High Priority</option>
                        </select>
                      </div>
                      <Textarea
                        placeholder="Notes and comments..."
                        value={itemData.notes || ''}
                        onChange={(e) => updateChecklistItem(activeCategory, item, 'notes', e.target.value)}
                        disabled={readonly}
                        rows={2}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Q&A Management View */}
      {activeCategory === 'qa' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Q&A Management
              </CardTitle>
              {!readonly && (
                <Button
                  size="sm"
                  onClick={() => setShowAddQA(true)}
                  className="flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add Question
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search questions and answers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <select
                className="px-3 py-2 border border-border rounded-md"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="answered">Answered</option>
                <option value="follow_up">Follow-up Required</option>
              </select>
            </div>

            {/* Add Q&A Form */}
            {showAddQA && !readonly && (
              <Card className="mb-6 border-dashed">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <select
                        className="px-3 py-2 border border-border rounded-md"
                        value={newQAItem.category}
                        onChange={(e) => setNewQAItem(prev => ({ ...prev, category: e.target.value }))}
                      >
                        {Object.entries(DILIGENCE_CATEGORIES).map(([key, category]) => (
                          <option key={key} value={key}>{category.name}</option>
                        ))}
                      </select>
                    </div>
                    <Textarea
                      placeholder="Enter your question..."
                      value={newQAItem.question}
                      onChange={(e) => setNewQAItem(prev => ({ ...prev, question: e.target.value }))}
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={addQAItem}>Add Question</Button>
                      <Button size="sm" variant="outline" onClick={() => setShowAddQA(false)}>Cancel</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Q&A Items */}
            <div className="space-y-4">
              {filteredQAItems.map(item => {
                const status = QA_STATUS[item.status];
                const StatusIcon = status.icon;
                
                return (
                  <Card key={item.id} className="border-l-4 border-l-primary">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-sm mb-2">{item.question}</div>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span>By {item.createdBy}</span>
                              <span>{item.createdAt}</span>
                              <Badge variant="outline" className={cn("text-white", status.color)}>
                                <StatusIcon className="w-3 h-3 mr-1" />
                                {status.label}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        {item.answer && (
                          <div className="bg-muted/50 p-3 rounded-md">
                            <div className="text-sm font-medium mb-1">Answer:</div>
                            <div className="text-sm">{item.answer}</div>
                          </div>
                        )}
                        
                        {!readonly && (
                          <div className="space-y-2">
                            <Textarea
                              placeholder="Add answer or follow-up..."
                              value={item.answer}
                              onChange={(e) => updateQAItem(item.id, 'answer', e.target.value)}
                              rows={3}
                            />
                            <div className="flex gap-2">
                              <select
                                className="px-3 py-1 text-sm border border-border rounded-md"
                                value={item.status}
                                onChange={(e) => updateQAItem(item.id, 'status', e.target.value)}
                              >
                                <option value="pending">Pending</option>
                                <option value="answered">Answered</option>
                                <option value="follow_up">Follow-up Required</option>
                              </select>
                              <Input
                                placeholder="Assignee"
                                value={item.assignee}
                                onChange={(e) => updateQAItem(item.id, 'assignee', e.target.value)}
                                size="sm"
                              />
                              <Input
                                type="date"
                                value={item.dueDate}
                                onChange={(e) => updateQAItem(item.id, 'dueDate', e.target.value)}
                                size="sm"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {filteredQAItems.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                {qaItems.length === 0 ? 'No Q&A items yet' : 'No items match your search'}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
