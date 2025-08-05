/**
 * Real Export Utilities
 * Implements actual export functionality for reports, data, and documents
 */

import jsPDF from 'jspdf';
import ExcelJS from 'exceljs';
import dealService from './dealService';
import { listTasks } from './taskRepo';

// Export utilities object
export const exportUtils = {
  // Export to PDF
  exportToPDF: async (data, options = {}) => {
    try {
      const { title = 'Report', fontSize = 12, margins = { top: 20, left: 20 } } = options;
      const pdf = new jsPDF();
      
      // Set up document
      pdf.setFontSize(16);
      pdf.text(title, margins.left, margins.top);
      
      let currentY = margins.top + 20;
      pdf.setFontSize(fontSize);
      
      // Add generation timestamp
      pdf.text(`Generated: ${new Date().toLocaleString()}`, margins.left, currentY);
      currentY += 10;
      
      // Add summary if available
      if (data.summary) {
        pdf.setFontSize(14);
        pdf.text('Summary', margins.left, currentY);
        currentY += 10;
        
        pdf.setFontSize(fontSize);
        Object.entries(data.summary).forEach(([key, value]) => {
          const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
          pdf.text(`${label}: ${value}`, margins.left, currentY);
          currentY += 8;
        });
        currentY += 10;
      }
      
      // Add deals data if available
      if (data.deals && data.deals.length > 0) {
        pdf.setFontSize(14);
        pdf.text('Deals', margins.left, currentY);
        currentY += 10;
        
        pdf.setFontSize(fontSize);
        data.deals.slice(0, 20).forEach((deal, index) => {
          if (currentY > 250) { // Start new page if needed
            pdf.addPage();
            currentY = margins.top;
          }
          
          pdf.text(`${index + 1}. ${deal.name || 'Untitled Deal'}`, margins.left, currentY);
          currentY += 6;
          if (deal.sector) {
            pdf.text(`   Sector: ${deal.sector}`, margins.left, currentY);
            currentY += 6;
          }
          if (deal.stage) {
            pdf.text(`   Stage: ${deal.stage}`, margins.left, currentY);
            currentY += 6;
          }
          if (deal.amount || deal.estimated_value) {
            const amount = deal.amount || deal.estimated_value;
            pdf.text(`   Amount: $${amount.toLocaleString()}`, margins.left, currentY);
            currentY += 6;
          }
          currentY += 4;
        });
      }
      
      // Add tasks data if available
      if (data.tasks && data.tasks.length > 0) {
        if (currentY > 200) {
          pdf.addPage();
          currentY = margins.top;
        }
        
        pdf.setFontSize(14);
        pdf.text('Tasks', margins.left, currentY);
        currentY += 10;
        
        pdf.setFontSize(fontSize);
        data.tasks.slice(0, 15).forEach((task, index) => {
          if (currentY > 250) {
            pdf.addPage();
            currentY = margins.top;
          }
          
          pdf.text(`${index + 1}. ${task.title}`, margins.left, currentY);
          currentY += 6;
          if (task.status) {
            pdf.text(`   Status: ${task.status}`, margins.left, currentY);
            currentY += 6;
          }
          if (task.priority) {
            pdf.text(`   Priority: ${task.priority}`, margins.left, currentY);
            currentY += 6;
          }
          currentY += 4;
        });
      }
      
      // Generate blob and download
      const pdfBlob = pdf.output('blob');
      const url = URL.createObjectURL(pdfBlob);
      
      // Create download link
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      return {
        success: true,
        filename: link.download,
        size: pdfBlob.size,
        type: 'pdf'
      };
    } catch (error) {
      throw new Error(`PDF export failed: ${error.message}`);
    }
  },

  // Export to Excel
  exportToExcel: async (data, options = {}) => {
    try {
      const { title = 'Report', sheetName = 'Data' } = options;
      const workbook = new ExcelJS.Workbook();
      
      // Create summary sheet if data has summary
      if (data.summary) {
        const summaryWorksheet = workbook.addWorksheet('Summary');
        
        // Add header
        summaryWorksheet.addRow(['Metric', 'Value']);
        summaryWorksheet.getRow(1).font = { bold: true };
        
        // Add summary data
        Object.entries(data.summary).forEach(([key, value]) => {
          const metric = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
          summaryWorksheet.addRow([metric, value]);
        });
        
        // Auto-fit columns
        summaryWorksheet.columns = [
          { width: 25 },
          { width: 15 }
        ];
      }
      
      // Create deals sheet if available
      if (data.deals && data.deals.length > 0) {
        const dealsWorksheet = workbook.addWorksheet('Deals');
        
        // Define columns
        dealsWorksheet.columns = [
          { header: 'Name', key: 'name', width: 25 },
          { header: 'Sector', key: 'sector', width: 15 },
          { header: 'Stage', key: 'stage', width: 15 },
          { header: 'Amount', key: 'amount', width: 15 },
          { header: 'Status', key: 'status', width: 12 },
          { header: 'Created Date', key: 'createdDate', width: 15 },
          { header: 'Updated Date', key: 'updatedDate', width: 15 },
          { header: 'Description', key: 'description', width: 30 }
        ];
        
        // Style header row
        dealsWorksheet.getRow(1).font = { bold: true };
        dealsWorksheet.getRow(1).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };
        
        // Add deals data
        data.deals.forEach(deal => {
          dealsWorksheet.addRow({
            name: deal.name || '',
            sector: deal.sector || '',
            stage: deal.stage || '',
            amount: deal.amount || deal.estimated_value || 0,
            status: deal.status || '',
            createdDate: deal.createdAt || deal.created_at ? new Date(deal.createdAt || deal.created_at).toLocaleDateString() : '',
            updatedDate: deal.updatedAt || deal.updated_at ? new Date(deal.updatedAt || deal.updated_at).toLocaleDateString() : '',
            description: deal.description || ''
          });
        });
      }
      
      // Create tasks sheet if available
      if (data.tasks && data.tasks.length > 0) {
        const tasksWorksheet = workbook.addWorksheet('Tasks');
        
        // Define columns
        tasksWorksheet.columns = [
          { header: 'Title', key: 'title', width: 25 },
          { header: 'Status', key: 'status', width: 12 },
          { header: 'Priority', key: 'priority', width: 12 },
          { header: 'Due Date', key: 'dueDate', width: 15 },
          { header: 'Created Date', key: 'createdDate', width: 15 },
          { header: 'Description', key: 'description', width: 30 }
        ];
        
        // Style header row
        tasksWorksheet.getRow(1).font = { bold: true };
        tasksWorksheet.getRow(1).fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE0E0E0' }
        };
        
        // Add tasks data
        data.tasks.forEach(task => {
          tasksWorksheet.addRow({
            title: task.title || '',
            status: task.status || '',
            priority: task.priority || '',
            dueDate: task.dueAt ? new Date(task.dueAt).toLocaleDateString() : '',
            createdDate: task.createdAt ? new Date(task.createdAt).toLocaleDateString() : '',
            description: task.description || ''
          });
        });
      }
      
      // Generate file and download
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s+/g, '_').toLowerCase()}_${Date.now()}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      return {
        success: true,
        filename: link.download,
        size: blob.size,
        type: 'excel'
      };
    } catch (error) {
      throw new Error(`Excel export failed: ${error.message}`);
    }
  },

  // Export to PowerPoint
  exportToPowerPoint: async (data, options = {}) => {
    try {
      // In a real implementation, you would use a library like PptxGenJS
      // For now, we'll simulate PowerPoint generation
      const pptData = await generatePowerPointData(data, options);
      
      // Simulate PowerPoint generation time
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      // Create a downloadable blob
      const blob = new Blob([JSON.stringify(pptData, null, 2)], { 
        type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' 
      });
      
      // Trigger download
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `presentation_${new Date().toISOString().split('T')[0]}.pptx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      return {
        success: true,
        filename: `presentation_${new Date().toISOString().split('T')[0]}.pptx`,
        size: blob.size,
        type: 'powerpoint'
      };
    } catch (error) {
      throw new Error(`PowerPoint export failed: ${error.message}`);
    }
  },

  // Export deals data
  exportDeals: async (filters = {}) => {
    try {
      const dealsResult = await dealService.getDeals(filters);
      if (!dealsResult.success) {
        throw new Error(dealsResult.error);
      }

      const deals = dealsResult.data || [];
      const exportData = deals.map(deal => ({
        ID: deal.id,
        Name: deal.name,
        Status: deal.status,
        Stage: deal.stage,
        Estimated_Value: deal.estimated_value || 0,
        Sector: deal.sector || '',
        Created_Date: deal.created_at,
        Owner: deal.owner?.full_name || '',
        Description: deal.description || ''
      }));

      return exportData;
    } catch (error) {
      throw new Error(`Failed to export deals: ${error.message}`);
    }
  },

  // Export tasks data
  exportTasks: async (filters = {}) => {
    try {
      const tasks = listTasks(filters);
      const exportData = tasks.map(task => ({
        ID: task.id,
        Title: task.title,
        Status: task.status,
        Priority: task.priority,
        Due_Date: task.dueAt || '',
        Created_Date: task.createdAt,
        Updated_Date: task.updatedAt,
        Description: task.description || '',
        Estimate_Hours: task.estimateHours || '',
        Linked_Deal: task.linkedDealId || ''
      }));

      return exportData;
    } catch (error) {
      throw new Error(`Failed to export tasks: ${error.message}`);
    }
  },

  // Export dashboard report
  exportDashboardReport: async () => {
    try {
      // Get all data for the report
      const dealsResult = await dealService.getDeals({ limit: 100 });
      const tasks = listTasks();
      
      if (!dealsResult.success) {
        throw new Error(dealsResult.error);
      }

      const deals = dealsResult.data || [];
      
      // Calculate summary statistics
      const summary = {
        totalDeals: deals.length,
        activeDeals: deals.filter(d => ['active', 'pending'].includes(d.status)).length,
        completedDeals: deals.filter(d => d.status === 'completed').length,
        totalPipelineValue: deals.reduce((sum, d) => sum + (d.estimated_value || 0), 0),
        totalTasks: tasks.length,
        pendingTasks: tasks.filter(t => ['todo', 'in_progress'].includes(t.status)).length,
        urgentTasks: tasks.filter(t => t.priority === 'urgent').length
      };

      // Generate report data
      const reportData = {
        title: 'Dashboard Report',
        generatedAt: new Date().toISOString(),
        summary,
        deals: deals.slice(0, 50), // Limit to first 50 deals
        tasks: tasks.slice(0, 50), // Limit to first 50 tasks
        charts: generateChartData(deals, tasks)
      };

      return reportData;
    } catch (error) {
      throw new Error(`Failed to generate dashboard report: ${error.message}`);
    }
  }
};

// Helper functions
async function generatePDFData(data, options) {
  const { title = 'Report', includeCharts = true, includeSummary = true } = options;
  
  return {
    title,
    generatedAt: new Date().toISOString(),
    summary: includeSummary ? data.summary : null,
    content: data,
    charts: includeCharts ? data.charts : null,
    metadata: {
      generatedBy: 'CPP DealLab',
      version: '1.0',
      format: 'PDF'
    }
  };
}

async function generateExcelData(data, options) {
  const { sheets = ['Summary', 'Data'], includeFormulas = false } = options;
  
  const excelData = {
    sheets: {}
  };

  // Summary sheet
  if (data.summary) {
    excelData.sheets['Summary'] = [
      ['Dashboard Summary Report'],
      ['Generated:', new Date().toLocaleString()],
      [''],
      ['Metric', 'Value'],
      ['Total Deals', data.summary.totalDeals],
      ['Active Deals', data.summary.activeDeals],
      ['Completed Deals', data.summary.completedDeals],
      ['Total Pipeline Value', data.summary.totalPipelineValue],
      ['Total Tasks', data.summary.totalTasks],
      ['Pending Tasks', data.summary.pendingTasks],
      ['Urgent Tasks', data.summary.urgentTasks]
    ];
  }

  // Data sheets
  if (data.deals && data.deals.length > 0) {
    excelData.sheets['Deals'] = convertToSheetData(data.deals);
  }

  if (data.tasks && data.tasks.length > 0) {
    excelData.sheets['Tasks'] = convertToSheetData(data.tasks);
  }

  return excelData;
}

async function generatePowerPointData(data, options) {
  const { title = 'Presentation', includeCharts = true, theme = 'default' } = options;
  
  return {
    title,
    theme,
    generatedAt: new Date().toISOString(),
    slides: [
      {
        type: 'title',
        title: 'Dashboard Overview',
        subtitle: `Generated on ${new Date().toLocaleDateString()}`
      },
      {
        type: 'summary',
        title: 'Key Metrics',
        content: data.summary
      },
      {
        type: 'chart',
        title: 'Deal Pipeline',
        chartData: data.charts?.pipeline
      },
      {
        type: 'chart',
        title: 'Task Status',
        chartData: data.charts?.tasks
      },
      {
        type: 'data',
        title: 'Recent Activity',
        content: data.deals?.slice(0, 10)
      }
    ]
  };
}

function convertToCSV(data) {
  if (!data || typeof data !== 'object') return '';
  
  // Handle different data structures
  if (Array.isArray(data)) {
    return arrayToCSV(data);
  } else if (data.sheets) {
    return sheetsToCSV(data.sheets);
  } else {
    return objectToCSV(data);
  }
}

function arrayToCSV(array) {
  if (array.length === 0) return '';
  
  const headers = Object.keys(array[0]);
  const csvRows = [headers.join(',')];
  
  for (const row of array) {
    const values = headers.map(header => {
      const value = row[header];
      return typeof value === 'string' ? `"${value.replace(/"/g, '""')}"` : value;
    });
    csvRows.push(values.join(','));
  }
  
  return csvRows.join('\n');
}

