
import { Submission, Enquiry } from '../types';

// Helper function to safely access nested properties from a string path
const getNestedValue = (obj: any, path: string): any => {
    return path.split('.').reduce((o, i) => (o ? o[i] : undefined), obj);
};

// Helper function to escape values for CSV format
const escapeCsvCell = (cell: any): string => {
  const stringCell = String(cell === null || cell === undefined ? '' : cell);
  // If the cell contains a comma, newline, or double quote, wrap it in double quotes
  if (stringCell.includes(',') || stringCell.includes('"') || stringCell.includes('\n')) {
    // Also, double up any existing double quotes
    return `"${stringCell.replace(/"/g, '""')}"`;
  }
  return stringCell;
};

// Generic function to convert an array of objects to a CSV string
const convertToCSV = (data: any[], headers: { key: string; label: string }[]): string => {
  const headerRow = headers.map(h => h.label).join(',');
  const bodyRows = data.map(row => {
    return headers.map(header => {
      const value = getNestedValue(row, header.key);
      return escapeCsvCell(value);
    }).join(',');
  });
  return [headerRow, ...bodyRows].join('\n');
};

// Triggers a file download in the browser
const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
};

// Define the headers and their corresponding data keys for submissions
const SUBMISSION_HEADERS: { key: string; label: string }[] = [
    { key: 'id', label: 'Submission ID' },
    { key: 'status', label: 'Status' },
    { key: 'sellerDetails.name', label: 'Seller Name' },
    { key: 'sellerDetails.mobile', label: 'Seller Mobile' },
    { key: 'sellerDetails.email', label: 'Seller Email' },
    { key: 'itemDetails.location', label: 'Location' },
    { key: 'itemDetails.metalType', label: 'Metal' },
    { key: 'itemDetails.purity', label: 'Purity (K)' },
    { key: 'itemDetails.weight', label: 'Weight (g)' },
    { key: 'itemDetails.stones', label: 'Stones' },
    { key: 'aiResult.material', label: 'AI Material' },
    { key: 'aiResult.confidence', label: 'AI Confidence (%)' },
    { key: 'estimation.min', label: 'Estimate Min (INR)' },
    { key: 'estimation.max', label: 'Estimate Max (INR)' },
    { key: 'estimation.timestamp', label: 'Estimate Timestamp' },
    { key: 'publishedPrice', label: 'Published Price (INR)' },
    { key: 'soldTo.name', label: 'Sold To Name' },
    { key: 'soldTo.mobile', label: 'Sold To Mobile' },
    { key: 'finalSalePrice', label: 'Final Sale Price (INR)' },
    { key: 'internalNotes', label: 'Internal Notes' },
];

// Define the headers for enquiries
const ENQUIRY_HEADERS: { key: string; label: string }[] = [
    { key: 'id', label: 'Enquiry ID' },
    { key: 'status', label: 'Status' },
    { key: 'buyerDetails.name', label: 'Buyer Name' },
    { key: 'buyerDetails.mobile', label: 'Buyer Mobile' },
    { key: 'buyerDetails.email', label: 'Buyer Email' },
    { key: 'timestamp', label: 'Enquiry Timestamp' },
    { key: 'item.id', label: 'Item ID' },
    { key: 'item.itemDetails.metalType', label: 'Item Metal' },
    { key: 'item.publishedPrice', label: 'Item Published Price (INR)' },
    { key: 'notes', label: 'Notes' },
];


export const exportData = (
    format: 'csv' | 'pdf' | 'excel' | 'sheets', 
    type: 'submissions' | 'enquiries', 
    data: any[]
) => {
    const filename = `${type}_export_${new Date().toISOString().split('T')[0]}`;

    switch (format) {
        case 'csv':
            const headers = type === 'submissions' ? SUBMISSION_HEADERS : ENQUIRY_HEADERS;
            const csvString = convertToCSV(data, headers);
            downloadFile(csvString, `${filename}.csv`, 'text/csv;charset=utf-8;');
            break;
        
        case 'pdf':
            alert("To save as PDF, please use your browser's print function (Ctrl+P or Cmd+P) and select 'Save as PDF'. A dedicated print-friendly view for a clean export is not yet implemented.");
            break;
            
        case 'excel':
            alert("This is a simulated 'Export to Excel' action. For full compatibility, please use the 'Export as CSV' option, as CSV files can be opened directly in Excel.");
            break;

        case 'sheets':
            alert("Simulating sync to Google Sheets... This would require Google API authentication in a real application.");
            setTimeout(() => alert("Data synced successfully! (Mocked)"), 1500);
            break;
    }
}
