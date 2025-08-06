import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const DealCard = ({ deal, onViewDeal, onEditDeal }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'prospecting': return 'bg-primary/10 text-blue-800';
      case 'ioi_submitted': return 'bg-purple-100 text-purple-800';
      case 'loi_signed': return 'bg-orange-100 text-orange-800';
      case 'due_diligence': return 'bg-warning/10 text-yellow-800';
      case 'ic_approved': return 'bg-success/10 text-green-800';
      case 'closed': return 'bg-emerald-100 text-emerald-800';
      case 'passed': return 'bg-muted text-foreground';
      default: return 'bg-muted text-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'prospecting': return 'Search';
      case 'ioi_submitted': return 'Send';
      case 'loi_signed': return 'FileCheck';
      case 'due_diligence': return 'FileSearch';
      case 'ic_approved': return 'CheckCircle';
      case 'closed': return 'CheckCircle2';
      case 'passed': return 'X';
      default: return 'Circle';
    }
  };

  const formatStatus = (status) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <Card className="hover:shadow-elevated transition-all duration-200 cursor-pointer group">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-lg truncate group-hover:text-primary transition-colors">
              {deal.name}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1 truncate">
              {deal.target_company}
            </p>
          </div>
          
          <div className="flex items-center space-x-2 ml-3">
            <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(deal.status)}`}>
              <Icon name={getStatusIcon(deal.status)} size={12} />
              <span>{formatStatus(deal.status)}</span>
            </span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted-foreground">Deal Size</div>
              <div className="font-semibold text-foreground">
                {deal.deal_size_usd ? formatCurrency(deal.deal_size_usd, { compact: true }) : 'TBD'}
              </div>
            </div>
            
            <div>
              <div className="text-xs text-muted-foreground">Expected Close</div>
              <div className="font-semibold text-foreground">
                {deal.expected_close_date ? formatDate(deal.expected_close_date) : 'TBD'}
              </div>
            </div>
          </div>

          {/* Location */}
          {deal.location && (
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Icon name="MapPin" size={14} />
              <span>{deal.location}</span>
            </div>
          )}

          {/* Owner */}
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Icon name="User" size={14} />
            <span>{deal.owner?.full_name || 'Unassigned'}</span>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2 pt-2 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewDeal(deal)}
              iconName="Eye"
              iconPosition="left"
              iconSize={14}
              className="flex-1"
            >
              View
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEditDeal(deal)}
              iconName="Edit"
              iconPosition="left"
              iconSize={14}
              className="flex-1"
            >
              Edit
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DealCard;