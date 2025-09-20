import { SEOAnalysis } from '../types';
import { ClientPDFService } from './clientPdfService';

export const exportService = {
  exportAsJSON(analysis: SEOAnalysis): void {
    const dataStr = JSON.stringify(analysis, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `seo-analysis-${new Date(analysis.timestamp).toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  },

  async exportAsPDF(analysis: SEOAnalysis): Promise<void> {
    try {
      // Use client-side PDF generation
      const pdfService = new ClientPDFService();
      await pdfService.generatePDF(analysis);
      
    } catch (error) {
      console.error('PDF export failed:', error);
      throw error;
    }
  },

  estimateFixTime(issue: any): string {
    const category = issue.category?.toLowerCase() || '';
    const severity = issue.severity?.toLowerCase() || '';
    
    const timeEstimates: Record<string, Record<string, string>> = {
      'meta-tags': { 'critical': '10 mins', 'high': '5 mins', 'warning': '3 mins' },
      'performance': { 'critical': '2 hours', 'high': '1 hour', 'warning': '30 mins' },
      'accessibility': { 'critical': '30 mins', 'high': '20 mins', 'warning': '10 mins' },
      'technical': { 'critical': '1 hour', 'high': '45 mins', 'warning': '20 mins' },
      'keywords': { 'critical': '45 mins', 'high': '30 mins', 'warning': '15 mins' }
    };
    
    return timeEstimates[category]?.[severity] || '15 mins';
  },

  generateCodeExample(issue: any): string {
    const title = issue.title?.toLowerCase() || '';
    
    if (title.includes('meta description')) {
      return '<meta name="description" content="Your optimized meta description here (150-160 characters)">';
    } else if (title.includes('title')) {
      return '<title>Your SEO-Optimized Page Title (50-60 characters)</title>';
    } else if (title.includes('alt text') || title.includes('alt attribute')) {
      return '<img src="image.jpg" alt="Descriptive alt text for accessibility and SEO">';
    } else if (title.includes('h1')) {
      return '<h1>Your Main Page Heading</h1>';
    } else if (title.includes('structured data') || title.includes('schema')) {
      return `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "WebPage",\n  "name": "Page Title"\n}\n</script>`;
    }
    return '<!-- Implement the appropriate fix based on the issue description -->';
  },

  exportAsTXT(analysis: SEOAnalysis): void {
    const content = `
SEO ANALYSIS REPORT
==================
Website: ${analysis.url}
Date: ${new Date(analysis.timestamp).toLocaleDateString()}
Health Score: ${analysis.healthScore}/100

ISSUES FOUND:
${analysis.issues.map(issue => `
- ${issue.title} (${issue.severity.toUpperCase()})
  Category: ${issue.category}
  Impact: ${issue.impact}%
  Description: ${issue.description}
`).join('')}

AI SUGGESTIONS:
${analysis.suggestions.map(suggestion => `
- ${suggestion.title}
  Type: ${suggestion.type}
  Description: ${suggestion.description}
  
  Suggested Code:
  ${suggestion.suggestedCode}
  
  Explanation: ${suggestion.explanation}
`).join('')}
    `;

    const dataBlob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `seo-analysis-${new Date(analysis.timestamp).toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  },

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      // Success feedback would be handled by the component
    });
  },

  async checkPDFServiceHealth(): Promise<boolean> {
    // Client-side PDF is always available
    return true;
  }
};