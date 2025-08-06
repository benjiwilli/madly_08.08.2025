import React from 'react';
import { Link } from 'react-router-dom';
import { 
  HelpCircle, 
  BookOpen, 
  MessageCircle, 
  Keyboard,
  Search,
  Zap
} from 'lucide-react';

export default function HelpPage() {
  const shortcuts = [
    { key: '/', description: 'Open global search' },
    { key: '⌘+K', description: 'Open command palette (Mac)' },
    { key: 'Ctrl+K', description: 'Open command palette (Windows/Linux)' },
    { key: 'Esc', description: 'Close modals and dropdowns' },
  ];

  const quickLinks = [
    {
      title: 'Dashboard',
      description: 'Overview of your deals and activities',
      path: '/dashboard',
      icon: BookOpen
    },
    {
      title: 'Deal Intake Wizard',
      description: 'Create new deal entries step by step',
      path: '/deal-intake-wizard',
      icon: Zap
    },
    {
      title: 'Deal Valuation Workbench',
      description: 'Analyze and value potential deals',
      path: '/deal-valuation-workbench',
      icon: BookOpen
    },
    {
      title: 'Financial Model Builder',
      description: 'Build comprehensive financial models',
      path: '/financial-model-builder',
      icon: BookOpen
    }
  ];

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-border dark:border-gray-700">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border dark:border-gray-700">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-8 h-8 text-primary dark:text-indigo-400" />
            <div>
              <h1 className="text-2xl font-bold text-foreground dark:text-white">Help & Support</h1>
              <p className="text-muted-foreground dark:text-gray-400 mt-1">
                Get help using the MAD LAB platform
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-8">
          {/* Quick Navigation */}
          <section>
            <h2 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center gap-2">
              <Search className="w-5 h-5" />
              Quick Navigation
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quickLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-start gap-3 p-4 border border-border dark:border-gray-700 rounded-lg hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors"
                >
                  <link.icon className="w-5 h-5 text-primary dark:text-indigo-400 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-medium text-foreground dark:text-white">
                      {link.title}
                    </h3>
                    <p className="text-sm text-muted-foreground dark:text-gray-400 mt-1">
                      {link.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section>
            <h2 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center gap-2">
              <Keyboard className="w-5 h-5" />
              Keyboard Shortcuts
            </h2>
            <div className="space-y-3">
              {shortcuts.map((shortcut) => (
                <div
                  key={shortcut.key}
                  className="flex items-center justify-between p-3 bg-muted/50 dark:bg-gray-700 rounded-lg"
                >
                  <span className="text-foreground dark:text-white">
                    {shortcut.description}
                  </span>
                  <kbd className="px-2 py-1 text-xs font-semibold text-foreground dark:text-gray-200 bg-white dark:bg-gray-600 border border-border dark:border-gray-500 rounded">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>
          </section>

          {/* Getting Started */}
          <section>
            <h2 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Getting Started
            </h2>
            <div className="prose dark:prose-invert max-w-none">
              <p className="text-muted-foreground dark:text-gray-400">
                Welcome to MAD LAB! Here are some tips to get you started:
              </p>
              <ul className="text-muted-foreground dark:text-gray-400 space-y-2 mt-3">
                <li>Use the <strong>Deal Intake Wizard</strong> to create your first deal</li>
                <li>Access <strong>Global Search</strong> using the "/" key or search bar</li>
                <li>Explore different modules from the main navigation</li>
                <li>Use the <strong>Dashboard</strong> to get an overview of your activities</li>
              </ul>
            </div>
          </section>

          {/* Support */}
          <section>
            <h2 className="text-lg font-semibold text-foreground dark:text-white mb-4 flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Need More Help?
            </h2>
            <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg">
              <p className="text-indigo-900 dark:text-indigo-300 mb-3">
                This is a demonstration environment showcasing the MAD LAB platform capabilities.
              </p>
              <p className="text-indigo-700 dark:text-indigo-400 text-sm">
                For production support and documentation, contact your system administrator.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
