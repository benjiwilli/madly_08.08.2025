import React, { useState, useEffect } from 'react';
import { Settings, Calendar, Users, FileCheck, MessageSquare, AlertTriangle, CheckCircle2, Clock, Target, Activity, Zap, Globe } from 'lucide-react';

/**
 * Process Management Center
 * End-to-end exit process coordination and tracking
 */
export default function ProcessManagementCenter({ 
  processTimeline, 
  stakeholderComms = [], 
  complianceStatus,
  onProcessUpdate, 
  onCommunicationUpdate,
  intelligenceEnabled = true 
}) {
  const [activePhase, setActivePhase] = useState('preparation');
  const [selectedTask, setSelectedTask] = useState(null);
  const [communicationFilter, setCommunicationFilter] = useState('all');

  // Mock process timeline data
  const processPhases = [
    {
      id: 'preparation',
      name: 'Preparation Phase',
      status: 'in_progress',
      completion: 75,
      startDate: '2024-01-15',
      endDate: '2024-03-15',
      duration: '8 weeks',
      tasks: [
        { id: 1, name: 'Value maximization initiatives', status: 'completed', assignee: 'Strategy Team', dueDate: '2024-02-01' },
        { id: 2, name: 'Financial model optimization', status: 'in_progress', assignee: 'Finance Team', dueDate: '2024-02-15' },
        { id: 3, name: 'Management presentation prep', status: 'pending', assignee: 'Management', dueDate: '2024-03-01' },
        { id: 4, name: 'Legal structure review', status: 'in_progress', assignee: 'Legal Team', dueDate: '2024-02-28' }
      ],
      milestones: [
        { name: 'Board approval', date: '2024-02-01', status: 'completed' },
        { name: 'Advisor selection', date: '2024-02-15', status: 'completed' },
        { name: 'Process launch', date: '2024-03-15', status: 'pending' }
      ]
    },
    {
      id: 'marketing',
      name: 'Marketing Phase',
      status: 'pending',
      completion: 0,
      startDate: '2024-03-15',
      endDate: '2024-05-15',
      duration: '8 weeks',
      tasks: [
        { id: 5, name: 'CIM creation and review', status: 'pending', assignee: 'Investment Bank', dueDate: '2024-04-01' },
        { id: 6, name: 'Buyer identification', status: 'pending', assignee: 'Investment Bank', dueDate: '2024-03-30' },
        { id: 7, name: 'Teaser distribution', status: 'pending', assignee: 'Investment Bank', dueDate: '2024-04-15' },
        { id: 8, name: 'Management roadshow prep', status: 'pending', assignee: 'Management', dueDate: '2024-04-30' }
      ],
      milestones: [
        { name: 'CIM finalization', date: '2024-04-01', status: 'pending' },
        { name: 'First round bids', date: '2024-05-01', status: 'pending' },
        { name: 'Shortlist creation', date: '2024-05-15', status: 'pending' }
      ]
    },
    {
      id: 'due_diligence',
      name: 'Due Diligence Phase',
      status: 'pending',
      completion: 0,
      startDate: '2024-05-15',
      endDate: '2024-07-15',
      duration: '8 weeks',
      tasks: [
        { id: 9, name: 'Data room preparation', status: 'pending', assignee: 'Operations Team', dueDate: '2024-05-30' },
        { id: 10, name: 'Management presentations', status: 'pending', assignee: 'Management', dueDate: '2024-06-15' },
        { id: 11, name: 'Due diligence support', status: 'pending', assignee: 'All Teams', dueDate: '2024-07-01' },
        { id: 12, name: 'Final bid preparation', status: 'pending', assignee: 'Investment Bank', dueDate: '2024-07-15' }
      ],
      milestones: [
        { name: 'Data room launch', date: '2024-05-30', status: 'pending' },
        { name: 'Management meetings', date: '2024-06-15', status: 'pending' },
        { name: 'Final bids received', date: '2024-07-15', status: 'pending' }
      ]
    },
    {
      id: 'negotiation',
      name: 'Negotiation & Closing',
      status: 'pending',
      completion: 0,
      startDate: '2024-07-15',
      endDate: '2024-09-15',
      duration: '8 weeks',
      tasks: [
        { id: 13, name: 'Buyer selection', status: 'pending', assignee: 'Board', dueDate: '2024-07-30' },
        { id: 14, name: 'LOI negotiation', status: 'pending', assignee: 'Legal Team', dueDate: '2024-08-15' },
        { id: 15, name: 'Final due diligence', status: 'pending', assignee: 'Buyer', dueDate: '2024-08-30' },
        { id: 16, name: 'Closing preparation', status: 'pending', assignee: 'All Teams', dueDate: '2024-09-15' }
      ],
      milestones: [
        { name: 'Buyer selection', date: '2024-07-30', status: 'pending' },
        { name: 'Signed LOI', date: '2024-08-15', status: 'pending' },
        { name: 'Transaction closing', date: '2024-09-15', status: 'pending' }
      ]
    }
  ];

  // Mock stakeholder communications
  const communications = [
    {
      id: 1,
      type: 'board',
      subject: 'Exit Process Initiation',
      recipient: 'Board Members',
      date: '2024-01-15',
      status: 'sent',
      priority: 'high',
      content: 'Formal notification of exit process commencement and timeline overview.'
    },
    {
      id: 2,
      type: 'management',
      subject: 'Team Preparation Requirements',
      recipient: 'Senior Management',
      date: '2024-01-20',
      status: 'sent',
      priority: 'high',
      content: 'Detailed requirements for management team preparation and responsibilities.'
    },
    {
      id: 3,
      type: 'investor',
      subject: 'Process Update - Week 4',
      recipient: 'Current Investors',
      date: '2024-02-12',
      status: 'draft',
      priority: 'medium',
      content: 'Weekly progress update and upcoming milestones.'
    },
    {
      id: 4,
      type: 'employee',
      subject: 'Company Update',
      recipient: 'All Employees',
      date: '2024-02-15',
      status: 'scheduled',
      priority: 'medium',
      content: 'General company update and reassurance message.'
    }
  ];

  const getPhaseStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'in_progress': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'pending': return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
      case 'delayed': return 'bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getTaskStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-success dark:text-green-400';
      case 'in_progress': return 'text-primary dark:text-blue-400';
      case 'pending': return 'text-muted-foreground dark:text-gray-400';
      case 'overdue': return 'text-destructive dark:text-red-400';
      default: return 'text-muted-foreground dark:text-gray-400';
    }
  };

  const getTaskStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-success" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-primary" />;
      case 'pending': return <Target className="w-4 h-4 text-muted-foreground" />;
      case 'overdue': return <AlertTriangle className="w-4 h-4 text-destructive" />;
      default: return <Target className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getCommStatusColor = (status) => {
    switch (status) {
      case 'sent': return 'bg-success/10 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'draft': return 'bg-warning/10 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'scheduled': return 'bg-primary/10 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'bg-muted text-foreground dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const filteredComms = communications.filter(comm => 
    communicationFilter === 'all' || comm.type === communicationFilter
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border dark:border-gray-700">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground dark:text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-primary" />
            Process Management Center
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
            End-to-end exit process coordination and tracking
          </p>
        </div>
        {intelligenceEnabled && (
          <div className="bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded text-xs font-medium text-indigo-700 dark:text-indigo-300">
            Process Intelligence
          </div>
        )}
      </div>

      {/* Process Timeline Overview */}
      <div className="mb-8">
        <h3 className="text-lg font-medium text-foreground dark:text-white mb-4">Process Timeline</h3>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {processPhases.map((phase, index) => (
            <div 
              key={phase.id}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                activePhase === phase.id 
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                  : 'border-border dark:border-gray-700 hover:border-border dark:hover:border-gray-600'
              }`}
              onClick={() => setActivePhase(phase.id)}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/20 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary dark:text-indigo-400">{index + 1}</span>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${getPhaseStatusColor(phase.status)}`}>
                    {phase.status.replace('_', ' ')}
                  </div>
                </div>
              </div>
              
              <h4 className="font-semibold text-foreground dark:text-white mb-2">{phase.name}</h4>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Duration</span>
                  <span className="font-medium text-foreground dark:text-white">{phase.duration}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground dark:text-gray-400">Progress</span>
                  <span className="font-medium text-foreground dark:text-white">{phase.completion}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full bg-indigo-600 transition-all duration-500"
                    style={{ width: `${phase.completion}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Phase Details */}
      {activePhase && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Tasks */}
          <div>
            <h3 className="text-lg font-medium text-foreground dark:text-white mb-4 flex items-center gap-2">
              <FileCheck className="w-5 h-5 text-primary" />
              Phase Tasks
            </h3>
            <div className="space-y-3">
              {processPhases.find(p => p.id === activePhase)?.tasks.map((task) => (
                <div 
                  key={task.id}
                  className="p-3 rounded-lg border border-border dark:border-gray-700 hover:bg-muted/50 dark:hover:bg-gray-900/50 cursor-pointer"
                  onClick={() => setSelectedTask(task)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTaskStatusIcon(task.status)}
                      <div>
                        <h4 className="font-medium text-foreground dark:text-white">{task.name}</h4>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">
                          {task.assignee} • Due: {task.dueDate}
                        </p>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getPhaseStatusColor(task.status)}`}>
                      {task.status.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Milestones */}
          <div>
            <h3 className="text-lg font-medium text-foreground dark:text-white mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-success" />
              Phase Milestones
            </h3>
            <div className="space-y-3">
              {processPhases.find(p => p.id === activePhase)?.milestones.map((milestone, idx) => (
                <div key={idx} className="p-3 rounded-lg border border-border dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {milestone.status === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-success" />
                      ) : (
                        <Clock className="w-5 h-5 text-muted-foreground" />
                      )}
                      <div>
                        <h4 className="font-medium text-foreground dark:text-white">{milestone.name}</h4>
                        <p className="text-sm text-muted-foreground dark:text-gray-400">Target: {milestone.date}</p>
                      </div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getPhaseStatusColor(milestone.status)}`}>
                      {milestone.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stakeholder Communications */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-foreground dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary" />
            Stakeholder Communications
          </h3>
          <div className="flex gap-2">
            {['all', 'board', 'management', 'investor', 'employee'].map((filter) => (
              <button
                key={filter}
                onClick={() => setCommunicationFilter(filter)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors capitalize ${
                  communicationFilter === filter
                    ? 'bg-purple-600 text-white'
                    : 'bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filteredComms.map((comm) => (
            <div key={comm.id} className="p-4 rounded-lg border border-border dark:border-gray-700">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h4 className="font-medium text-foreground dark:text-white">{comm.subject}</h4>
                    <div className={`px-2 py-1 rounded text-xs font-medium ${getCommStatusColor(comm.status)}`}>
                      {comm.status}
                    </div>
                    {comm.priority === 'high' && (
                      <div className="bg-destructive/10 text-red-800 dark:bg-red-900/20 dark:text-red-400 px-2 py-1 rounded text-xs font-medium">
                        High Priority
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground dark:text-gray-400 mb-2">
                    To: {comm.recipient} • {comm.date}
                  </p>
                  <p className="text-sm text-foreground dark:text-gray-300">{comm.content}</p>
                </div>
                <button className="p-2 text-gray-400 hover:text-primary hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors">
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mt-6">
        <button className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm">
          <Calendar className="w-4 h-4" />
          Update Timeline
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Users className="w-4 h-4" />
          Notify Stakeholders
        </button>
        <button className="flex items-center gap-2 px-3 py-2 bg-muted dark:bg-gray-700 text-foreground dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
          <Activity className="w-4 h-4" />
          Generate Report
        </button>
      </div>
    </div>
  );
}
