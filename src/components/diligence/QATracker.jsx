import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { 
  MessageSquare,
  Plus,
  Clock,
  CheckCircle,
  AlertTriangle,
  User,
  Calendar,
  Search,
  Send
} from 'lucide-react';
import { cn } from '../../utils/cn';

const QA_STATUS = {
  pending: { 
    label: 'Pending Response', 
    color: 'bg-yellow-100 text-yellow-800 border-yellow-300', 
    icon: Clock 
  },
  answered: { 
    label: 'Answered', 
    color: 'bg-green-100 text-green-800 border-green-300', 
    icon: CheckCircle 
  },
  follow_up: { 
    label: 'Follow-up Required', 
    color: 'bg-orange-100 text-orange-800 border-orange-300', 
    icon: AlertTriangle 
  },
  clarification: { 
    label: 'Needs Clarification', 
    color: 'bg-blue-100 text-blue-800 border-blue-300', 
    icon: MessageSquare 
  }
};

const QA_CATEGORIES = {
  financial: { name: 'Financial', color: 'bg-blue-50 border-blue-200' },
  legal: { name: 'Legal', color: 'bg-purple-50 border-purple-200' },
  commercial: { name: 'Commercial', color: 'bg-green-50 border-green-200' },
  operational: { name: 'Operational', color: 'bg-orange-50 border-orange-200' },
  technical: { name: 'Technical', color: 'bg-gray-50 border-gray-200' }
};

