// Enhanced Progressive Web App Configuration & Mobile Optimization
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import { 
  Smartphone, 
  Download, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Bell,
  Settings,
  Monitor,
  Tablet,
  Globe,
  Zap
} from 'lucide-react';

// Enhanced PWA Service Worker
export class PWAManager {
  constructor() {
    this.isOnline = navigator.onLine;
    this.deferredPrompt = null;
    this.isInstalled = false;
    this.updateAvailable = false;
    
    this.init();
  }

  init() {
    // Check if app is installed
    this.checkInstallation();
    
    // Listen for install prompt
    this.beforeInstallPromptHandler = (e) => {
      e.preventDefault();
      this.deferredPrompt = e;
      this.dispatchEvent('installable', { canInstall: true });
    };
    window.addEventListener('beforeinstallprompt', this.beforeInstallPromptHandler);

    // Listen for app installed
    this.appInstalledHandler = () => {
      this.isInstalled = true;
      this.deferredPrompt = null;
      this.dispatchEvent('installed', { installed: true });
    };
    window.addEventListener('appinstalled', this.appInstalledHandler);

    // Listen for online/offline
    this.onlineHandler = () => {
      this.isOnline = true;
      this.dispatchEvent('online', { online: true });
    };
    window.addEventListener('online', this.onlineHandler);

    this.offlineHandler = () => {
      this.isOnline = false;
      this.dispatchEvent('offline', { online: false });
    };
    window.addEventListener('offline', this.offlineHandler);

    // Service Worker update check
    if ('serviceWorker' in navigator) {
      this.controllerChangeHandler = () => {
        this.updateAvailable = true;
        this.dispatchEvent('updateAvailable', { updateAvailable: true });
      };
      navigator.serviceWorker.addEventListener('controllerchange', this.controllerChangeHandler);
    }
  }

  checkInstallation() {
    // Check if running as PWA
    if (window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone ||
        document.referrer.includes('android-app://')) {
      this.isInstalled = true;
    }
  }

  async install() {
    if (!this.deferredPrompt) return false;
    
    this.deferredPrompt.prompt();
    const { outcome } = await this.deferredPrompt.userChoice;
    this.deferredPrompt = null;
    
    return outcome === 'accepted';
  }

  async requestNotificationPermission() {
    if (!('Notification' in window)) return false;
    
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  async showNotification(title, options = {}) {
    if (Notification.permission !== 'granted') return false;
    
    const registration = await navigator.serviceWorker.ready;
    registration.showNotification(title, {
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      ...options
    });
    
    return true;
  }

  dispatchEvent(type, detail) {
    window.dispatchEvent(new CustomEvent(`pwa-${type}`, { detail }));
  }

  async updateApp() {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.ready;
      registration.update();
      window.location.reload();
    }
  }

  destroy() {
    // Clean up event listeners to prevent memory leaks
    if (this.beforeInstallPromptHandler) {
      window.removeEventListener('beforeinstallprompt', this.beforeInstallPromptHandler);
    }
    if (this.appInstalledHandler) {
      window.removeEventListener('appinstalled', this.appInstalledHandler);
    }
    if (this.onlineHandler) {
      window.removeEventListener('online', this.onlineHandler);
    }
    if (this.offlineHandler) {
      window.removeEventListener('offline', this.offlineHandler);
    }
    if (this.controllerChangeHandler && 'serviceWorker' in navigator) {
      navigator.serviceWorker.removeEventListener('controllerchange', this.controllerChangeHandler);
    }
  }
}

// Mobile-First Responsive Design Hook
export const useResponsiveDesign = () => {
  const [deviceType, setDeviceType] = useState('desktop');
  const [orientation, setOrientation] = useState('portrait');
  const [viewport, setViewport] = useState({
    width: window.innerWidth,
    height: window.innerHeight
  });

  useEffect(() => {
    const updateDevice = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setViewport({ width, height });
      
      if (width < 768) {
        setDeviceType('mobile');
      } else if (width < 1024) {
        setDeviceType('tablet');
      } else {
        setDeviceType('desktop');
      }
      
      setOrientation(width > height ? 'landscape' : 'portrait');
    };

    updateDevice();
    window.addEventListener('resize', updateDevice);
    window.addEventListener('orientationchange', updateDevice);

    return () => {
      window.removeEventListener('resize', updateDevice);
      window.removeEventListener('orientationchange', updateDevice);
    };
  }, []);

  return { deviceType, orientation, viewport };
};

