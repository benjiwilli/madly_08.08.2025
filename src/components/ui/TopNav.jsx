import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  User, 
  Settings, 
  LogOut, 
  ChevronDown, 
  Plus, 
  HelpCircle,
  MoreVertical
} from 'lucide-react';
import { GlobalSearch } from './GlobalSearch';
import { IconButton } from './IconButton';
import { useScrolled } from '../../hooks/useScrolled';
import { cn } from '../../utils/cn';
import NotificationDropdown from '../notifications/NotificationDropdown';

/**
 * Modern horizontal top navigation bar with 3-zone layout
 * Left: Logo + Product Name
 * Center: Global Search with keyboard shortcuts
 * Right: Quick Actions + User Menu
 */
export function TopNav() {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const userMenuRef = useRef(null);
  const userButtonRef = useRef(null);
  const firstMenuItemRef = useRef(null);
  const { scrolled } = useScrolled(10);
  const [activePath, setActivePath] = useState(() => window.location?.pathname || '/');

  const handleLogout = async () => {
    await signOut();
    setShowUserMenu(false);
    setAnnouncement('Signed out successfully');
    requestAnimationFrame(() => userButtonRef.current?.focus());
  };

  // Announce navigation changes
  const announceNavigation = (path) => {
    const pathNames = {
      '/dashboard': 'Navigated to Dashboard',
      '/deal-intake-wizard': 'Navigated to Deal Intake Wizard',
      '/help': 'Navigated to Help and Support',
      '/profile': 'Navigated to Profile',
      '/settings': 'Navigated to Settings'
    };
    setAnnouncement(pathNames[path] || `Navigated to ${path}`);
  };

  // Handle user menu open/close with announcements
  const toggleUserMenu = () => {
    const newState = !showUserMenu;
    setShowUserMenu(newState);
    setAnnouncement(newState ? 'User menu opened' : 'User menu closed');
    
    if (newState) {
      // Focus first menu item when opening
      requestAnimationFrame(() => firstMenuItemRef.current?.focus());
    }
  };

  // Handle clicking outside user menu to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        showUserMenu &&
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target) &&
        userButtonRef.current &&
        !userButtonRef.current.contains(event.target)
      ) {
        setShowUserMenu(false);
        setAnnouncement('User menu closed');
      }
    };

    const handleMenuTabTrap = (e, menuItems) => {
      if (menuItems && menuItems.length > 0) {
        const firstItem = menuItems[0];
        const lastItem = menuItems[menuItems.length - 1];
        
        if (e.shiftKey && document.activeElement === firstItem) {
          e.preventDefault();
          lastItem.focus();
        } else if (!e.shiftKey && document.activeElement === lastItem) {
          e.preventDefault();
          firstItem.focus();
        }
      }
    };

    const handleKeyDown = (e) => {
      if (showUserMenu) {
        // Focus trap for user menu
        if (e.key === 'Tab') {
          const menuItems = userMenuRef.current?.querySelectorAll('[role="menuitem"], button');
          handleMenuTabTrap(e, menuItems);
        }
        
        if (e.key === 'Escape') {
          e.stopPropagation();
          setShowUserMenu(false);
          setAnnouncement('User menu closed');
          requestAnimationFrame(() => userButtonRef.current?.focus());
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showUserMenu]);

  return (
    <header 
      className={cn(
        'sticky top-0 z-40 border-b bg-white dark:bg-gray-900',
        'border-gray-200/60 dark:border-gray-700/60',
        'transition-all duration-200',
        scrolled ? 'shadow-sm border-gray-200/80 dark:border-gray-700/80' : ''
      )}
    >
      <div className="mx-auto max-w-screen-2xl px-6 lg:px-8">
        {/* Primary navigation landmark */}
        <nav aria-label="Primary" role="navigation">
          <div className="h-14 flex items-center gap-8">
            {/* Left Zone: Logo + Brand */}
            <div className="min-w-[240px] flex items-center">
              <Link 
                to="/dashboard" 
                className="group flex items-center gap-4 py-2 px-1 rounded-xl hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                aria-label="Go to Dashboard"
                aria-current={activePath === '/dashboard' ? 'page' : undefined}
                onClick={() => {
                  setActivePath('/dashboard');
                  announceNavigation('/dashboard');
                }}
              >
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-card shadow-sm shrink-0 transition-shadow duration-200">
                  <img
                    src="/assets/images/madlab.png"
                    alt="MAD LAB logo"
                    className="absolute inset-0 w-full h-full object-contain"
                    fetchpriority="high"
                    decoding="async"
                  />
                </div>
              </Link>
            </div>

            {/* Center Zone: Global Search */}
            <div className="flex-1 flex justify-center">
              <div className="w-full max-w-2xl">
                <GlobalSearch />
              </div>
            </div>

            {/* Right Zone: Quick Actions + User Menu */}
            <div className="min-w-[280px] flex items-center justify-end gap-2">
              {/* Desktop quick actions */}
              <div className="hidden md:flex items-center gap-2">
                <IconButton
                  icon={Plus}
                  label="Create new item"
                  onClick={() => { 
                    navigate('/deal-intake-wizard'); 
                    setActivePath('/deal-intake-wizard');
                    announceNavigation('/deal-intake-wizard');
                  }}
                  className="hidden lg:flex hover:scale-105 transition-transform duration-200 focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                />
                <div className="relative">
                  <div className="p-1 rounded-lg hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors duration-200 focus-within:ring focus-within:ring-primary/30 focus-within:ring-offset-2">
                    <NotificationDropdown />
                  </div>
                </div>
                <IconButton
                  icon={HelpCircle}
                  label="Help and support"
                  onClick={() => { 
                    navigate('/help'); 
                    setActivePath('/help');
                    announceNavigation('/help');
                  }}
                  className="hidden md:flex hover:scale-105 transition-transform duration-200 focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                />
              </div>

              {/* Mobile overflow: kebab with sheet-like dropdown */}
              <div className="md:hidden relative">
                <button
                  className="p-2 rounded-lg hover:bg-gray-50/50 dark:hover:bg-gray-800/30 focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                  aria-label="Open menu"
                  onClick={toggleUserMenu}
                >
                  <MoreVertical className="w-5 h-5 text-gray-500" />
                </button>
                {showUserMenu && (
                  <div
                    id="mobile-overflow-menu"
                    ref={userMenuRef}
                    className="absolute right-0 mt-2 w-56 bg-white/95 dark:bg-gray-900/95 border border-gray-200/50 dark:border-gray-700/50 rounded-xl shadow-elevated z-50"
                    role="menu"
                  >
                    <button
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50/80 dark:hover:bg-gray-800/40"
                      onClick={() => { navigate('/deal-intake-wizard'); setShowUserMenu(false); announceNavigation('/deal-intake-wizard'); }}
                    >New Deal</button>
                    <button
                      className="w-full text-left px-4 py-3 text-sm hover:bg-gray-50/80 dark:hover:bg-gray-800/40"
                      onClick={() => { navigate('/help'); setShowUserMenu(false); announceNavigation('/help'); }}
                    >Help & Support</button>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="relative ml-2">
                <button
                  ref={userButtonRef}
                  onClick={toggleUserMenu}
                  className={cn(
                    'group flex items-center gap-3 h-11 px-3 py-2 rounded-xl transition-all duration-200',
                    'hover:bg-gray-50/80 dark:hover:bg-gray-800/40 hover:shadow-subtle',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-2',
                    showUserMenu && 'bg-gray-50/80 dark:bg-gray-800/40 shadow-subtle'
                  )}
                  aria-label="User menu"
                  aria-haspopup="menu"
                  aria-expanded={showUserMenu}
                  aria-controls="user-menu-dropdown"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900 dark:to-indigo-800 rounded-full flex items-center justify-center shadow-subtle group-hover:shadow-soft transition-shadow duration-200">
                    <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="hidden lg:block text-left min-w-0">
                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[9rem] leading-tight">
                      {userProfile?.full_name || user?.email || 'User'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[9rem] leading-tight mt-0.5">
                      {userProfile?.role?.replace('_', ' ').toUpperCase() || 'User'}
                    </div>
                  </div>
                  <ChevronDown className={cn(
                    'w-4 h-4 text-gray-400 dark:text-gray-500 hidden lg:block transition-transform duration-200',
                    showUserMenu && 'rotate-180'
                  )} />
                </button>

                {/* User Menu Dropdown */}
                {showUserMenu && (
                  <div
                    id="user-menu-dropdown"
                    ref={userMenuRef}
                    className={cn(
                      'absolute right-0 mt-3 w-64 bg-white/95 dark:bg-gray-900/95',
                      'border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-elevated z-50',
                      'animate-in slide-in-from-top-2 fade-in duration-300 ease-out'
                    )}
                    role="menu"
                    aria-label="User menu"
                  >
                    {/* Quick Density Toggle */}
                    <div className="px-5 py-3 border-b border-gray-100/50 dark:border-gray-700/50">
                      <div className="flex items-center justify-between text-sm">
                        <span>Density</span>
                        <div className="flex gap-2">
                          <button className="px-2 py-1 rounded bg-muted text-xs" onClick={() => {
                            try { const evt = new CustomEvent('ui:set-density', { detail: 'comfortable' }); window.dispatchEvent(evt); } catch {}
                            setAnnouncement('Density set to comfortable');
                          }}>Comfortable</button>
                          <button className="px-2 py-1 rounded bg-muted text-xs" onClick={() => {
                            try { const evt = new CustomEvent('ui:set-density', { detail: 'compact' }); window.dispatchEvent(evt); } catch {}
                            setAnnouncement('Density set to compact');
                          }}>Compact</button>
                        </div>
                      </div>
                    </div>
                    {/* User Info Header */}
                    <div className="px-5 py-4 border-b border-gray-100/50 dark:border-gray-700/50">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-100 to-indigo-200 dark:from-indigo-900 dark:to-indigo-800 rounded-full flex items-center justify-center shadow-subtle">
                          <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white truncate leading-tight">
                            {userProfile?.full_name || user?.email || 'User'}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate leading-tight mt-1">
                            {userProfile?.role?.replace('_', ' ').toUpperCase() || 'User'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      <Link
                        ref={firstMenuItemRef}
                        to="/profile"
                        className="flex items-center px-5 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-all duration-200 group focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                        onClick={() => {
                          setShowUserMenu(false);
                          setActivePath('/profile');
                          announceNavigation('/profile');
                        }}
                        role="menuitem"
                        aria-current={activePath === '/profile' ? 'page' : undefined}
                      >
                        <User className="w-4 h-4 mr-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
                        <span className="font-medium">Profile</span>
                      </Link>
                      
                      <Link
                        to="/settings"
                        className="flex items-center px-5 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-all duration-200 group focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                        onClick={() => {
                          setShowUserMenu(false);
                          setActivePath('/settings');
                          announceNavigation('/settings');
                        }}
                        role="menuitem"
                        aria-current={activePath === '/settings' ? 'page' : undefined}
                      >
                        <Settings className="w-4 h-4 mr-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
                        <span className="font-medium">Settings</span>
                      </Link>

                      <Link
                        to="/deal-intake-wizard"
                        className="flex items-center px-5 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-all duration-200 group lg:hidden focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                        onClick={() => {
                          setShowUserMenu(false);
                          setActivePath('/deal-intake-wizard');
                          announceNavigation('/deal-intake-wizard');
                        }}
                        role="menuitem"
                        aria-current={activePath === '/deal-intake-wizard' ? 'page' : undefined}
                      >
                        <Plus className="w-4 h-4 mr-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
                        <span className="font-medium">New Deal</span>
                      </Link>

                      <Link
                        to="/help"
                        className="flex items-center px-5 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-all duration-200 group md:hidden focus-visible:outline-none focus-visible:ring focus-visible:ring-primary/30 focus-visible:ring-offset-2"
                        onClick={() => {
                          setShowUserMenu(false);
                          setActivePath('/help');
                          announceNavigation('/help');
                        }}
                        role="menuitem"
                        aria-current={activePath === '/help' ? 'page' : undefined}
                      >
                        <HelpCircle className="w-4 h-4 mr-4 text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-200 transition-colors duration-200" />
                        <span className="font-medium">Help & Support</span>
                      </Link>
                    </div>

                    {/* Sign Out */}
                    <div className="border-t border-gray-100/50 dark:border-gray-700/50 mt-2">
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-5 py-3 text-sm text-destructive dark:text-red-400 hover:bg-red-50/80 dark:hover:bg-red-900/20 transition-all duration-200 group mt-2 focus-visible:outline-none focus-visible:ring focus-visible:ring-red-300 focus-visible:ring-offset-2"
                        role="menuitem"
                      >
                        <LogOut className="w-4 h-4 mr-4 group-hover:scale-105 transition-transform duration-200" />
                        <span className="font-medium">Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </nav>
      </div>
      
      {/* Live region for screen reader announcements */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>
    </header>
  );
}
