import { ClientPDFService } from '../services/clientPdfService';
import { SEOAnalysis } from '../types';

// Test function for PDF generation
export const testPDFGeneration = async (): Promise<void> => {
  const testAnalysis: SEOAnalysis = {
    id: 'test-analysis-1',
    url: 'https://example.com',
    timestamp: Date.now(),
    healthScore: 75,
    categoryScores: {
      metaTags: 85,
      pageSpeed: 65,
      contentOptimization: 80,
      technicalSEO: 70,
      performance: 68,
      accessibility: 75,
      bestPractices: 72,
      seo: 78,
      onPageScore: 75
    },
    issues: [
      {
        id: 'issue-1',
        category: 'meta-tags',
        severity: 'critical',
        title: 'Missing Meta Description',
        description: 'The page is missing a meta description tag, which is important for search engine results and click-through rates.',
        impact: 85,
        element: '<meta name="description">'
      },
      {
        id: 'issue-2', 
        category: 'performance',
        severity: 'high',
        title: 'Slow Page Load Speed',
        description: 'Page loading time exceeds recommended thresholds, affecting user experience and SEO rankings.',
        impact: 90,
        element: 'Page performance'
      },
      {
        id: 'issue-3',
        category: 'accessibility',
        severity: 'warning',
        title: 'Missing Alt Text on Images',
        description: 'Several images are missing alt text, affecting accessibility and SEO.',
        impact: 60,
        element: '<img>'
      }
    ],
    suggestions: [
      {
        id: 'suggestion-1',
        issueId: 'issue-1',
        type: 'meta-tag',
        title: 'Add Optimized Meta Description',
        description: 'Create a compelling meta description that accurately describes the page content and includes target keywords.',
        suggestedCode: '<meta name="description" content="Your optimized meta description here (150-160 characters)">',
        explanation: 'Meta descriptions improve click-through rates from search results and help search engines understand page content.'
      },
      {
        id: 'suggestion-2',
        issueId: 'issue-2', 
        type: 'optimization',
        title: 'Optimize Page Performance',
        description: 'Implement performance optimizations to improve loading speed and user experience.',
        suggestedCode: '<!-- Optimize images -->\n<img src="image.webp" alt="Description" loading="lazy">',
        explanation: 'Faster loading pages rank better in search results and provide better user experience.'
      }
    ]
  };

  try {
    const pdfService = new ClientPDFService();
    await pdfService.generatePDF(testAnalysis);
    console.log('✅ PDF generation test successful!');
  } catch (error) {
    console.error('❌ PDF generation test failed:', error);
  }
};
