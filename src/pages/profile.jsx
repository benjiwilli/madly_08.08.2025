import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Mail, Shield, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { user, userProfile } = useAuth();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-border dark:border-gray-700">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border dark:border-gray-700">
          <h1 className="text-2xl font-bold text-foreground dark:text-white">Profile</h1>
          <p className="text-muted-foreground dark:text-gray-400 mt-1">
            Manage your account information and preferences
          </p>
        </div>

        {/* Profile Content */}
        <div className="p-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="w-20 h-20 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center shrink-0">
              <User className="w-10 h-10 text-primary dark:text-indigo-400" />
            </div>

            {/* Profile Info */}
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                  Full Name
                </label>
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <span className="text-foreground dark:text-white">
                    {userProfile?.full_name || 'Not provided'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                  Email
                </label>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-foreground dark:text-white">
                    {user?.email || 'Not provided'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                  Role
                </label>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" />
                  <span className="text-foreground dark:text-white">
                    {userProfile?.role?.replace('_', ' ').toUpperCase() || 'User'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground dark:text-gray-300 mb-1">
                  Member Since
                </label>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-foreground dark:text-white">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Not available'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Demo Mode Notice */}
          <div className="mt-8 p-4 bg-primary/5 dark:bg-blue-900/20 border border-primary/20 dark:border-blue-800 rounded-lg">
            <h3 className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-1">
              Demo Mode Active
            </h3>
            <p className="text-sm text-primary dark:text-blue-400">
              This is a demonstration environment. Profile editing features are not available in demo mode.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
