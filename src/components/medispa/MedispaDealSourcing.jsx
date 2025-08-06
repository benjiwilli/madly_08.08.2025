import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, TrendingUp, MapPin, DollarSign, Users, Calendar, Target, ChevronRight, Eye, Download, Mail } from 'lucide-react';
import { MedispaDealSourcingService } from '../../services/medispa/dealSourcing';

const MedispaDealSourcing = () => {
  const [deals, setDeals] = useState([]);
  const [filteredDeals, setFilteredDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState({
    location: '',
    revenueRange: { min: '', max: '' },
    serviceTypes: [],
    ownershipStructure: '',
    dealStage: ''
  });
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [dealDetails, setDealDetails] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const dealSourcingService = new MedispaDealSourcingService();

  const serviceTypeOptions = [
    'Botox/Fillers', 'Laser Treatments', 'Body Contouring', 'Skincare',
    'Injectable', 'Laser Hair Removal', 'CoolSculpting', 'Medical Facials',
    'Skin Resurfacing', 'Wellness IV'
  ];

  const ownershipOptions = ['Single Owner', 'Partnership', 'Corporate', 'Franchise'];
  const dealStageOptions = ['Target Identified', 'Initial Outreach', 'Preliminary Review', 'Due Diligence', 'Negotiation'];

  useEffect(() => {
    loadDeals();
  }, []);

  const loadDeals = async () => {
    setLoading(true);
    try {
      const response = await dealSourcingService.searchMedispas(searchCriteria);
      setDeals(response.deals);
      setFilteredDeals(response.deals);
    } catch (error) {
      console.error('Error loading deals:', error);
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const response = await dealSourcingService.searchMedispas(searchCriteria);
      setFilteredDeals(response.deals);
    } catch (error) {
      console.error('Error searching deals:', error);
    }
    setLoading(false);
  };

  const handleDealClick = async (deal) => {
    setSelectedDeal(deal);
    setLoading(true);
    try {
      const details = await dealSourcingService.getDealDetails(deal.id);
      setDealDetails(details);
    } catch (error) {
      console.error('Error loading deal details:', error);
    }
    setLoading(false);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getDealStageColor = (stage) => {
    const colors = {
      'Target Identified': 'bg-gray-100 text-gray-800',
      'Initial Outreach': 'bg-blue-100 text-blue-800',
      'Preliminary Review': 'bg-yellow-100 text-yellow-800',
      'Due Diligence': 'bg-orange-100 text-orange-800',
      'Negotiation': 'bg-green-100 text-green-800'
    };
    return colors[stage] || 'bg-gray-100 text-gray-800';
  };

  const generateOutreach = async (dealId) => {
    try {
      const template = await dealSourcingService.generateOutreachTemplate(dealId, 'initial');
      navigator.clipboard.writeText(`${template.subject}\n\n${template.body}`);
      alert('Outreach template copied to clipboard!');
    } catch (error) {
      console.error('Error generating outreach:', error);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Medispa Deal Sourcing</h1>
          <p className="text-gray-600">Discover and analyze medical spa acquisition opportunities</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Search Criteria</h2>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100"
              >
                <Filter className="w-4 h-4 mr-2" />
                {showFilters ? 'Hide Filters' : 'Show Filters'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchCriteria.location}
                    onChange={(e) => setSearchCriteria({...searchCriteria, location: e.target.value})}
                    placeholder="City, State"
                    className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Revenue Range</label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    value={searchCriteria.revenueRange.min}
                    onChange={(e) => setSearchCriteria({
                      ...searchCriteria, 
                      revenueRange: {...searchCriteria.revenueRange, min: e.target.value}
                    })}
                    placeholder="Min"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="number"
                    value={searchCriteria.revenueRange.max}
                    onChange={(e) => setSearchCriteria({
                      ...searchCriteria, 
                      revenueRange: {...searchCriteria.revenueRange, max: e.target.value}
                    })}
                    placeholder="Max"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Ownership</label>
                <select
                  value={searchCriteria.ownershipStructure}
                  onChange={(e) => setSearchCriteria({...searchCriteria, ownershipStructure: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Types</option>
                  {ownershipOptions.map(option => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>
            </div>

            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Service Types</label>
                  <div className="grid grid-cols-2 gap-2">
                    {serviceTypeOptions.map(service => (
                      <label key={service} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={searchCriteria.serviceTypes.includes(service)}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...searchCriteria.serviceTypes, service]
                              : searchCriteria.serviceTypes.filter(s => s !== service);
                            setSearchCriteria({...searchCriteria, serviceTypes: updated});
                          }}
                          className="rounded border-gray-300 text-primary focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{service}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Deal Stage</label>
                  <select
                    value={searchCriteria.dealStage}
                    onChange={(e) => setSearchCriteria({...searchCriteria, dealStage: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">All Stages</option>
                    {dealStageOptions.map(stage => (
                      <option key={stage} value={stage}>{stage}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button
              onClick={handleSearch}
              disabled={loading}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Search className="w-4 h-4 mr-2" />
              {loading ? 'Searching...' : 'Search Deals'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Deal Opportunities ({filteredDeals.length})
                </h2>
              </div>

              <div className="divide-y divide-gray-200">
                {filteredDeals.map((deal) => (
                  <div
                    key={deal.id}
                    onClick={() => handleDealClick(deal)}
                    className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {deal.businessName}
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 mb-2">
                          <MapPin className="w-4 h-4 mr-1" />
                          {deal.location}
                          <span className="mx-2">•</span>
                          <Calendar className="w-4 h-4 mr-1" />
                          Est. {deal.yearEstablished}
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <DollarSign className="w-4 h-4 mr-1" />
                            {formatCurrency(deal.revenue)} Revenue
                          </div>
                          <div className="flex items-center">
                            <TrendingUp className="w-4 h-4 mr-1" />
                            {formatCurrency(deal.ebitda)} EBITDA
                          </div>
                          <div className="flex items-center">
                            <Users className="w-4 h-4 mr-1" />
                            {deal.staffCount} Staff
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getDealStageColor(deal.dealStage)}`}>
                          {deal.dealStage}
                        </div>
                        <div className="text-lg font-bold text-gray-900 mt-2">
                          {formatCurrency(deal.askingPrice)}
                        </div>
                        <div className="text-sm text-gray-500">Ask Price</div>
                      </div>
                    </div>

                    <div className="mb-4">
                      <div className="flex flex-wrap gap-2">
                        {deal.serviceTypes.slice(0, 4).map((service, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            {service}
                          </span>
                        ))}
                        {deal.serviceTypes.length > 4 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                            +{deal.serviceTypes.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-semibold text-gray-900">
                          {deal.keyMetrics?.customerRetention || 'N/A'}%
                        </div>
                        <div className="text-xs text-gray-600">Retention</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-semibold text-gray-900">
                          {formatCurrency(deal.keyMetrics?.averageTicket || 0)}
                        </div>
                        <div className="text-xs text-gray-600">Avg Ticket</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-lg font-semibold text-gray-900">
                          {deal.keyMetrics?.monthlyGrowth || 'N/A'}%
                        </div>
                        <div className="text-xs text-gray-600">Growth</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            generateOutreach(deal.id);
                          }}
                          className="flex items-center px-3 py-1 text-sm bg-green-50 text-green-700 rounded hover:bg-green-100"
                        >
                          <Mail className="w-3 h-3 mr-1" />
                          Outreach
                        </button>
                        <button className="flex items-center px-3 py-1 text-sm bg-blue-50 text-blue-700 rounded hover:bg-blue-100">
                          <Download className="w-3 h-3 mr-1" />
                          Export
                        </button>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            {selectedDeal ? (
              <div className="bg-white rounded-lg shadow-sm border">
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Deal Details</h3>
                  <p className="text-sm text-gray-600">{selectedDeal.businessName}</p>
                </div>

                <div className="p-6 space-y-6">
                  {dealDetails && (
                    <>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Financial Overview</h4>
                        <div className="space-y-3">
                          {dealDetails.financialDetails?.monthlyRevenue?.slice(-3).map((month, index) => (
                            <div key={index} className="flex justify-between">
                              <span className="text-sm text-gray-600">{month.month}</span>
                              <span className="text-sm font-medium">{formatCurrency(month.revenue)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Service Mix</h4>
                        <div className="space-y-2">
                          {Object.entries(dealDetails.financialDetails?.serviceBreakdown || {}).map(([service, data]) => (
                            <div key={service} className="flex justify-between text-sm">
                              <span className="text-gray-600">{service}</span>
                              <span className="font-medium">{(data.margin * 100).toFixed(0)}%</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-3">Key Metrics</h4>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-sm font-medium">{dealDetails.operationalMetrics?.appointmentsPerMonth || 'N/A'}</div>
                            <div className="text-xs text-gray-600">Appts/Month</div>
                          </div>
                          <div className="text-center p-2 bg-gray-50 rounded">
                            <div className="text-sm font-medium">{dealDetails.operationalMetrics?.utilizationRate ? `${(dealDetails.operationalMetrics.utilizationRate * 100).toFixed(0)}%` : 'N/A'}</div>
                            <div className="text-xs text-gray-600">Utilization</div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Risk Factors</h4>
                    <div className="space-y-2">
                      {selectedDeal.riskFactors?.map((risk, index) => (
                        <div key={index} className="flex items-center text-sm text-destructive">
                          <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                          {risk}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Opportunities</h4>
                    <div className="space-y-2">
                      {selectedDeal.opportunities?.map((opp, index) => (
                        <div key={index} className="flex items-center text-sm text-success">
                          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                          {opp}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="text-center text-gray-500">
                  <Eye className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>Select a deal to view details</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MedispaDealSourcing;