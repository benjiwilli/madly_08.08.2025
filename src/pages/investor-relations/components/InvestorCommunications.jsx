import React, { useState } from 'react';
import { 
  Mail, 
  Send,
  Users,
  Calendar,
  Plus,
  Eye,
  Download
} from 'lucide-react';
import Button from '../../../components/ui/Button';

/**
 * Investor Communications Component
 * Manage investor communications and updates
 */

const InvestorCommunications = ({ investors }) => {
  const [isComposing, setIsComposing] = useState(false);

  const communications = [
    {
      id: 'comm_001',
      subject: 'Q4 2024 Portfolio Update',
      type: 'Newsletter',
      date_sent: '2025-01-15',
      recipients: 24,
      open_rate: 95,
      status: 'sent'
    },
    {
      id: 'comm_002',
      subject: 'New Investment Announcement - Delta Corp',
      type: 'Investment Update',
      date_sent: '2024-12-15',
      recipients: 24,
      open_rate: 100,
      status: 'sent'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Investor Communications</h2>
            <p className="text-gray-600 mt-1">Manage investor updates and communications</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <Button variant="outline" iconName="Download">
              Export History
            </Button>
            <Button 
              iconName="Plus"
              onClick={() => setIsComposing(true)}
            >
              New Communication
            </Button>
          </div>
        </div>
      </div>

      {/* Communication Templates */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Communication Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 border border-gray-200 rounded-lg hover:border-primary transition-colors cursor-pointer">
            <Mail className="text-blue-600 mb-3" size={24} />
            <h4 className="font-medium text-gray-900 mb-2">Quarterly Newsletter</h4>
            <p className="text-sm text-gray-600 mb-3">Comprehensive quarterly update with portfolio performance</p>
            <Button size="sm" variant="outline" className="w-full">
              Use Template
            </Button>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg hover:border-primary transition-colors cursor-pointer">
            <Send className="text-green-600 mb-3" size={24} />
            <h4 className="font-medium text-gray-900 mb-2">Investment Update</h4>
            <p className="text-sm text-gray-600 mb-3">New investment or exit announcement</p>
            <Button size="sm" variant="outline" className="w-full">
              Use Template
            </Button>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg hover:border-primary transition-colors cursor-pointer">
            <Calendar className="text-purple-600 mb-3" size={24} />
            <h4 className="font-medium text-gray-900 mb-2">Event Invitation</h4>
            <p className="text-sm text-gray-600 mb-3">Annual meeting and event invitations</p>
            <Button size="sm" variant="outline" className="w-full">
              Use Template
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Communications */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Communications</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {communications.map((comm) => (
            <div key={comm.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <Mail className="text-blue-600" size={20} />
                    <div>
                      <h4 className="text-lg font-medium text-gray-900">{comm.subject}</h4>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-gray-600">Type: {comm.type}</span>
                        <span className="text-sm text-gray-600">Recipients: {comm.recipients}</span>
                        <span className="text-sm text-gray-600">Open Rate: {comm.open_rate}%</span>
                        <span className="text-sm text-gray-600">Sent: {comm.date_sent}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    {comm.status}
                  </span>

                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline" iconName="Eye">
                      View
                    </Button>
                    <Button size="sm" variant="outline" iconName="Download">
                      Export
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Communication Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Send className="text-blue-600" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sent</p>
              <p className="text-2xl font-bold text-gray-900">48</p>
              <p className="text-sm text-blue-600">This year</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-50 rounded-lg">
              <Eye className="text-green-600" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Open Rate</p>
              <p className="text-2xl font-bold text-gray-900">97.5%</p>
              <p className="text-sm text-green-600">Industry leading</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-50 rounded-lg">
              <Users className="text-purple-600" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Active Recipients</p>
              <p className="text-2xl font-bold text-gray-900">24</p>
              <p className="text-sm text-purple-600">All LPs engaged</p>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {communications.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Mail size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No communications yet</h3>
          <p className="text-gray-600 mb-6">
            Start communicating with your investors by sending your first update.
          </p>
          <Button 
            iconName="Plus"
            onClick={() => setIsComposing(true)}
          >
            Send First Communication
          </Button>
        </div>
      )}
    </div>
  );
};

export default InvestorCommunications;