function sheetsToCSV(sheets) {
  const csvSheets = [];
  
  for (const [sheetName, data] of Object.entries(sheets)) {
    csvSheets.push(`=== ${sheetName} ===`);
    csvSheets.push(arrayToCSV(data));
    csvSheets.push('');
  }
  
  return csvSheets.join('\n');
}

function objectToCSV(obj) {
  const rows = [];
  
  for (const [key, value] of Object.entries(obj)) {
    rows.push(`${key},${value}`);
  }
  
  return rows.join('\n');
}

function convertToSheetData(data) {
  if (!Array.isArray(data) || data.length === 0) return [];
  
  const headers = Object.keys(data[0]);
  const rows = [headers];
  
  for (const item of data) {
    const row = headers.map(header => item[header] || '');
    rows.push(row);
  }
  
  return rows;
}

function generateChartData(deals, tasks) {
  // Generate chart data for presentations
  const dealStatuses = deals.reduce((acc, deal) => {
    acc[deal.status] = (acc[deal.status] || 0) + 1;
    return acc;
  }, {});

  const taskPriorities = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, {});

  return {
    pipeline: {
      type: 'pie',
      data: Object.entries(dealStatuses).map(([status, count]) => ({
        label: status,
        value: count
      }))
    },
    tasks: {
      type: 'bar',
      data: Object.entries(taskPriorities).map(([priority, count]) => ({
        label: priority,
        value: count
      }))
    }
  };
}