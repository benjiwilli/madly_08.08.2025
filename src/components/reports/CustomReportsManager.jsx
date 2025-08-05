import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import Button from '../ui/Button';
import { Badge } from '../ui/Badge';
import Icon from '../AppIcon';
import Modal from '../ui/Modal';
import CustomReportBuilder from './CustomReportBuilder';
import { supabase } from '../../utils/supabase';
import { useAuth } from '../../contexts/AuthContext';
import {
  Plus,
  FileText,
  BarChart3,
  PieChart,
  TrendingUp,
  Edit,
  Trash2,
  Download,
  Share,
  Clock,
  User,
  Globe,
  Lock,
  Play,
  Calendar,
  Filter,
  Search
} from 'lucide-react';

const CustomReportsManager = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showBuilder, setShowBuilder] = useState(false);
  const [editingReport, setEditingReport] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('updated_at');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [reportToDelete, setReportToDelete] = useState(null);

  useEffect(() => {
    loadReports();
  }, []);

  useEffect(() => {
    filterAndSortReports();
  }, [reports, searchTerm, filterType, sortBy]);

  const loadReports = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('custom_reports')
        .select(`
          *,
          created_by_profile:user_profiles!custom_reports_created_by_fkey(full_name, email)
        `)
        .or(`created_by.eq.${user.id},is_public.eq.true`)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterAndSortReports = () => {
    let filtered = [...reports];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(report =>
        report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        report.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Apply type filter
    if (filterType !== 'all') {
      filtered = filtered.filter(report => {
        switch (filterType) {
          case 'my_reports':
            return report.created_by === user.id;
          case 'public':
            return report.is_public;
          case 'private':
            return !report.is_public && report.created_by === user.id;
          default:
            return report.report_type === filterType;
        }
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created_at':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'updated_at':
        default:
          return new Date(b.updated_at) - new Date(a.updated_at);
      }
    });

    setFilteredReports(filtered);
  };

  const handleCreateReport = () => {
    setEditingReport(null);
    setShowBuilder(true);
  };

  const handleEditReport = (report) => {
    setEditingReport(report);
    setShowBuilder(true);
  };

  const handleSaveReport = async (reportData) => {
    await loadReports();
    setShowBuilder(false);
    setEditingReport(null);
  };

  const handleDeleteReport = async (reportId) => {
    const report = reports.find(r => r.id === reportId);
    setReportToDelete(report);
    setShowDeleteModal(true);
  };

  const confirmDeleteReport = async () => {
    if (!reportToDelete) return;

    try {
      const { error } = await supabase
        .from('custom_reports')
        .delete()
        .eq('id', reportToDelete.id);

      if (error) throw error;
      await loadReports();
      setShowDeleteModal(false);
      setReportToDelete(null);
    } catch (error) {
      console.error('Error deleting report:', error);
      alert('Error deleting report');
    }
  };

  const handleRunReport = async (report) => {
    // In production, this would generate and display the report
    alert(`Running report: ${report.name}`);
  };

  const handleExportReport = async (report, format = 'pdf') => {
    // In production, this would export the report in the specified format
    alert(`Exporting ${report.name} as ${format.toUpperCase()}`);
  };

  const handleShareReport = async (report) => {
    try {
      const { error } = await supabase
        .from('custom_reports')
        .update({ is_public: !report.is_public })
        .eq('id', report.id);

      if (error) throw error;
      await loadReports();
    } catch (error) {
      console.error('Error updating report visibility:', error);
    }
  };

  const getReportIcon = (reportType) => {
    switch (reportType) {
      case 'deal_analysis':
        return BarChart3;
      case 'portfolio_summary':
        return PieChart;
      case 'financial_model':
        return TrendingUp;
      case 'team_performance':
        return User;
      default:
        return FileText;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (showBuilder) {
    return (
      <CustomReportBuilder
        existingReport={editingReport}
        onSave={handleSaveReport}
        onCancel={() => {
          setShowBuilder(false);
          setEditingReport(null);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Custom Reports</h1>
          <p className="text-gray-600 mt-1">Create and manage custom reports for your deal data</p>
        </div>
        <Button onClick={handleCreateReport}>
          <Plus className="w-4 h-4 mr-2" />
          Create Report
        </Button>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-border bg-background text-foreground rounded-md text-sm placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-primary"
                  placeholder="Search reports..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Filter</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-md text-sm placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:border-primary"
              >
                <option value="all">All Reports</option>
                <option value="my_reports">My Reports</option>
                <option value="public">Public Reports</option>
                <option value="private">Private Reports</option>
                <option value="deal_analysis">Deal Analysis</option>
                <option value="portfolio_summary">Portfolio Summary</option>
                <option value="financial_model">Financial Model</option>
                <option value="team_performance">Team Performance</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="updated_at">Last Updated</option>
                <option value="created_at">Date Created</option>
                <option value="name">Name</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button variant="outline" onClick={loadReports} className="w-full">
                <Filter className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Icon name="Loader2" className="w-6 h-6 animate-spin mr-2" />
          <span>Loading reports...</span>
        </div>
      ) : filteredReports.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No reports found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || filterType !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Create your first custom report to get started'
              }
            </p>
            {!searchTerm && filterType === 'all' && (
              <Button onClick={handleCreateReport}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Report
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => {
            const IconComponent = getReportIcon(report.report_type);
            const isOwner = report.created_by === user.id;

            return (
              <Card key={report.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <IconComponent className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-medium text-foreground truncate">{report.name}</h3>
                        <p className="text-sm text-muted-foreground capitalize">
                          {report.report_type.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {report.is_public ? (
                        <Globe className="w-4 h-4 text-green-500" />
                      ) : (
                        <Lock className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {report.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {report.description}
                    </p>
                  )}

                  {report.tags && report.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {report.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {report.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{report.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-1">
                      <User className="w-3 h-3" />
                      <span>{isOwner ? 'You' : report.created_by_profile?.full_name || 'Unknown'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{formatDate(report.updated_at)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRunReport(report)}
                    >
                      <Play className="w-4 h-4 mr-1" />
                      Run
                    </Button>

                    <div className="flex space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleExportReport(report)}
                        className="p-2"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      
                      {isOwner && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleShareReport(report)}
                            className="p-2"
                          >
                            <Share className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditReport(report)}
                            className="p-2"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteReport(report.id)}
                            className="p-2 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setReportToDelete(null);
        }}
        title="Delete Report"
      >
        <div className="space-y-4">
          <p>
            Are you sure you want to delete "{reportToDelete?.name}"? This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteModal(false);
                setReportToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDeleteReport}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CustomReportsManager;
