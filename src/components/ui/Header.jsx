import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { 
  User, 
  Settings, 
  LogOut,
  ChevronDown
} from "lucide-react";
import NotificationDropdown from "../notifications/NotificationDropdown";
import CLISearchBar from './CLISearchBar';

export function Header() {
  const { user, userProfile, signOut } = useAuth();
  const navigate = useNavigate();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef(null);
  const userButtonRef = useRef(null);
  const firstMenuItemRef = useRef(null);

  const handleLogout = async () => {
    await signOut();
    setShowUserMenu(false);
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
      }
    };

    const handleKeyDown = (e) => {
      // Close on Escape
      if (e.key === 'Escape' && showUserMenu) {
        e.stopPropagation();
        setShowUserMenu(false);
        // Return focus to the trigger
        requestAnimationFrame(() => userButtonRef.current?.focus());
      }
    };

    const handleWindowBlur = () => {
      // Close menu when window loses focus (e.g., cmd+tab)
      if (showUserMenu) setShowUserMenu(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [showUserMenu]);

  // When menu opens, move focus to first actionable item for accessibility
  useEffect(() => {
    if (showUserMenu) {
      const t = setTimeout(() => firstMenuItemRef.current?.focus(), 0);
      return () => clearTimeout(t);
    }
  }, [showUserMenu]);

  return (
    <header className="bg-background/95 backdrop-blur-md border-b border-border sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 md:px-8 py-3 md:py-4 flex items-center justify-between gap-6">
        {/* Logo and Title */}
        <div className="flex items-center">
          <Link to="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-opacity min-w-0" aria-label="Go to Dashboard">
            {/* Brand mark: ensure full-bleed logo inside fixed square, no white margins */}
            <div className="relative w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-lg overflow-hidden bg-transparent shrink-0">
              <img
                src="/assets/images/madlab.png"
                alt="CPP DealLab"
                className="absolute inset-0 w-full h-full object-cover"
                fetchpriority="high"
                decoding="async"
              />
            </div>
            {/* Logo already contains text, no additional wordmark needed */}
          </Link>
        </div>

        {/* CLI Search Bar (center, restrained) */}
        <div className="flex-1 max-w-xl mx-4 hidden sm:block">
          <CLISearchBar />
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3 md:gap-4">
          {/* Notifications */}
          <NotificationDropdown />

          {/* User Menu */}
          <div className="relative">
            <button
              ref={userButtonRef}
              onClick={() => setShowUserMenu((v) => !v)}
              className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              aria-haspopup="menu"
              aria-expanded={showUserMenu}
              aria-controls="user-menu-dropdown"
            >
              <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-primary" />
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-sm font-medium text-foreground truncate max-w-[10rem]">
                  {userProfile?.full_name || user?.email || 'User'}
                </div>
                <div className="text-xs text-muted-foreground truncate max-w-[10rem]">
                  {userProfile?.role?.replace('_', ' ').toUpperCase() || 'User'}
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground hidden sm:block" />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div
                id="user-menu-dropdown"
                ref={userMenuRef}
                className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg z-50 fade-in overflow-hidden"
                role="menu"
                aria-label="User menu"
              >
                <Link
                  to="/profile"
                  className="flex items-center px-3 py-2 text-sm text-card-foreground hover:bg-muted transition-colors focus:outline-none focus-visible:bg-muted"
                  onClick={() => setShowUserMenu(false)}
                  role="menuitem"
                  ref={firstMenuItemRef}
                >
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </Link>
                <button
                  className="flex items-center w-full px-3 py-2 text-sm text-card-foreground hover:bg-muted transition-colors text-left focus:outline-none focus-visible:bg-muted"
                  onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                  role="menuitem"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </button>
                <hr className="my-1 border-border" />
                <button
                  onClick={handleLogout}
                  className="flex items-center w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors focus:outline-none focus-visible:bg-destructive/10"
                  role="menuitem"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
