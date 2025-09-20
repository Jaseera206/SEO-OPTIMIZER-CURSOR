import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Code, Database, Check, AlertCircle } from 'lucide-react';
import { SEOAnalysis } from '../../types';
import { exportService } from '../../services/exportService';

interface ExportPanelProps {
  analysis: SEOAnalysis;
}

export function ExportPanel({ analysis }: ExportPanelProps) {
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [pdfServiceAvailable, setPdfServiceAvailable] = useState<boolean>(false);
  const [isCheckingPdfService, setIsCheckingPdfService] = useState<boolean>(true);

  useEffect(() => {
    checkPdfServiceAvailability();
  }, []);

  const checkPdfServiceAvailability = async () => {
    setIsCheckingPdfService(true);
    try {
      const available = await exportService.checkPDFServiceHealth();
      setPdfServiceAvailable(available);
    } catch (error) {
      setPdfServiceAvailable(false);
    } finally {
      setIsCheckingPdfService(false);
    }
  };

  const handleExport = async (format: 'json' | 'txt' | 'pdf') => {
    setExportStatus(`Exporting as ${format.toUpperCase()}...`);
    
    try {
      if (format === 'json') {
        exportService.exportAsJSON(analysis);
      } else if (format === 'txt') {
        exportService.exportAsTXT(analysis);
      } else if (format === 'pdf') {
        await exportService.exportAsPDF(analysis);
      }
      
      setExportStatus(`Successfully exported as ${format.toUpperCase()}`);
      setTimeout(() => setExportStatus(null), 3000);
    } catch (error) {
      setExportStatus(`Export failed: ${error instanceof Error ? error.message : 'Please try again.'}`);
      setTimeout(() => setExportStatus(null), 5000);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Export Analysis</h2>
        <p className="text-gray-600">Download your SEO analysis for future reference</p>
      </div>

      {exportStatus && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center text-green-700"
        >
          <Check className="h-5 w-5 mr-2" />
          <span>{exportStatus}</span>
        </motion.div>
      )}

      {/* Client-side PDF is always available, so no warning needed */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.button
          onClick={() => handleExport('json')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center p-4 border border-gray-300 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
        >
          <div className="bg-blue-100 group-hover:bg-blue-200 p-3 rounded-lg mr-4 transition-colors">
            <Database className="h-6 w-6 text-blue-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">JSON Format</h3>
            <p className="text-sm text-gray-600">Structured data for developers</p>
          </div>
        </motion.button>

        <motion.button
          onClick={() => handleExport('txt')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center p-4 border border-gray-300 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
        >
          <div className="bg-blue-100 group-hover:bg-blue-200 p-3 rounded-lg mr-4 transition-colors">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">Text Report</h3>
            <p className="text-sm text-gray-600">Human-readable summary</p>
          </div>
        </motion.button>

        <motion.button
          onClick={() => handleExport('pdf')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center p-4 border border-gray-300 rounded-xl hover:border-red-300 hover:bg-red-50 transition-all duration-200 group cursor-pointer"
        >
          <div className="bg-red-100 group-hover:bg-red-200 p-3 rounded-lg mr-4 transition-colors">
            <Download className="h-6 w-6 text-red-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">Professional PDF</h3>
            <p className="text-sm text-gray-600">Interactive report with charts</p>
          </div>
        </motion.button>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Analysis Summary</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Website:</span>
            <p className="font-medium text-gray-900 break-all">{analysis.url}</p>
          </div>
          <div>
            <span className="text-gray-600">Health Score:</span>
            <p className="font-medium text-gray-900">{analysis.healthScore}/100</p>
          </div>
          <div>
            <span className="text-gray-600">Issues Found:</span>
            <p className="font-medium text-gray-900">{analysis.issues.length}</p>
          </div>
          <div>
            <span className="text-gray-600">AI Suggestions:</span>
            <p className="font-medium text-gray-900">{analysis.suggestions.length}</p>
          </div>
          <div>
            <span className="text-gray-600">PDF Service:</span>
            <p className="font-medium text-green-600">Always Available</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}