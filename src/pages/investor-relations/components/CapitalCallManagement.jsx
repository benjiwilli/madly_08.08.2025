import React, { useState } from 'react';
import { 
  DollarSign, 
  Calendar,
  Users,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Send,
  Download,
  Eye
} from 'lucide-react';
import Button from '../../../components/ui/Button';

/**
 * Capital Call Management Component
 * Manage capital calls and distributions for LPs
 */

const CapitalCallManagement = ({ capitalCalls, investors }) => {
  const [isCreating, setIsCreating] = useState(false);

  const formatCurrency = (amount) => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(1)}M`;
    }
    return `$${amount.toLocaleString()}`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-success/10 text-green-800';
      case 'pending':
        return 'bg-warning/10 text-yellow-800';
      case 'planned':
        return 'bg-primary/10 text-blue-800';
      default:
        return 'bg-muted text-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={16} className="text-success" />;
      case 'pending':
        return <Clock size={16} className="text-warning" />;
      case 'planned':
        return <Clock size={16} className="text-primary" />;
      default:
        return <AlertTriangle size={16} className="text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Capital Call Management</h2>
            <p className="text-muted-foreground mt-1">Manage capital calls and distributions</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 lg:mt-0">
            <Button variant="outline" iconName="Download">
              Export History
            </Button>
            <Button 
              iconName="Plus"
              onClick={() => setIsCreating(true)}
            >
              New Capital Call
            </Button>
          </div>
        </div>
      </div>

      {/* Capital Calls List */}
      <div className="bg-white rounded-xl shadow-sm border border-border">
        <div className="p-6 border-b border-border">
          <h3 className="text-lg font-semibold text-foreground">Recent Capital Calls</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {capitalCalls.map((call) => (
            <div key={call.id} className="p-6 hover:bg-muted/50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <DollarSign className="text-success" size={20} />
                    <div>
                      <h4 className="text-lg font-medium text-foreground">{call.number}</h4>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-muted-foreground">Amount: {formatCurrency(call.amount)}</span>
                        <span className="text-sm text-muted-foreground">Due: {call.due_date}</span>
                        <span className="text-sm text-muted-foreground">Response: {call.response_rate}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(call.status)}
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(call.status)}`}>
                      {call.status}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button size="sm" variant="outline" iconName="Eye">
                      View
                    </Button>
                    {call.status === 'pending' && (
                      <Button size="sm" iconName="Send">
                        Send Reminder
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-success/5 rounded-lg">
              <CheckCircle className="text-success" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Called</p>
              <p className="text-2xl font-bold text-foreground">$325M</p>
              <p className="text-sm text-success">65% of commitments</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-primary/5 rounded-lg">
              <Clock className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Pending Calls</p>
              <p className="text-2xl font-bold text-foreground">$18.5M</p>
              <p className="text-sm text-primary">Due Feb 15, 2025</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-50 rounded-lg">
              <Users className="text-primary" size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Response Rate</p>
              <p className="text-2xl font-bold text-foreground">98.5%</p>
              <p className="text-sm text-primary">Average LP response</p>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {capitalCalls.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-border p-12 text-center">
          <DollarSign size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No capital calls yet</h3>
          <p className="text-muted-foreground mb-6">
            Create your first capital call to start collecting commitments from your LPs.
          </p>
          <Button 
            iconName="Plus"
            onClick={() => setIsCreating(true)}
          >
            Create First Capital Call
          </Button>
        </div>
      )}
    </div>
  );
};

export default CapitalCallManagement;
