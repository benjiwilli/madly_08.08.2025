import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { 
  File,
  Folder,
  FolderOpen,
  Upload,
  Download,
  Eye,
  Search,
  Filter,
  FileText,
  FileSpreadsheet,
  FileImage,
  Calendar,
  User,
  Clock,
  CheckCircle,
  AlertTriangle,
  Lock,
  Unlock,
  Tag,
  MoreHorizontal
} from 'lucide-react';
import { cn } from '../../utils/cn';

const DOCUMENT_CATEGORIES = {
  financial: {
    name: 'Financial Documents',
    icon: FileSpreadsheet,
    color: 'bg-blue-500',
    folders: [
      'Historical Financials',
      'Management Accounts',
      'Tax Returns',
      'Working Capital',
      'Debt Documentation',
      'Cash Flow Models'
    ]
  },
  legal: {
    name: 'Legal Documents',
    icon: FileText,
    color: 'bg-purple-500',
    folders: [
      'Corporate Documents',
      'Material Contracts',
      'Employment',
      'IP Documentation',
      'Litigation',
      'Regulatory'
    ]
  },
  commercial: {
    name: 'Commercial Documents',
    icon: FileText,
    color: 'bg-green-500',
    folders: [
      'Market Analysis',
      'Customer Data',
      'Sales & Marketing',
      'Product Information',
      'Competitive Analysis',
      'Industry Reports'
    ]
  },
  operational: {
    name: 'Operational Documents',
    icon: File,
    color: 'bg-orange-500',
    folders: [
      'Management Presentations',
      'IT Systems',
      'Operations',
      'HR Policies',
      'ESG Documentation',
      'Business Plans'
    ]
  }
};

const DOCUMENT_STATUS = {
  pending: { label: 'Pending Upload', color: 'bg-yellow-500', icon: Clock },
  uploaded: { label: 'Uploaded', color: 'bg-green-500', icon: CheckCircle },
  reviewed: { label: 'Reviewed', color: 'bg-blue-500', icon: Eye },
  flagged: { label: 'Flagged for Review', color: 'bg-red-500', icon: AlertTriangle }
};

const FILE_ICONS = {
  pdf: FileText,
  xlsx: FileSpreadsheet,
  xls: FileSpreadsheet,
  csv: FileSpreadsheet,
  doc: FileText,
  docx: FileText,
  ppt: FileText,
  pptx: FileText,
  jpg: FileImage,
  jpeg: FileImage,
  png: FileImage,
  default: File
};