export default function QATracker({ dealId, onUpdate, readonly = false }) {
  const [qaItems, setQaItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    category: 'financial',
    assignee: '',
    dueDate: '',
    priority: 'medium'
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newAnswer, setNewAnswer] = useState('');

  useEffect(() => {
    loadQAItems();
  }, [dealId]);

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
        priority: 'high',
        createdBy: 'John Smith',
        createdAt: '2024-08-01T10:30:00Z',
        updatedAt: '2024-08-01T10:30:00Z',
        followUps: []
      },
      {
        id: 2,
        question: 'What is the status of the pending litigation with ABC Corp?',
        answer: 'The litigation was settled out of court in Q2 2024 with no material impact on operations or financials. Settlement amount was $50k, covered by insurance.',
        category: 'legal',
        status: 'answered',
        assignee: 'General Counsel',
        dueDate: '2024-08-10',
        priority: 'high',
        createdBy: 'Sarah Johnson',
        createdAt: '2024-07-28T14:15:00Z',
        updatedAt: '2024-08-05T09:22:00Z',
        followUps: [
          {
            id: 1,
            question: 'Are there any other pending legal matters?',
            createdAt: '2024-08-05T09:22:00Z',
            createdBy: 'John Smith'
          }
        ]
      },
      {
        id: 3,
        question: 'What are the key customer retention metrics for the past 2 years?',
        answer: 'Customer retention rates: 2022: 89%, 2023: 92%. Net revenue retention: 2022: 115%, 2023: 118%. Churn is primarily in SMB segment.',
        category: 'commercial',
        status: 'follow_up',
        assignee: 'VP Sales',
        dueDate: '2024-08-12',
        priority: 'medium',
        createdBy: 'Mike Chen',
        createdAt: '2024-07-30T11:45:00Z',
        updatedAt: '2024-08-03T16:10:00Z',
        followUps: [
          {
            id: 1,
            question: 'Can you break down churn by customer segment and size?',
            createdAt: '2024-08-03T16:10:00Z',
            createdBy: 'Sarah Johnson'
          }
        ]
      },
      {
        id: 4,
        question: 'Describe the IT infrastructure and any planned upgrades.',
        answer: '',
        category: 'technical',
        status: 'pending',
        assignee: 'CTO',
        dueDate: '2024-08-18',
        priority: 'low',
        createdBy: 'Tech Team',
        createdAt: '2024-08-02T13:20:00Z',
        updatedAt: '2024-08-02T13:20:00Z',
        followUps: []
      }
    ];
    setQaItems(sampleQAs);
  };

  const handleAddQuestion = () => {
    if (readonly || !newQuestion.question.trim()) return;

    const qaItem = {
      id: Date.now(),
      question: newQuestion.question,
      answer: '',
      category: newQuestion.category,
      status: 'pending',
      assignee: newQuestion.assignee,
      dueDate: newQuestion.dueDate,
      priority: newQuestion.priority,
      createdBy: 'Current User',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      followUps: []
    };

    setQaItems(prev => [qaItem, ...prev]);
    setNewQuestion({
      question: '',
      category: 'financial',
      assignee: '',
      dueDate: '',
      priority: 'medium'
    });
    setShowAddForm(false);

    onUpdate?.({
      type: 'question_added',
      question: qaItem
    });
  };

  const handleAnswerQuestion = (itemId) => {
    if (readonly || !newAnswer.trim()) return;

    setQaItems(prev => prev.map(item => 
      item.id === itemId 
        ? { 
            ...item, 
            answer: newAnswer, 
            status: 'answered',
            updatedAt: new Date().toISOString()
          }
        : item
    ));

    setSelectedItem(null);
    setNewAnswer('');

    onUpdate?.({
      type: 'question_answered',
      questionId: itemId,
      answer: newAnswer
    });
  };

  const updateStatus = (itemId, newStatus) => {
    if (readonly) return;

    setQaItems(prev => prev.map(item => 
      item.id === itemId 
        ? { ...item, status: newStatus, updatedAt: new Date().toISOString() }
        : item
    ));

    onUpdate?.({
      type: 'qa_status_updated',
      questionId: itemId,
      status: newStatus
    });
  };

  const filteredItems = qaItems.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const getStatusSummary = () => {
    return {
      total: qaItems.length,
      pending: qaItems.filter(item => item.status === 'pending').length,
      answered: qaItems.filter(item => item.status === 'answered').length,
      followUp: qaItems.filter(item => item.status === 'follow_up').length
    };
  };

  const statusSummary = getStatusSummary();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Questions</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{statusSummary.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{statusSummary.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Answered</p>
                <p className="text-2xl font-bold text-green-600">{statusSummary.answered}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Follow-ups</p>
                <p className="text-2xl font-bold text-orange-600">{statusSummary.followUp}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Q&A Interface */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Q&A Tracker</CardTitle>
            {!readonly && (
              <Button onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Question
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Add Question Form */}
          {showAddForm && !readonly && (
            <div className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800">
              <h4 className="font-medium mb-4">Add New Question</h4>
              <div className="space-y-4">
                <Textarea
                  placeholder="Enter your question..."
                  value={newQuestion.question}
                  onChange={(e) => setNewQuestion(prev => ({ ...prev, question: e.target.value }))}
                  rows={3}
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <select
                    className="input"
                    value={newQuestion.category}
                    onChange={(e) => setNewQuestion(prev => ({ ...prev, category: e.target.value }))}
                  >
                    {Object.entries(QA_CATEGORIES).map(([key, category]) => (
                      <option key={key} value={key}>{category.name}</option>
                    ))}
                  </select>
                  <Input
                    placeholder="Assignee"
                    value={newQuestion.assignee}
                    onChange={(e) => setNewQuestion(prev => ({ ...prev, assignee: e.target.value }))}
                  />
                  <Input
                    type="date"
                    value={newQuestion.dueDate}
                    onChange={(e) => setNewQuestion(prev => ({ ...prev, dueDate: e.target.value }))}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Button onClick={handleAddQuestion}>Add Question</Button>
                  <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
                </div>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="mb-6 space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="h-4 w-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search questions and answers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <select
                className="input w-auto"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                {Object.entries(QA_STATUS).map(([key, status]) => (
                  <option key={key} value={key}>{status.label}</option>
                ))}
              </select>
              <select
                className="input w-auto"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {Object.entries(QA_CATEGORIES).map(([key, category]) => (
                  <option key={key} value={key}>{category.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Q&A Items */}
          <div className="space-y-4">
            {filteredItems.map(item => {
              const status = QA_STATUS[item.status];
              const category = QA_CATEGORIES[item.category];
              const StatusIcon = status.icon;

              return (
                <div 
                  key={item.id}
                  className={cn(
                    'border rounded-lg p-4 space-y-4',
                    category.color
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge className={status.color}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {status.label}
                        </Badge>
                        <Badge variant="outline">{category.name}</Badge>
                        {item.priority === 'high' && (
                          <Badge className="bg-red-100 text-red-800">High Priority</Badge>
                        )}
                      </div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                        {item.question}
                      </h4>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center">
                            <User className="h-3 w-3 mr-1" />
                            {item.assignee || 'Unassigned'}
                          </span>
                          <span className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            Due: {item.dueDate || 'No due date'}
                          </span>
                          <span>Created by {item.createdBy}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {item.answer && (
                    <div className="bg-white dark:bg-gray-700 rounded-lg p-3 border-l-4 border-green-500">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{item.answer}</p>
                    </div>
                  )}

                  {!item.answer && selectedItem === item.id && !readonly && (
                    <div className="space-y-3">
                      <Textarea
                        placeholder="Enter your answer..."
                        value={newAnswer}
                        onChange={(e) => setNewAnswer(e.target.value)}
                        rows={3}
                      />
                      <div className="flex items-center space-x-2">
                        <Button size="sm" onClick={() => handleAnswerQuestion(item.id)}>
                          <Send className="h-4 w-4 mr-2" />
                          Submit Answer
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setSelectedItem(null)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {!readonly && (
                    <div className="flex items-center space-x-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                      {!item.answer && selectedItem !== item.id && (
                        <Button size="sm" variant="outline" onClick={() => setSelectedItem(item.id)}>
                          Answer
                        </Button>
                      )}
                      {item.answer && item.status !== 'follow_up' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateStatus(item.id, 'follow_up')}
                        >
                          Request Follow-up
                        </Button>
                      )}
                      {item.status === 'follow_up' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateStatus(item.id, 'answered')}
                        >
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
