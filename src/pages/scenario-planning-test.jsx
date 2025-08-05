/**
 * Simple Scenario Planning Test Page
 */

import React from 'react';
import { TrendingUp } from 'lucide-react';

const ScenarioPlanningTest = () => {
  console.log('✅ Scenario Planning Test component loaded successfully');
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Scenario Planning Tools</h1>
                <p className="text-sm text-gray-600">Testing - Basic functionality</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Test Status</h2>
          <p className="text-green-600">✅ Component is loading successfully</p>
          <p className="text-blue-600">🔧 Now testing scenario service integration...</p>
        </div>
      </div>
    </div>
  );
};

export default ScenarioPlanningTest;