export default function DocumentTracker({ dealId, onUpdate, readonly = false }) {
  const [documents, setDocuments] = useState([]);
  const [folders, setFolders] = useState({});
  const [expandedFolders, setExpandedFolders] = useState(new Set(['financial']));
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [uploadingFiles, setUploadingFiles] = useState([]);

  useEffect(() => {
    initializeFolders();
    loadDocuments();
  }, [dealId]);

  const initializeFolders = () => {
    const folderStructure = {};
    Object.keys(DOCUMENT_CATEGORIES).forEach(category => {
      folderStructure[category] = {};
      DOCUMENT_CATEGORIES[category].folders.forEach(folder => {
        folderStructure[category][folder] = {
          documents: [],
          requestedDocuments: getDefaultRequestedDocuments(category, folder)
        };
      });
    });
    setFolders(folderStructure);
  };

  const getDefaultRequestedDocuments = (category, folder) => {
    const defaults = {
      'Historical Financials': [
        'Income Statement (Last 3 Years)',
        'Balance Sheet (Last 3 Years)', 
        'Cash Flow Statement (Last 3 Years)',
        'Notes to Financial Statements'
      ],
      'Management Accounts': [
        'Monthly P&L (Last 12 Months)',
        'Monthly Balance Sheet (Last 12 Months)',
        'Budget vs Actual Analysis',
        'KPI Dashboard'
      ],
      'Corporate Documents': [
        'Articles of Incorporation',
        'Bylaws and Operating Agreements',
        'Board Minutes (Last 2 Years)',
        'Capitalization Table'
      ],
      'Material Contracts': [
        'Customer Contracts (>$100k)',
        'Supplier Agreements',
        'Distribution Agreements',
        'Joint Venture Agreements'
      ]
    };
    return defaults[folder] || [];
  };

  const loadDocuments = () => {
    // Simulate loading documents from API
    const sampleDocuments = [
      {
        id: 1,
        name: 'Financial_Statements_2023.pdf',
        category: 'financial',
        folder: 'Historical Financials',
        size: '2.3 MB',
        uploadedBy: 'John Smith',
        uploadedAt: '2024-08-01T10:30:00Z',
        status: 'reviewed',
        version: '1.0',
        confidential: true,
        tags: ['audited', 'annual'],
        description: 'Audited financial statements for fiscal year 2023'
      },
      {
        id: 2,
        name: 'Customer_List_Q2_2024.xlsx',
        category: 'commercial',
        folder: 'Customer Data',
        size: '892 KB',
        uploadedBy: 'Sarah Johnson',
        uploadedAt: '2024-07-28T14:15:00Z',
        status: 'uploaded',
        version: '2.1',
        confidential: true,
        tags: ['customer', 'quarterly'],
        description: 'Complete customer listing with revenue data'
      },
      {
        id: 3,
        name: 'Material_Contracts_Summary.docx',
        category: 'legal',
        folder: 'Material Contracts',
        size: '1.1 MB',
        uploadedBy: 'Legal Team',
        uploadedAt: '2024-08-02T09:45:00Z',
        status: 'flagged',
        version: '1.0',
        confidential: true,
        tags: ['contracts', 'summary'],
        description: 'Summary of all material customer and supplier contracts'
      }
    ];
    setDocuments(sampleDocuments);
  };

  const handleFileUpload = (files, category, folder) => {
    if (readonly) return;

    const newFiles = Array.from(files).map(file => ({
      id: Date.now() + Math.random(),
      name: file.name,
      category,
      folder,
      size: formatFileSize(file.size),
      uploadedBy: 'Current User',
      uploadedAt: new Date().toISOString(),
      status: 'uploaded',
      version: '1.0',
      confidential: false,
      tags: [],
      description: '',
      file
    }));

    setUploadingFiles(prev => [...prev, ...newFiles]);

    // Simulate upload process
    setTimeout(() => {
      setDocuments(prev => [...prev, ...newFiles]);
      setUploadingFiles(prev => prev.filter(f => !newFiles.includes(f)));
      
      onUpdate?.({
        type: 'documents_uploaded',
        documents: newFiles
      });
    }, 2000);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (filename) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    return FILE_ICONS[extension] || FILE_ICONS.default;
  };

  const toggleFolder = (category, folder) => {
    const folderId = `${category}-${folder}`;
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(folderId)) {
        newSet.delete(folderId);
      } else {
        newSet.add(folderId);
      }
      return newSet;
    });
  };

  const updateDocumentStatus = (documentId, status) => {
    if (readonly) return;

    setDocuments(prev => prev.map(doc => 
      doc.id === documentId ? { ...doc, status } : doc
    ));

    onUpdate?.({
      type: 'document_status_updated',
      documentId,
      status
    });
  };

  const addDocumentTag = (documentId, tag) => {
    if (readonly) return;

    setDocuments(prev => prev.map(doc => 
      doc.id === documentId && !doc.tags.includes(tag)
        ? { ...doc, tags: [...doc.tags, tag] }
        : doc
    ));
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getDocumentStats = () => {
    const stats = {
      total: documents.length,
      byStatus: {},
      byCategory: {},
      confidential: documents.filter(doc => doc.confidential).length
    };

    Object.keys(DOCUMENT_STATUS).forEach(status => {
      stats.byStatus[status] = documents.filter(doc => doc.status === status).length;
    });

    Object.keys(DOCUMENT_CATEGORIES).forEach(category => {
      stats.byCategory[category] = documents.filter(doc => doc.category === category).length;
    });

    return stats;
  };

  const stats = getDocumentStats();

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Folder className="w-5 h-5" />
              Document Repository
            </CardTitle>
            <div className="flex items-center gap-4">
              <Badge variant="outline">{stats.total} Documents</Badge>
              <Badge variant="outline" className="text-amber-600">
                <Lock className="w-3 h-3 mr-1" />
                {stats.confidential} Confidential
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(DOCUMENT_STATUS).map(([key, status]) => {
              const StatusIcon = status.icon;
              return (
                <div key={key} className="flex items-center gap-2 p-3 rounded-lg border">
                  <div className={cn("w-3 h-3 rounded-full", status.color)} />
                  <StatusIcon className="w-4 h-4" />
                  <div>
                    <div className="text-lg font-semibold">{stats.byStatus[key] || 0}</div>
                    <div className="text-xs text-muted-foreground">{status.label}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search documents..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              className="px-3 py-2 border border-border rounded-md"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {Object.entries(DOCUMENT_CATEGORIES).map(([key, category]) => (
                <option key={key} value={key}>{category.name}</option>
              ))}
            </select>
            <select
              className="px-3 py-2 border border-border rounded-md"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              {Object.entries(DOCUMENT_STATUS).map(([key, status]) => (
                <option key={key} value={key}>{status.label}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Document Tree Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Folder Tree */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-base">Folder Structure</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(DOCUMENT_CATEGORIES).map(([categoryKey, category]) => {
                const CategoryIcon = category.icon;
                const categoryExpanded = expandedFolders.has(categoryKey);
                
                return (
                  <div key={categoryKey}>
                    <div
                      className={cn(
                        "flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-muted/50",
                        selectedCategory === categoryKey && "bg-primary/10"
                      )}
                      onClick={() => {
                        setSelectedCategory(categoryKey);
                        toggleFolder(categoryKey, '');
                      }}
                    >
                      {categoryExpanded ? (
                        <FolderOpen className="w-4 h-4" />
                      ) : (
                        <Folder className="w-4 h-4" />
                      )}
                      <CategoryIcon className="w-4 h-4" />
                      <span className="text-sm font-medium">{category.name}</span>
                      <Badge variant="outline" className="ml-auto text-xs">
                        {stats.byCategory[categoryKey] || 0}
                      </Badge>
                    </div>
                    
                    {categoryExpanded && (
                      <div className="ml-6 space-y-1">
                        {category.folders.map(folder => {
                          const folderId = `${categoryKey}-${folder}`;
                          const folderExpanded = expandedFolders.has(folderId);
                          const folderDocs = documents.filter(
                            doc => doc.category === categoryKey && doc.folder === folder
                          );
                          
                          return (
                            <div key={folder}>
                              <div
                                className="flex items-center gap-2 p-1 rounded cursor-pointer hover:bg-muted/30"
                                onClick={() => toggleFolder(categoryKey, folder)}
                              >
                                {folderExpanded ? (
                                  <FolderOpen className="w-3 h-3" />
                                ) : (
                                  <Folder className="w-3 h-3" />
                                )}
                                <span className="text-sm">{folder}</span>
                                <Badge variant="outline" className="ml-auto text-xs">
                                  {folderDocs.length}
                                </Badge>
                              </div>
                              
                              {/* Upload Zone */}
                              {folderExpanded && !readonly && (
                                <div className="ml-4 mt-2 mb-2">
                                  <label className="flex items-center gap-2 p-2 border-2 border-dashed border-border rounded-md cursor-pointer hover:border-primary">
                                    <Upload className="w-3 h-3" />
                                    <span className="text-xs">Upload files</span>
                                    <input
                                      type="file"
                                      multiple
                                      className="hidden"
                                      onChange={(e) => handleFileUpload(e.target.files, categoryKey, folder)}
                                    />
                                  </label>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Document List */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base flex items-center justify-between">
              Documents ({filteredDocuments.length})
              {!readonly && (
                <Button size="sm" className="flex items-center gap-1">
                  <Upload className="w-4 h-4" />
                  Bulk Upload
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {/* Uploading Files */}
              {uploadingFiles.map(file => (
                <div key={file.id} className="flex items-center gap-3 p-3 border border-dashed rounded-lg">
                  <Clock className="w-5 h-5 text-yellow-500 animate-spin" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{file.name}</div>
                    <div className="text-xs text-muted-foreground">Uploading...</div>
                  </div>
                </div>
              ))}

              {/* Document List */}
              {filteredDocuments.map(doc => {
                const FileIcon = getFileIcon(doc.name);
                const status = DOCUMENT_STATUS[doc.status];
                const StatusIcon = status.icon;
                
                return (
                  <div key={doc.id} className="flex items-center gap-3 p-3 border rounded-lg hover:shadow-sm">
                    <FileIcon className="w-5 h-5 text-blue-500" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{doc.name}</span>
                        {doc.confidential && (
                          <Lock className="w-3 h-3 text-amber-500" />
                        )}
                        <Badge variant="outline" className={cn("text-white text-xs", status.color)}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {status.label}
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground flex items-center gap-4">
                        <span>{doc.size}</span>
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {doc.uploadedBy}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(doc.uploadedAt).toLocaleDateString()}
                        </span>
                        <span>v{doc.version}</span>
                      </div>
                      {doc.description && (
                        <div className="text-xs text-muted-foreground mt-1">{doc.description}</div>
                      )}
                      {doc.tags.length > 0 && (
                        <div className="flex gap-1 mt-2">
                          {doc.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              <Tag className="w-2 h-2 mr-1" />
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" className="p-1">
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="p-1">
                        <Download className="w-4 h-4" />
                      </Button>
                      {!readonly && (
                        <>
                          <select
                            className="text-xs border border-border rounded px-2 py-1"
                            value={doc.status}
                            onChange={(e) => updateDocumentStatus(doc.id, e.target.value)}
                          >
                            {Object.entries(DOCUMENT_STATUS).map(([key, status]) => (
                              <option key={key} value={key}>{status.label}</option>
                            ))}
                          </select>
                          <Button size="sm" variant="ghost" className="p-1">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredDocuments.length === 0 && (
                <div className="text-center text-muted-foreground py-8">
                  {documents.length === 0 ? 'No documents uploaded yet' : 'No documents match your search'}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}