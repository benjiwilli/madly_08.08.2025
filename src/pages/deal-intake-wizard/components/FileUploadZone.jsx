import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet, X, CheckCircle, AlertCircle } from 'lucide-react';
import Button from '../../../components/ui/Button';
import { supabase } from '../../../utils/supabase';

const FileUploadZone = ({ onFilesChange, files = [] }) => {
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploadErrors, setUploadErrors] = useState({});

  // File validation rules
  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
  const ALLOWED_TYPES = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'text/csv',
    'application/pdf'
  ];

  const validateFile = (file) => {
    const errors = [];
    
    // Check file size
    if (file.size > MAX_FILE_SIZE) {
      errors.push(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
    }
    
    // Check file type
    if (!ALLOWED_TYPES.includes(file.type)) {
      errors.push('File type not supported. Please upload Excel, CSV, or PDF files.');
    }
    
    // Check for malicious file extensions
    const fileName = file.name.toLowerCase();
    const dangerousExtensions = ['.exe', '.bat', '.cmd', '.com', '.pif', '.scr', '.vbs', '.js'];
    if (dangerousExtensions.some(ext => fileName.endsWith(ext))) {
      errors.push('Potentially dangerous file type detected');
    }
    
    return errors;
  };

  const uploadFileToStorage = async (file) => {
    try {
      // Generate unique filename
      const timestamp = Date.now();
      const fileExtension = file.name.split('.').pop();
      const fileName = `${timestamp}_${Math.random().toString(36).substring(2)}.${fileExtension}`;
      const filePath = `deal-documents/${fileName}`;
      
      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('deal-documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (error) {
        throw new Error(`Upload failed: ${error.message}`);
      }
      
      // Get public URL
      const { data: urlData } = supabase.storage
        .from('deal-documents')
        .getPublicUrl(filePath);
      
      return {
        success: true,
        filePath,
        publicUrl: urlData.publicUrl,
        fileName: file.name
      };
    } catch (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }
  };

  const onDrop = async (acceptedFiles) => {
    const newFiles = [];
    
    for (const file of acceptedFiles) {
      const fileId = Date.now() + Math.random();
      
      // Validate file
      const validationErrors = validateFile(file);
      if (validationErrors.length > 0) {
        setUploadErrors(prev => ({ ...prev, [fileId]: validationErrors }));
        continue;
      }
      
      const fileObj = {
        id: fileId,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'uploading',
        uploadedAt: new Date().toISOString()
      };
      
      newFiles.push(fileObj);
      setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));
      
      try {
        // Simulate upload progress
        const progressInterval = setInterval(() => {
          setUploadProgress(prev => {
            const currentProgress = prev[fileId] || 0;
            if (currentProgress >= 90) {
              clearInterval(progressInterval);
              return prev;
            }
            return { ...prev, [fileId]: currentProgress + 10 };
          });
        }, 200);
        
        // Upload to storage
        const uploadResult = await uploadFileToStorage(file);
        
        // Update file object with upload results
        fileObj.status = 'completed';
        fileObj.storagePath = uploadResult.filePath;
        fileObj.publicUrl = uploadResult.publicUrl;
        fileObj.uploadedAt = new Date().toISOString();
        
        setUploadProgress(prev => ({ ...prev, [fileId]: 100 }));
        clearInterval(progressInterval);
        
      } catch (error) {
        fileObj.status = 'error';
        fileObj.error = error.message;
        setUploadErrors(prev => ({ ...prev, [fileId]: [error.message] }));
        setUploadProgress(prev => ({ ...prev, [fileId]: 0 }));
      }
    }
    
    onFilesChange([...files, ...newFiles]);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv'],
      'application/pdf': ['.pdf']
    },
    multiple: true,
    maxSize: MAX_FILE_SIZE
  });

  const removeFile = async (fileId) => {
    const fileToRemove = files.find(f => f.id === fileId);
    
    // Remove from Supabase storage if uploaded
    if (fileToRemove?.storagePath) {
      try {
        await supabase.storage
          .from('deal-documents')
          .remove([fileToRemove.storagePath]);
      } catch (error) {
        console.error('Failed to remove file from storage:', error);
      }
    }
    
    onFilesChange(files.filter(f => f.id !== fileId));
    setUploadProgress(prev => {
      const newProgress = { ...prev };
      delete newProgress[fileId];
      return newProgress;
    });
    setUploadErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fileId];
      return newErrors;
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName) => {
    const extension = fileName.split('.').pop().toLowerCase();
    switch (extension) {
      case 'pdf':
        return '📄';
      case 'csv':
        return '📊';
      case 'xlsx':
      case 'xls':
        return '📈';
      default:
        return '📁';
    }
  };

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive 
            ? 'border-primary bg-primary/5' 
            : 'border-border hover:border-primary/50'
        }`}
      >
        <input {...getInputProps()} aria-label="Upload financial documents" />
        <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        {isDragActive ? (
          <p className="text-primary font-medium">Drop the files here...</p>
        ) : (
          <div>
            <p className="text-foreground font-medium mb-2">
              Drag and drop your files here, or click to select
            </p>
            <p className="text-sm text-muted-foreground">
              Supported formats: Excel (.xlsx, .xls), CSV (.csv), PDF (.pdf)
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Maximum file size: {MAX_FILE_SIZE / (1024 * 1024)}MB
            </p>
          </div>
        )}
      </div>

      {files.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-medium text-foreground">Uploaded Files ({files.length})</h3>
          {files.map((fileObj) => (
            <div key={fileObj.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  {fileObj.status === 'completed' ? (
                    <CheckCircle className="w-5 h-5 text-success" />
                  ) : fileObj.status === 'error' ? (
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  ) : (
                    <span className="text-lg">{getFileIcon(fileObj.name)}</span>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{fileObj.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatFileSize(fileObj.size)}
                    {fileObj.status === 'completed' && (
                      <span className="ml-2 text-success">✓ Uploaded</span>
                    )}
                    {fileObj.status === 'error' && (
                      <span className="ml-2 text-destructive">✗ Failed</span>
                    )}
                  </p>
                  
                  {/* Upload Progress */}
                  {fileObj.status === 'uploading' && (
                    <div className="w-32 bg-muted rounded-full h-1.5 mt-1">
                      <div 
                        className="bg-primary rounded-full h-1.5 transition-all duration-200"
                        style={{ width: `${uploadProgress[fileObj.id] || 0}%` }}
                      />
                    </div>
                  )}
                  
                  {/* Error Messages */}
                  {uploadErrors[fileObj.id] && (
                    <div className="mt-1">
                      {uploadErrors[fileObj.id].map((error, index) => (
                        <p key={index} className="text-xs text-destructive">{error}</p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeFile(fileObj.id)}
                aria-label={`Remove ${fileObj.name}`}
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUploadZone;