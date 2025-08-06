import React from 'react';
import { AlertTriangle, Clock, Shield, RefreshCw } from 'lucide-react';

const SessionTimeoutModal = ({ 
  isOpen, 
  timeRemaining, 
  onExtend, 
  onLogout 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4 border-l-4 border-red-500">
        <div className="flex items-center mb-4">
          <AlertTriangle className="h-6 w-6 text-red-500 mr-3" />
          <h2 className="text-lg font-semibold text-gray-900">
            Session Expiring Soon
          </h2>
        </div>
        
        <div className="mb-6">
          <div className="flex items-center mb-3">
            <Clock className="h-5 w-5 text-gray-500 mr-2" />
            <span className="text-sm text-gray-600">Time remaining:</span>
            <span className="ml-2 font-mono text-lg font-bold text-destructive">
              {timeRemaining}
            </span>
          </div>
          
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
            <div className="flex items-start">
              <Shield className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium mb-1">Security Notice</p>
                <p>
                  Your session will expire automatically to protect sensitive 
                  financial data. All unsaved work will be lost.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onExtend}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 
                     transition-colors duration-200 flex items-center justify-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Extend Session
          </button>
          
          <button
            onClick={onLogout}
            className="flex-1 bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 
                     transition-colors duration-200"
          >
            Logout Safely
          </button>
        </div>
        
        <div className="mt-4 text-xs text-gray-500 text-center">
          Sessions auto-expire after 30 minutes of inactivity for regulatory compliance
        </div>
      </div>
    </div>
  );
};

export default SessionTimeoutModal;