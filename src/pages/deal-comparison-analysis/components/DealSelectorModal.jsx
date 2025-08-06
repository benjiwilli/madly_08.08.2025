import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';

const DealSelectorModal = ({ isOpen, onClose, onSelectDeals, availableDeals, selectedDealIds }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSize, setFilterSize] = useState('all');
  const [tempSelectedIds, setTempSelectedIds] = useState(selectedDealIds);

  if (!isOpen) return null;

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    { value: 'pipeline', label: 'Pipeline' },
    { value: 'diligence', label: 'Due Diligence' },
    { value: 'negotiation', label: 'Negotiation' },
    { value: 'closed', label: 'Closed' }
  ];

  const sizeOptions = [
    { value: 'all', label: 'All Sizes' },
    { value: 'small', label: 'Small (<$10M)' },
    { value: 'medium', label: 'Medium ($10M-$50M)' },
    { value: 'large', label: 'Large (>$50M)' }
  ];

  const filteredDeals = availableDeals?.filter(deal => {
    const matchesSearch = deal?.name?.toLowerCase()?.includes(searchTerm?.toLowerCase()) ||
                         deal?.target?.toLowerCase()?.includes(searchTerm?.toLowerCase());
    const matchesStatus = filterStatus === 'all' || deal?.status === filterStatus;
    const matchesSize = filterSize === 'all' || deal?.sizeCategory === filterSize;
    
    return matchesSearch && matchesStatus && matchesSize;
  });

  const handleToggleDeal = (dealId) => {
    if (tempSelectedIds?.includes(dealId)) {
      setTempSelectedIds(tempSelectedIds?.filter(id => id !== dealId));
    } else if (tempSelectedIds?.length < 4) {
      setTempSelectedIds([...tempSelectedIds, dealId]);
    }
  };

  const handleConfirm = () => {
    const selectedDeals = availableDeals?.filter(deal => tempSelectedIds?.includes(deal?.id));
    onSelectDeals(selectedDeals);
    onClose();
  };

  const handleCancel = () => {
    setTempSelectedIds(selectedDealIds);
    onClose();
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })?.format(value);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pipeline': return 'bg-primary/10 text-blue-800';
      case 'diligence': return 'bg-warning/10 text-yellow-800';
      case 'negotiation': return 'bg-orange-100 text-orange-800';
      case 'closed': return 'bg-success/10 text-green-800';
      default: return 'bg-muted text-foreground';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-card border border-border rounded-lg shadow-elevated w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Select Deals to Compare</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Choose up to 4 deals for side-by-side comparison
            </p>
          </div>
          
          <button
            onClick={handleCancel}
            className="text-muted-foreground hover:text-foreground transition-smooth"
          >
            <Icon name="X" size={24} />
          </button>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              type="search"
              placeholder="Search deals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e?.target?.value)}
            />
            
            <Select
              options={statusOptions}
              value={filterStatus}
              onChange={setFilterStatus}
              placeholder="Filter by status"
            />
            
            <Select
              options={sizeOptions}
              value={filterSize}
              onChange={setFilterSize}
              placeholder="Filter by size"
            />
          </div>
        </div>

        {/* Deal List */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-3">
            {filteredDeals?.map((deal) => (
              <div
                key={deal?.id}
                className={`border rounded-lg p-4 cursor-pointer transition-smooth ${
                  tempSelectedIds?.includes(deal?.id)
                    ? 'border-primary bg-primary/5' :'border-border hover:border-primary/50'
                }`}
                onClick={() => handleToggleDeal(deal?.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={tempSelectedIds?.includes(deal?.id)}
                          onChange={() => handleToggleDeal(deal?.id)}
                          disabled={!tempSelectedIds?.includes(deal?.id) && tempSelectedIds?.length >= 4}
                          className="w-4 h-4 text-primary border-border rounded focus:ring-primary"
                        />
                        <h3 className="font-semibold text-foreground">{deal?.name}</h3>
                      </div>
                      
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(deal?.status)}`}>
                        {deal?.status?.charAt(0)?.toUpperCase() + deal?.status?.slice(1)}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Target:</span>
                        <div className="font-medium text-foreground">{deal?.target}</div>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">Enterprise Value:</span>
                        <div className="font-medium text-foreground">{formatCurrency(deal?.enterpriseValue)}</div>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">TTM EBITDA:</span>
                        <div className="font-medium text-foreground">{formatCurrency(deal?.ttmEbitda)}</div>
                      </div>
                      
                      <div>
                        <span className="text-muted-foreground">EV/EBITDA:</span>
                        <div className="font-medium text-foreground">{deal?.evEbitdaMultiple?.toFixed(1)}x</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ml-4">
                    <Icon 
                      name={tempSelectedIds?.includes(deal?.id) ? "CheckCircle" : "Circle"} 
                      size={20} 
                      className={tempSelectedIds?.includes(deal?.id) ? "text-primary" : "text-muted-foreground"}
                    />
                  </div>
                </div>
              </div>
            ))}
            
            {filteredDeals?.length === 0 && (
              <div className="text-center py-12">
                <Icon name="Search" size={48} className="text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No deals found</h3>
                <p className="text-muted-foreground">Try adjusting your search criteria</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-border">
          <div className="text-sm text-muted-foreground">
            {tempSelectedIds?.length} of 4 deals selected
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={handleCancel}
            >
              Cancel
            </Button>
            
            <Button
              variant="default"
              onClick={handleConfirm}
              disabled={tempSelectedIds?.length === 0}
            >
              Compare Selected Deals
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealSelectorModal;