import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Command, ArrowUp, ArrowDown, Terminal, Zap } from 'lucide-react';
import { cn } from '../../utils/cn';

/**
 * Global search component with keyboard shortcuts
 * Supports / and Cmd+K/Ctrl+K shortcuts
 */
export function GlobalSearch({ className }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const paletteRef = useRef(null);

  // Mock search results - replace with actual search implementation
  const searchResults = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      description: 'View portfolio overview and KPIs',
      path: '/dashboard',
      category: 'Pages'
    },
    {
      id: 'deal-intake',
      title: 'Deal Intake Wizard',
      description: 'Upload and map deal data',
      path: '/deal-intake-wizard',
      category: 'Pages'
    },
    {
      id: 'valuation',
      title: 'Valuation Workbench',
      description: 'Multiple valuation methods',
      path: '/deal-valuation-workbench',
      category: 'Pages'
    },
    {
      id: 'ic-pack',
      title: 'IC Pack & Approvals',
      description: 'Investment committee workflows',
      path: '/ic-pack',
      category: 'Pages'
    }
  ].filter(item => 
    query.length === 0 || 
    item.title.toLowerCase().includes(query.toLowerCase()) ||
    item.description.toLowerCase().includes(query.toLowerCase())
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Prevent shortcuts when typing in other inputs
      const isInInput = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable;
      
      if (e.key === '/' && !isInInput) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
      
      if (e.key === 'Escape') {
        if (isOpen) {
          e.preventDefault();
          setIsOpen(false);
          setQuery('');
          inputRef.current?.blur();
        }
      }
      
      if (isOpen && searchResults.length > 0) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex(prev => (prev + 1) % searchResults.length);
        }
        
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex(prev => prev === 0 ? searchResults.length - 1 : prev - 1);
        }
        
        if (e.key === 'Enter' && searchResults[selectedIndex]) {
          e.preventDefault();
          navigate(searchResults[selectedIndex].path);
          setIsOpen(false);
          setQuery('');
          inputRef.current?.blur();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, searchResults, navigate]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (paletteRef.current && !paletteRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const handleItemSelect = (item) => {
    navigate(item.path);
    setIsOpen(false);
    setQuery('');
    inputRef.current?.blur();
  };

  return (
    <div className={cn('relative', className)} ref={paletteRef}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleInputFocus}
          placeholder="Search or press / to focus"
          className={cn(
            'w-full h-10 pl-10 pr-20 text-sm bg-white dark:bg-gray-800',
            'border border-gray-200 dark:border-gray-700 rounded-lg',
            'placeholder:text-gray-500 dark:placeholder:text-gray-400',
            'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
            'transition-colors'
          )}
          role="combobox"
          aria-expanded={isOpen}
          aria-controls="search-listbox"
          aria-activedescendant={isOpen ? `search-item-${selectedIndex}` : undefined}
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 gap-1">
          <kbd className="hidden sm:inline-flex h-5 px-1.5 items-center gap-1 rounded border bg-gray-100 dark:bg-gray-700 text-[10px] font-mono text-gray-600 dark:text-gray-300">
            <Command className="h-3 w-3" />
            K
          </kbd>
        </div>
      </div>

      {/* Search Results Palette */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden">
          {searchResults.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
              <Terminal className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No results found</p>
              <p className="text-xs mt-1">Try searching for pages, deals, or commands</p>
            </div>
          ) : (
            <div 
              className="py-2 max-h-80 overflow-y-auto"
              id="search-listbox"
              role="listbox"
            >
              {searchResults.map((item, index) => (
                <button
                  key={item.id}
                  id={`search-item-${index}`}
                  onClick={() => handleItemSelect(item)}
                  className={cn(
                    'w-full px-4 py-3 flex items-center gap-3 text-left transition-colors',
                    'hover:bg-gray-50 dark:hover:bg-gray-700',
                    index === selectedIndex && 'bg-gray-50 dark:bg-gray-700'
                  )}
                  role="option"
                  aria-selected={index === selectedIndex}
                >
                  <div className="flex-shrink-0 w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-lg flex items-center justify-center">
                    <Zap className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {item.description}
                    </p>
                  </div>
                  <span className="text-xs text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                    {item.category}
                  </span>
                </button>
              ))}
            </div>
          )}
          
          {/* Footer */}
          <div className="border-t border-gray-100 dark:border-gray-700 px-4 py-2 bg-gray-50 dark:bg-gray-750">
            <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <ArrowUp className="h-3 w-3" />
                  <ArrowDown className="h-3 w-3" />
                  to navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-white dark:bg-gray-600 border rounded text-[10px]">↵</kbd>
                  to select
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1 py-0.5 bg-white dark:bg-gray-600 border rounded text-[10px]">esc</kbd>
                  to close
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
