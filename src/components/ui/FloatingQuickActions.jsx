import React, { useState, useRef, useEffect } from 'react';
import { Zap, X, Search, Plus, Upload, Calculator, Download } from 'lucide-react';
import Button from './Button';

const FloatingQuickActions = ({ actions = [], onActionClick }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const panelRef = useRef(null);
  const toggleBtnRef = useRef(null);
  const srRef = useRef(null);

  const filteredActions = actions.filter(action =>
    action.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
    action.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const closePanel = () => {
    setIsExpanded(false);
    setSearchTerm('');
    // Return focus to toggle button for accessibility
    requestAnimationFrame(() => toggleBtnRef.current?.focus());
  };

  const handleActionClick = (action) => {
    if (onActionClick) {
      onActionClick(action);
    } else if (action.action) {
      action.action();
    }
    setIsExpanded(false);
    setSearchTerm('');
    // announce selection
    if (srRef.current) srRef.current.textContent = `${action.label} executed`;
    requestAnimationFrame(() => toggleBtnRef.current?.focus());
  };

  const getIconComponent = (iconName) => {
    const iconMap = { Plus, Upload, Calculator, Download, Search };
    return iconMap[iconName] || Zap;
  };

  // Close on ESC and basic focus trap within panel
  useEffect(() => {
    if (!isExpanded) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePanel();
      } else if (e.key === 'Tab' && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isExpanded]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <span ref={srRef} className="sr-only" aria-live="polite" aria-atomic="true"></span>
      {/* Expanded Panel */}
      {isExpanded && (
        <div
          ref={panelRef}
          className="absolute bottom-16 right-0 w-80 bg-white border border-gray-200 rounded-lg shadow-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qa-title"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100">
            <h3 id="qa-title" className="text-sm font-medium text-gray-900">Quick Actions</h3>
            <button
              onClick={closePanel}
              className="text-gray-500 hover:text-gray-700 focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-offset-2 rounded"
              aria-label="Close quick actions"
              title="Close quick actions"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={16} aria-hidden="true" />
              <input
                type="text"
                placeholder="Search actions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600"
                autoFocus
                role="searchbox"
                aria-label="Search quick actions"
              />
            </div>
          </div>

          {/* Actions List */}
          <div className="max-h-64 overflow-y-auto" role="listbox" aria-label="Quick actions list">
            {filteredActions.length === 0 ? (
              <div className="p-4 text-center text-gray-600 text-sm">
                No actions found
              </div>
            ) : (
              <div className="p-2">
                {filteredActions.map((action, index) => {
                  const IconComponent = getIconComponent(action.icon);
                  const key = `${action.id ?? action.label}-${index}`;
                  return (
                    <button
                      key={key}
                      onClick={() => handleActionClick(action)}
                      className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-md transition-colors focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500"
                      role="option"
                      aria-selected={false}
                    >
                      <div className="p-1.5 bg-indigo-50 rounded-md">
                        <IconComponent size={16} className="text-indigo-700" aria-hidden="true" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">
                          {action.label}
                        </div>
                        <div className="text-xs text-gray-700 truncate">
                          {action.description}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {action.shortcut && (
                          <span className="text-xs text-gray-600 font-mono">
                            {action.shortcut}
                          </span>
                        )}
                        {action.isAI && (
                          <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-200">
                            AI
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-100 rounded-b-lg">
            <div className="text-xs text-gray-700 text-center">
              {filteredActions.length} of {actions.length} actions
            </div>
          </div>
        </div>
      )}

      {/* Floating Button */}
      <Button
        ref={toggleBtnRef}
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-14 h-14 rounded-full shadow-lg bg-indigo-600 hover:bg-indigo-700 text-white focus-visible:outline-none focus-visible:ring focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        iconName={isExpanded ? 'X' : 'Zap'}
        iconSize={20}
        aria-label={isExpanded ? 'Close quick actions' : 'Open quick actions'}
        title={isExpanded ? 'Close quick actions' : 'Open quick actions'}
        aria-expanded={isExpanded}
        aria-haspopup="dialog"
      />
    </div>
  );
};

export default FloatingQuickActions;
