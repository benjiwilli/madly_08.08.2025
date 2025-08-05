import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Command, X, Terminal, Zap, Settings, User, BarChart3, FileText, Calculator, TrendingUp, Workflow, Eye, HelpCircle, GitBranch, DollarSign, Users, Shield } from 'lucide-react';

const CLISearchBar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef(null);
  const resultsRef = useRef(null);

  // Available commands
  const commands = [
    {
      id: 'dashboard',
      name: 'Dashboard',
      description: 'Go to main dashboard',
      icon: BarChart3,
      action: () => navigate('/dashboard'),
      keywords: ['dashboard', 'home', 'main', 'overview']
    },
    {
      id: 'deals',
      name: 'Deal Valuation',
      description: 'Open deal valuation workbench',
      icon: Calculator,
      action: () => navigate('/deal-valuation-workbench'),
      keywords: ['deals', 'valuation', 'workbench', 'dcf', 'analysis']
    },
    {
      id: 'intake',
      name: 'Deal Intake',
      description: 'Upload and map deal data',
      icon: FileText,
      action: () => navigate('/deal-intake-wizard'),
      keywords: ['intake', 'upload', 'import', 'data', 'wizard']
    },
    {
      id: 'comparison',
      name: 'Deal Comparison',
      description: 'Compare multiple opportunities',
      icon: TrendingUp,
      action: () => navigate('/deal-comparison-analysis'),
      keywords: ['comparison', 'compare', 'opportunities', 'analysis']
    },
    {
      id: 'models',
      name: 'Financial Models',
      description: 'Build custom financial models',
      icon: Calculator,
      action: () => navigate('/financial-model-builder'),
      keywords: ['models', 'financial', 'spreadsheet', 'excel', 'build']
    },
    {
      id: 'integration',
      name: 'Integration Tracker',
      description: 'Track post-acquisition progress',
      icon: Workflow,
      action: () => navigate('/integration-milestone-tracker'),
      keywords: ['integration', 'tracker', 'milestone', 'post-acquisition']
    },
    {
      id: 'fund-admin',
      name: 'Fund Administration',
      description: 'NAV calculations, capital calls, LP reporting',
      icon: DollarSign,
      action: () => navigate('/fund-administration'),
      keywords: ['fund', 'administration', 'nav', 'capital', 'calls', 'lp', 'reporting', 'waterfall', 'distributions']
    },
    {
      id: 'investor-relations',
      name: 'Investor Relations',
      description: 'LP portal, quarterly reporting, relationship management',
      icon: Users,
      action: () => navigate('/investor-relations'),
      keywords: ['investor', 'relations', 'lp', 'portal', 'quarterly', 'reporting', 'communication', 'meetings', 'performance']
    },
    {
      id: 'market-intelligence',
      name: 'Market Intelligence',
      description: 'Industry trends, deal database, competitive analysis',
      icon: TrendingUp,
      action: () => navigate('/market-intelligence'),
      keywords: ['market', 'intelligence', 'trends', 'deals', 'database', 'competitive', 'analysis', 'transactions', 'research', 'timing']
    },
    {
      id: 'risk-management',
      name: 'Risk Management',
      description: 'Portfolio risk assessment, ESG monitoring, regulatory compliance',
      icon: Shield,
      action: () => navigate('/risk-management'),
      keywords: ['risk', 'management', 'portfolio', 'assessment', 'esg', 'compliance', 'regulatory', 'stress', 'testing', 'var', 'concentration', 'governance']
    },
    {
      id: 'fund-formation',
      name: 'Fund Formation & Legal',
      description: 'Legal entity management, fund formation, compliance calendar',
      icon: FileText,
      action: () => navigate('/fund-formation'),
      keywords: ['fund', 'formation', 'legal', 'entity', 'compliance', 'calendar', 'regulatory', 'filings', 'lpa', 'documents', 'timeline', 'incorporation']
    },
    {
      id: 'reports',
      name: 'Reports & Analytics',
      description: 'Generate custom reports',
      icon: BarChart3,
      action: () => navigate('/reporting-analytics-hub'),
      keywords: ['reports', 'analytics', 'generate', 'custom']
    },
    {
      id: 'audit',
      name: 'Audit & Version Control',
      description: 'Track changes and compliance',
      icon: GitBranch,
      action: () => navigate('/audit-trail-version-control'),
      keywords: ['audit', 'version', 'control', 'compliance', 'changes']
    },
    {
      id: 'settings',
      name: 'Settings',
      description: 'Open application settings',
      icon: Settings,
      action: () => navigate('/settings'),
      keywords: ['settings', 'preferences', 'config', 'options']
    },
    {
      id: 'profile',
      name: 'User Profile',
      description: 'View and edit user profile',
      icon: User,
      action: () => navigate('/profile'),
      keywords: ['profile', 'user', 'account', 'me']
    },
    {
      id: 'theme',
      name: 'Toggle Theme',
      description: 'Switch between light/dark themes',
      icon: Eye,
      action: () => {
        const event = new CustomEvent('toggle-theme');
        window.dispatchEvent(event);
      },
      keywords: ['theme', 'dark', 'light', 'mode', 'toggle']
    },
    {
      id: 'help',
      name: 'Help & Support',
      description: 'Get help and documentation',
      icon: HelpCircle,
      action: () => navigate('/help'),
      keywords: ['help', 'support', 'docs', 'documentation']
    },
    {
      id: 'clear',
      name: 'Clear Storage',
      description: 'Clear local storage and reload',
      icon: Zap,
      action: () => {
        localStorage.clear();
        window.location.reload();
      },
      keywords: ['clear', 'storage', 'reset', 'reload']
    }
  ];

  // Filter commands based on query
  const filteredCommands = commands.filter(command => {
    if (!query.trim()) return true;
    const searchTerm = query.toLowerCase();
    return (
      command.name.toLowerCase().includes(searchTerm) ||
      command.description.toLowerCase().includes(searchTerm) ||
      command.keywords.some(keyword => keyword.toLowerCase().includes(searchTerm))
    );
  });

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < filteredCommands.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : filteredCommands.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          executeCommand(filteredCommands[selectedIndex]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        closeSearch();
        break;
      case 'Tab':
        e.preventDefault();
        if (filteredCommands.length > 0) {
          setQuery(filteredCommands[selectedIndex].name);
        }
        break;
      default:
        break;
    }
  };

  // Execute a command
  const executeCommand = (command) => {
    // Add to command history
    const historyEntry = {
      command: command.name,
      timestamp: new Date().toISOString(),
      query: query
    };
    setCommandHistory(prev => [historyEntry, ...prev.slice(0, 9)]); // Keep last 10
    
    // Execute the command
    command.action();
    
    // Close search and reset
    closeSearch();
  };

  // Open search
  const openSearch = () => {
    setIsOpen(true);
    setSelectedIndex(0);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // Close search
  const closeSearch = () => {
    setIsOpen(false);
    setQuery('');
    setSelectedIndex(0);
    setHistoryIndex(-1);
  };

  // Global keyboard shortcut (Cmd/Ctrl + K)
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          closeSearch();
        } else {
          openSearch();
        }
      }
    };

    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => document.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (resultsRef.current && !resultsRef.current.contains(e.target)) {
        closeSearch();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <>
      {/* Search Trigger Button */}
      <button
        onClick={openSearch}
        className="flex items-center space-x-2 px-4 py-2 border border-border rounded-lg bg-background text-muted-foreground hover:text-foreground hover:border-ring transition-all"
      >
        <Search className="w-4 h-4" />
        <span className="hidden sm:inline">Search or type a command...</span>
        <div className="hidden sm:flex items-center space-x-1 text-xs bg-muted px-2 py-1 rounded">
          <Command className="w-3 h-3" />
          <span>K</span>
        </div>
      </button>

      {/* CLI Search Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-background z-50 flex items-start justify-center pt-20 transition-colors">
          <div 
            ref={resultsRef}
            className="w-full max-w-2xl mx-4 bg-card border border-border rounded-xl shadow-2xl ring-1 ring-black/5 dark:ring-white/5"
          >
            {/* Search Input */}
            <div className="flex items-center p-4 border-b border-border">
              <Terminal className="w-5 h-5 text-primary mr-3" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a command or search..."
                className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-lg"
                autoFocus
              />
              <button
                onClick={closeSearch}
                className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-96 overflow-y-auto">
              {filteredCommands.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  <Terminal className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No commands found for "{query}"</p>
                  <p className="text-sm mt-2">Try typing a different command or use Cmd+K to see all commands</p>
                </div>
              ) : (
                <div className="py-2">
                  {filteredCommands.map((command, index) => {
                    const Icon = command.icon;
                    return (
                      <button
                        key={command.id}
                        onClick={() => executeCommand(command)}
                        className={`w-full flex items-center p-4 hover:bg-muted transition-colors ${
                          index === selectedIndex ? 'bg-primary/10 border-r-2 border-primary' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3 flex-1">
                          <Icon className="w-5 h-5 text-primary" />
                          <div className="text-left">
                            <div className="font-medium text-foreground">{command.name}</div>
                            <div className="text-sm text-muted-foreground">{command.description}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                          {index === selectedIndex && (
                            <div className="flex items-center space-x-1">
                              <span>Press</span>
                              <kbd className="px-2 py-1 bg-muted rounded text-xs">Enter</kbd>
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border bg-muted">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center space-x-4">
                  <span>↑↓ Navigate</span>
                  <span>Enter Select</span>
                  <span>Esc Close</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Command className="w-3 h-3" />
                  <span>Global shortcut: Cmd+K</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CLISearchBar;