// Mobile Navigation Component
export const MobileNavigation = ({ isOpen, onClose, menuItems = [] }) => {
  const { deviceType } = useResponsiveDesign();

  if (deviceType !== 'mobile') return null;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={onClose}
        />
      )}
      
      {/* Mobile Menu */}
      <div className={`
        fixed top-0 left-0 h-full w-80 bg-white shadow-lg z-50 transform transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Menu</h2>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ×
            </Button>
          </div>
        </div>
        
        <nav className="p-4">
          {menuItems.map((item, index) => (
            <a
              key={index}
              href={item.href}
              className="block py-3 px-2 text-gray-700 hover:bg-gray-100 rounded-md"
              onClick={onClose}
            >
              <div className="flex items-center space-x-3">
                {item.icon}
                <span>{item.label}</span>
              </div>
            </a>
          ))}
        </nav>
      </div>
    </>
  );
};

// PWA Status & Controls Component
const PWAControls = () => {
  const [pwaState, setPwaState] = useState({
    isOnline: navigator.onLine,
    canInstall: false,
    isInstalled: false,
    updateAvailable: false,
    notificationsEnabled: Notification.permission === 'granted'
  });
  
  const [pwaManager] = useState(() => new PWAManager());
  const { deviceType } = useResponsiveDesign();

  useEffect(() => {
    const handlePWAEvents = (event) => {
      const { type, detail } = event;
      
      switch (type) {
        case 'pwa-installable':
          setPwaState(prev => ({ ...prev, canInstall: detail.canInstall }));
          break;
        case 'pwa-installed':
          setPwaState(prev => ({ ...prev, isInstalled: detail.installed, canInstall: false }));
          break;
        case 'pwa-online':
          setPwaState(prev => ({ ...prev, isOnline: detail.online }));
          break;
        case 'pwa-offline':
          setPwaState(prev => ({ ...prev, isOnline: detail.online }));
          break;
        case 'pwa-updateAvailable':
          setPwaState(prev => ({ ...prev, updateAvailable: detail.updateAvailable }));
          break;
        default:
          break;
      }
    };

    window.addEventListener('pwa-installable', handlePWAEvents);
    window.addEventListener('pwa-installed', handlePWAEvents);
    window.addEventListener('pwa-online', handlePWAEvents);
    window.addEventListener('pwa-offline', handlePWAEvents);
    window.addEventListener('pwa-updateAvailable', handlePWAEvents);

    // Initialize PWA manager
    pwaManager.init();

    return () => {
      window.removeEventListener('pwa-installable', handlePWAEvents);
      window.removeEventListener('pwa-installed', handlePWAEvents);
      window.removeEventListener('pwa-online', handlePWAEvents);
      window.removeEventListener('pwa-offline', handlePWAEvents);
      window.removeEventListener('pwa-updateAvailable', handlePWAEvents);
      // Clean up PWA manager
      pwaManager.destroy();
    };
  }, [pwaManager]);

  const handleInstall = async () => {
    const success = await pwaManager.install();
    if (success) {
      setPwaState(prev => ({ ...prev, canInstall: false }));
    }
  };

  const handleEnableNotifications = async () => {
    const granted = await pwaManager.requestNotificationPermission();
    setPwaState(prev => ({ ...prev, notificationsEnabled: granted }));
  };

  const getDeviceIcon = () => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone className="w-5 h-5" />;
      case 'tablet':
        return <Tablet className="w-5 h-5" />;
      default:
        return <Monitor className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mobile & PWA Settings</h1>
          <p className="text-gray-600">Optimize your mobile experience</p>
        </div>
        <div className="flex items-center space-x-2">
          {getDeviceIcon()}
          <Badge variant={pwaState.isOnline ? 'default' : 'destructive'}>
            {pwaState.isOnline ? 'Online' : 'Offline'}
          </Badge>
        </div>
      </div>

      {/* Device & Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle>Device Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-3">
              {getDeviceIcon()}
              <div>
                <p className="font-medium">Device Type</p>
                <p className="text-sm text-gray-600 capitalize">{deviceType}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {pwaState.isOnline ? 
                <Wifi className="w-5 h-5 text-green-600" /> : 
                <WifiOff className="w-5 h-5 text-red-600" />
              }
              <div>
                <p className="font-medium">Connection</p>
                <p className="text-sm text-gray-600">
                  {pwaState.isOnline ? 'Online' : 'Offline'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Globe className="w-5 h-5 text-blue-600" />
              <div>
                <p className="font-medium">App Version</p>
                <p className="text-sm text-gray-600">v1.0.0</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* PWA Features */}
      <Card>
        <CardHeader>
          <CardTitle>Progressive Web App Features</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Install App */}
          {!pwaState.isInstalled && (
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Download className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="font-medium">Install App</p>
                  <p className="text-sm text-gray-600">
                    Add CPP DealLab to your home screen for faster access
                  </p>
                </div>
              </div>
              <Button 
                onClick={handleInstall}
                disabled={!pwaState.canInstall}
                size="sm"
              >
                Install
              </Button>
            </div>
          )}

          {/* App Installed */}
          {pwaState.isInstalled && (
            <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg">
              <Download className="w-5 h-5 text-green-600" />
              <div>
                <p className="font-medium text-green-800">App Installed</p>
                <p className="text-sm text-green-600">
                  CPP DealLab is installed on your device
                </p>
              </div>
            </div>
          )}

          {/* Update Available */}
          {pwaState.updateAvailable && (
            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <RefreshCw className="w-5 h-5 text-yellow-600" />
                <div>
                  <p className="font-medium">Update Available</p>
                  <p className="text-sm text-gray-600">
                    A new version is available with improvements and bug fixes
                  </p>
                </div>
              </div>
              <Button 
                onClick={() => pwaManager.updateApp()}
                size="sm"
                variant="outline"
              >
                Update
              </Button>
            </div>
          )}

          {/* Notifications */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5 text-gray-600" />
              <div>
                <p className="font-medium">Push Notifications</p>
                <p className="text-sm text-gray-600">
                  Get notified about deal updates and important events
                </p>
              </div>
            </div>
            <Button 
              onClick={handleEnableNotifications}
              disabled={pwaState.notificationsEnabled}
              size="sm"
              variant={pwaState.notificationsEnabled ? "default" : "outline"}
            >
              {pwaState.notificationsEnabled ? 'Enabled' : 'Enable'}
            </Button>
          </div>

          {/* Offline Support */}
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <Zap className="w-5 h-5 text-purple-600" />
            <div>
              <p className="font-medium">Offline Support</p>
              <p className="text-sm text-gray-600">
                View cached data and sync when back online
              </p>
            </div>
            <Badge variant="default">Active</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Mobile Optimizations */}
      <Card>
        <CardHeader>
          <CardTitle>Mobile Optimizations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h4 className="font-medium">Performance Features</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Lazy loading for images and components
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Service worker caching
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Optimized bundle splitting
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Touch-friendly UI elements
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium">Accessibility Features</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Screen reader compatibility
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  High contrast mode support
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Keyboard navigation
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Voice input support
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions for Mobile */}
      {deviceType === 'mobile' && (
        <Card>
          <CardHeader>
            <CardTitle>Mobile Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Button className="h-16 flex flex-col items-center justify-center">
                <Download className="w-5 h-5 mb-1" />
                <span className="text-xs">Quick Add Deal</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col items-center justify-center">
                <Bell className="w-5 h-5 mb-1" />
                <span className="text-xs">View Alerts</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col items-center justify-center">
                <Settings className="w-5 h-5 mb-1" />
                <span className="text-xs">Settings</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col items-center justify-center">
                <RefreshCw className="w-5 h-5 mb-1" />
                <span className="text-xs">Sync Data</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PWAControls;
