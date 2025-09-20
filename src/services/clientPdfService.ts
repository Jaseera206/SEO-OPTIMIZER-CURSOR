import jsPDF from 'jspdf';
import { SEOAnalysis, SEOIssue, AISuggestion } from '../types';
import { ChartGenerator } from '../utils/chartGenerator';

export class ClientPDFService {
  private doc: jsPDF;
  private pageWidth: number;
  private pageHeight: number;
  private margin: number;
  private currentY: number;
  
  constructor() {
    this.doc = new jsPDF();
    this.pageWidth = this.doc.internal.pageSize.getWidth();
    this.pageHeight = this.doc.internal.pageSize.getHeight();
    this.margin = 20;
    this.currentY = this.margin;
  }
  
  async generatePDF(analysis: SEOAnalysis): Promise<void> {
    try {
      this.doc = new jsPDF();
      this.currentY = this.margin;
      
      // Generate all sections with continuous flow - no forced page breaks
      await this.createCoverPage(analysis);
      
      // Continue on same page if space available
      this.checkPageBreak(100);
      await this.createExecutiveSummary(analysis);
      
      // Continue on same page if space available
      this.checkPageBreak(120);
      await this.createVisualOverview(analysis);
      
      // Continue on same page if space available
      this.checkPageBreak(100);
      await this.createIssuesAnalysis(analysis.issues);
      
      // Continue on same page if space available
      this.checkPageBreak(100);
      await this.createAISuggestions(analysis.suggestions);
      
      // Continue on same page if space available
      this.checkPageBreak(100);
      await this.createImplementationRoadmap(analysis.issues, analysis.suggestions);
      
      // Continue on same page if space available
      this.checkPageBreak(100);
      this.createTechnicalAppendix(analysis);
      
      const fileName = `seo-report-${new Date(analysis.timestamp).toISOString().split('T')[0]}.pdf`;
      this.doc.save(fileName);
      
    } catch (error) {
      console.error('PDF generation failed:', error);
      throw error;
    }
  }
  
  private async createCoverPage(analysis: SEOAnalysis): Promise<void> {
    this.doc.setFontSize(24);
    this.doc.setFont('helvetica', 'bold');
    this.addText('Professional SEO Analysis Report', 'center');
    this.currentY += 10;
    
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'normal');
    this.addText('Comprehensive Website Performance & Optimization Analysis', 'center');
    this.currentY += 20;
    
    this.addInfoBox([
      `Target Website: ${analysis.url}`,
      `Analysis Date: ${new Date(analysis.timestamp).toLocaleDateString()}`,
      `Report Type: Full SEO Audit & Optimization Report`,
      `Analysis Scope: Technical SEO, Content, Performance, Accessibility`
    ]);
    
    try {
      const healthChart = await ChartGenerator.createHealthScoreChart(analysis.healthScore);
      this.doc.addImage(healthChart, 'PNG', (this.pageWidth - 80) / 2, this.currentY, 80, 80);
      this.currentY += 90;
    } catch (error) {
      console.warn('Failed to generate health score chart:', error);
      this.currentY += 20;
    }
    
    this.doc.setFontSize(18);
    this.doc.setFont('helvetica', 'bold');
    const scoreColor = this.getScoreColor(analysis.healthScore);
    this.doc.setTextColor(scoreColor.r, scoreColor.g, scoreColor.b);
    this.addText(`Overall SEO Health Score: ${analysis.healthScore}/100`, 'center');
    this.doc.setTextColor(0, 0, 0);
    this.currentY += 20;
    
    this.createMetricsTable(analysis);
    
    // Quick summary - more comprehensive to fill page
    this.currentY += 10;
    const assessment = this.getAssessmentLevel(analysis.healthScore);
    this.addInfoBox([
      `Quick Assessment: ${assessment} (${analysis.healthScore}/100)`,
      `Total Issues Found: ${analysis.issues.length} | AI Recommendations: ${analysis.suggestions.length}`,
      `Critical Issues: ${analysis.issues.filter(i => i.severity.toLowerCase() === 'critical').length} | High Priority: ${analysis.issues.filter(i => i.severity.toLowerCase() === 'high').length}`,
      `This website demonstrates ${assessment.toLowerCase()} SEO performance with significant optimization opportunities.`
    ]);
    
    // Add detailed report overview to fill the page
    this.currentY += 15;
    this.addSubsectionTitle('Report Overview & Key Insights:');
    
    const topIssues = analysis.issues.slice(0, 3);
    const topSuggestions = analysis.suggestions.slice(0, 3);
    
    this.addParagraph([
      'IMMEDIATE ATTENTION REQUIRED:',
      ...topIssues.map((issue, i) => `${i + 1}. ${issue.title} (${issue.severity.toUpperCase()}) - Impact: ${issue.impact}/100`),
      '',
      'TOP AI RECOMMENDATIONS:',
      ...topSuggestions.map((suggestion, i) => `${i + 1}. ${suggestion.title} - ${suggestion.description.substring(0, 80)}...`),
      '',
      'ANALYSIS METHODOLOGY:',
      'This report uses advanced SEO analysis combining automated tools with AI-powered insights to provide',
      'comprehensive optimization recommendations tailored to your website\'s specific needs and current performance.'
    ]);
    
    // Add category performance preview
    this.currentY += 10;
    this.addSubsectionTitle('Category Performance Preview:');
    
    const categoryDetails: string[] = [];
    Object.entries(analysis.categoryScores).forEach(([key, score]) => {
      if (typeof score === 'number' && score > 0) {
        const categoryNames: Record<string, string> = {
          metaTags: 'Meta Tags',
          pageSpeed: 'Page Speed',
          contentOptimization: 'Content',
          technicalSEO: 'Technical SEO',
          performance: 'Performance',
          accessibility: 'Accessibility',
          bestPractices: 'Best Practices',
          seo: 'SEO'
        };
        const name = categoryNames[key] || key;
        const status = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Needs Work' : 'Critical';
        categoryDetails.push(`• ${name}: ${score}/100 (${status})`);
      }
    });
    
    this.addBulletPoints(categoryDetails);
  }
  
  private async createExecutiveSummary(analysis: SEOAnalysis): Promise<void> {
    this.addSectionTitle('Executive Summary');
    
    const assessment = this.getAssessmentLevel(analysis.healthScore);
    const criticalCount = analysis.issues.filter(i => i.severity.toLowerCase() === 'critical').length;
    const highCount = analysis.issues.filter(i => i.severity.toLowerCase() === 'high').length;
    const totalImpact = analysis.issues.reduce((sum, issue) => sum + (issue.impact || 0), 0);
    
    this.addParagraph([
      `Website Performance Assessment: ${assessment} (${analysis.healthScore}/100)`,
      '',
      `The comprehensive SEO analysis of ${analysis.url} has been completed using advanced automated tools and AI-powered insights. `,
      `This analysis examined over 50 SEO factors including technical implementation, content optimization, performance metrics, `,
      `accessibility compliance, and search engine best practices.`,
      '',
      `KEY FINDINGS:`,
      `• Overall SEO Health Score: ${analysis.healthScore}/100 (${assessment} performance level)`,
      `• Total Issues Identified: ${analysis.issues.length} across ${Object.keys(analysis.categoryScores).length} categories`,
      `• Critical Issues Requiring Immediate Attention: ${criticalCount}`,
      `• High Priority Issues: ${highCount}`,
      `• Combined Impact Score: ${totalImpact} points of potential improvement`,
      `• AI-Generated Optimization Recommendations: ${analysis.suggestions.length}`,
      '',
      `PERFORMANCE ANALYSIS:`,
      `The website demonstrates ${assessment.toLowerCase()} SEO performance with specific strengths and areas for improvement. `,
      `${criticalCount > 0 ? `Critical attention is needed for ${criticalCount} high-impact issues that significantly affect search rankings. ` : 'No critical issues were found, indicating solid SEO fundamentals. '}`,
      `${analysis.healthScore >= 80 ? 'The strong performance provides an excellent foundation for further optimization.' : analysis.healthScore >= 60 ? 'Moderate performance indicates good potential for significant improvements with focused optimization efforts.' : 'Low performance suggests substantial optimization opportunities that could dramatically improve search visibility.'}`
    ]);
    
    this.addSubsectionTitle('Category Performance Breakdown:');
    
    const categoryNames: Record<string, string> = {
      metaTags: 'Meta Tags & Descriptions',
      pageSpeed: 'Page Loading Performance',
      contentOptimization: 'Content Optimization',
      technicalSEO: 'Technical SEO',
      performance: 'Overall Performance',
      accessibility: 'Accessibility Compliance',
      bestPractices: 'SEO Best Practices',
      seo: 'General SEO Factors'
    };
    
    const categoryList: string[] = [];
    Object.entries(analysis.categoryScores).forEach(([key, score]) => {
      if (typeof score === 'number' && score > 0) {
        const categoryName = categoryNames[key] || key.replace(/([A-Z])/g, ' $1').trim();
        const performanceLevel = score >= 90 ? 'Excellent' : score >= 75 ? 'Good' : score >= 60 ? 'Needs Work' : 'Critical';
        categoryList.push(`• ${categoryName}: ${score}/100 - ${performanceLevel}`);
      }
    });
    
    this.addBulletPoints(categoryList);
    
    // Detailed category analysis
    this.addSubsectionTitle('Detailed Category Analysis:');
    Object.entries(analysis.categoryScores).forEach(([key, score]) => {
      if (typeof score === 'number' && score > 0) {
        const categoryName = categoryNames[key] || key.replace(/([A-Z])/g, ' $1').trim();
        const analysis_text = this.getCategoryAnalysis(key, score);
        this.addParagraph([`${categoryName} (${score}/100): ${analysis_text}`]);
      }
    });
    
    const criticalIssues = analysis.issues.filter(i => i.severity.toLowerCase() === 'critical');
    if (criticalIssues.length > 0) {
      this.addSubsectionTitle('Critical Issues Requiring Immediate Attention:');
      criticalIssues.forEach((issue, index) => {
        this.addParagraph([
          `${index + 1}. ${issue.title} (Impact: ${issue.impact}/100)`,
          `Category: ${issue.category.replace('-', ' ')} | Severity: ${issue.severity.toUpperCase()}`,
          `Description: ${issue.description}`,
          `Immediate Action Required: ${this.getDetailedFixRecommendation(issue)}`,
          ''
        ]);
      });
    }
    
    // Add comprehensive recommendations analysis
    this.addSubsectionTitle('Detailed Optimization Strategy:');
    
    this.addParagraph([
      'STRATEGIC APPROACH TO SEO IMPROVEMENT:',
      '',
      'Based on the comprehensive analysis, this website requires a systematic approach to SEO optimization.',
      `With ${analysis.issues.length} issues identified across multiple categories, the recommended strategy focuses on`,
      'high-impact improvements that will deliver measurable results in search rankings and user experience.',
      '',
      'PRIORITY FOCUS AREAS:',
      `1. Critical Issues (${analysis.issues.filter(i => i.severity.toLowerCase() === 'critical').length} items): Immediate attention required for fundamental SEO health`,
      `2. High Priority Issues (${analysis.issues.filter(i => i.severity.toLowerCase() === 'high').length} items): Significant impact on search performance and user experience`,
      `3. Medium Priority Issues (${analysis.issues.filter(i => i.severity.toLowerCase() === 'warning').length} items): Good optimization opportunities for enhanced performance`,
      `4. Low Priority Issues (${analysis.issues.filter(i => i.severity.toLowerCase() === 'info').length} items): Fine-tuning for optimal SEO performance`
    ]);
    
    // Add detailed recommendations with full descriptions
    this.addSubsectionTitle('Priority Optimization Recommendations:');
    analysis.suggestions.slice(0, 5).forEach((suggestion, i) => {
      this.addParagraph([
        `RECOMMENDATION ${i + 1}: ${suggestion.title.toUpperCase()}`,
        '',
        `Overview: ${suggestion.description}`,
        `Expected Benefits: ${suggestion.explanation || 'This optimization will improve search engine visibility, user experience, and overall website performance leading to better organic traffic and engagement metrics.'}`,
        `Implementation Priority: ${this.determineSuggestionPriority(suggestion)}`,
        `Code Implementation: ${suggestion.suggestedCode ? suggestion.suggestedCode.substring(0, 150) + '...' : 'Specific implementation will depend on your website structure and platform.'}`,
        ''
      ]);
    });
    
    // Add competitive analysis insights
    this.addSubsectionTitle('Competitive Analysis Insights:');
    this.addParagraph([
      'INDUSTRY BENCHMARKING RESULTS:',
      '',
      `Your current SEO health score of ${analysis.healthScore}/100 positions your website in the ${assessment.toLowerCase()} performance tier.`,
      'Industry benchmarks suggest that websites scoring above 80 typically rank in the top 20% of search results,',
      'while scores between 60-79 indicate good potential for significant ranking improvements with focused optimization.',
      '',
      'OPTIMIZATION POTENTIAL:',
      `• Current Performance Level: ${assessment}`,
      `• Improvement Potential: ${100 - analysis.healthScore} points available`,
      `• Estimated Ranking Impact: ${analysis.healthScore >= 80 ? 'Maintain strong positions' : analysis.healthScore >= 60 ? 'Significant ranking improvements possible' : 'Major ranking gains achievable'}`,
      `• Traffic Growth Potential: ${analysis.healthScore >= 80 ? '10-25% increase' : analysis.healthScore >= 60 ? '25-50% increase' : '50-100% increase'} with proper implementation`
    ]);
  }
  
  private async createVisualOverview(analysis: SEOAnalysis): Promise<void> {
    this.addSectionTitle('Visual Performance Overview');
    
    try {
      const issuesChart = await ChartGenerator.createIssuesChart(analysis.issues);
      this.doc.addImage(issuesChart, 'PNG', this.margin, this.currentY, 80, 60);
      
      const categoryChart = await ChartGenerator.createCategoryChart(analysis.categoryScores);
      this.doc.addImage(categoryChart, 'PNG', this.margin + 90, this.currentY, 80, 60);
      
      this.currentY += 70;
      
      this.addSubsectionTitle('Comprehensive Chart Analysis:');
      
      const minScore = Math.min(...Object.values(analysis.categoryScores).filter(v => typeof v === 'number'));
      const maxScore = Math.max(...Object.values(analysis.categoryScores).filter(v => typeof v === 'number'));
      const avgScore = Math.round(Object.values(analysis.categoryScores).filter(v => typeof v === 'number').reduce((a, b) => a + b, 0) / Object.values(analysis.categoryScores).filter(v => typeof v === 'number').length);
      
      const chartAnalysis = [
        'VISUAL PERFORMANCE ANALYSIS RESULTS:',
        '',
        `The comprehensive visualization reveals ${analysis.issues.length} total optimization opportunities distributed across multiple severity levels.`,
        `Category performance analysis shows significant variation, ranging from ${minScore} to ${maxScore} points across different SEO factors.`,
        `The average category performance is ${avgScore}/100, contributing to an overall health score of ${analysis.healthScore}/100.`,
        '',
        'SEVERITY DISTRIBUTION INSIGHTS:',
        `• Critical Issues: ${analysis.issues.filter(i => i.severity.toLowerCase() === 'critical').length} (Immediate action required)`,
        `• High Priority Issues: ${analysis.issues.filter(i => i.severity.toLowerCase() === 'high').length} (Address within 1-2 weeks)`,
        `• Medium Priority Issues: ${analysis.issues.filter(i => i.severity.toLowerCase() === 'warning').length} (Address within 1 month)`,
        `• Low Priority Issues: ${analysis.issues.filter(i => i.severity.toLowerCase() === 'info').length} (Address when convenient)`,
        '',
        'CATEGORY PERFORMANCE INSIGHTS:',
        `• Strongest Category: ${this.getStrongestCategory(analysis.categoryScores)} (${maxScore}/100)`,
        `• Weakest Category: ${this.getWeakestCategory(analysis.categoryScores)} (${minScore}/100)`,
        `• Performance Gap: ${maxScore - minScore} points between highest and lowest performing categories`,
        `• Optimization Focus: ${minScore < 60 ? 'Critical improvements needed in underperforming categories' : 'Fine-tuning opportunities available across all categories'}`,
        '',
        'STRATEGIC RECOMMENDATIONS:',
        'Focus optimization efforts on the weakest performing categories first for maximum impact.',
        'Critical and high-priority issues should be addressed immediately to prevent further SEO deterioration.',
        'The performance gap indicates specific areas where targeted improvements will yield the best ROI.'
      ];
      this.addParagraph(chartAnalysis);
      
      // Add detailed category breakdown
      this.addSubsectionTitle('Detailed Category Performance Breakdown:');
      Object.entries(analysis.categoryScores).forEach(([key, score]) => {
        if (typeof score === 'number' && score > 0) {
          const categoryName = this.getCategoryDisplayName(key);
          const analysis_text = this.getCategoryAnalysis(key, score);
          const issuesInCategory = analysis.issues.filter(issue => issue.category.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(issue.category.toLowerCase())).length;
          
          this.addParagraph([
            `${categoryName.toUpperCase()}: ${score}/100`,
            `Performance Analysis: ${analysis_text}`,
            `Issues in Category: ${issuesInCategory}`,
            `Optimization Priority: ${score < 60 ? 'HIGH - Immediate attention required' : score < 80 ? 'MEDIUM - Address within 2-4 weeks' : 'LOW - Maintain current performance'}`,
            ''
          ]);
        }
      });
      
    } catch (error) {
      console.warn('Failed to generate charts:', error);
      this.addParagraph(['Charts could not be generated. Please refer to the detailed analysis below.']);
    }
  }
  
  private async createIssuesAnalysis(issues: SEOIssue[]): Promise<void> {
    this.addSectionTitle('Detailed Issues Analysis');
    
    if (issues.length === 0) {
      this.addParagraph(['Excellent! No significant issues were detected in the analysis. Your website demonstrates strong SEO fundamentals.']);
      return;
    }
    
    const issuesBySeverity = {
      critical: issues.filter(i => i.severity.toLowerCase() === 'critical'),
      high: issues.filter(i => i.severity.toLowerCase() === 'high'),
      warning: issues.filter(i => i.severity.toLowerCase() === 'warning'),
      info: issues.filter(i => i.severity.toLowerCase() === 'info')
    };
    
    const severityInfo = {
      critical: { name: 'Critical Issues', description: 'Issues that significantly impact SEO performance and require immediate attention.' },
      high: { name: 'High Priority Issues', description: 'Important issues that should be addressed soon to improve SEO performance.' },
      warning: { name: 'Medium Priority Issues', description: 'Issues that offer good optimization opportunities when addressed.' },
      info: { name: 'Low Priority Issues', description: 'Minor improvements that can enhance overall SEO performance.' }
    };
    
    Object.entries(issuesBySeverity).forEach(([severity, issueList]) => {
      if (issueList.length > 0) {
        const info = severityInfo[severity as keyof typeof severityInfo];
        this.addSubsectionTitle(`${info.name} (${issueList.length} found)`);
        this.addParagraph([info.description]);
        
        issueList.forEach((issue, i) => {
          this.checkPageBreak(50);
          
          this.addSubsectionTitle(`${i + 1}. ${issue.title}`);
          
          // Create detailed issue analysis
          this.addParagraph([
            `Severity Level: ${issue.severity.toUpperCase()} | Impact Score: ${issue.impact}/100`,
            `Category: ${issue.category.replace('-', ' ').toUpperCase()}`,
            `Element Affected: ${issue.element || 'Multiple page elements'}`,
            '',
            `PROBLEM DESCRIPTION:`,
            issue.description,
            '',
            `WHY THIS MATTERS FOR SEO:`,
            this.getImpactExplanation(issue),
            '',
            `RECOMMENDED SOLUTION:`,
            this.getDetailedFixRecommendation(issue),
            '',
            `IMPLEMENTATION GUIDANCE:`,
            this.getImplementationSteps(issue),
            '',
            `EXPECTED RESULTS:`,
            this.getExpectedResults(issue)
          ]);
          
          this.currentY += 5;
        });
        
        this.currentY += 10;
      }
    });
  }
  
  private async createAISuggestions(suggestions: AISuggestion[]): Promise<void> {
    this.addSectionTitle('AI-Powered Optimization Recommendations');
    
    this.addParagraph([
      'COMPREHENSIVE AI ANALYSIS RESULTS:',
      '',
      'These recommendations are generated using advanced artificial intelligence analysis of your website\'s SEO performance, ',
      'combining machine learning insights with current search engine optimization best practices. Each suggestion has been ',
      'carefully analyzed for implementation feasibility, expected impact, and alignment with your website\'s current structure.',
      '',
      `Total Recommendations Generated: ${suggestions.length}`,
      `High Priority Items: ${suggestions.filter(s => this.determineSuggestionPriority(s).includes('High')).length}`,
      `Medium Priority Items: ${suggestions.filter(s => this.determineSuggestionPriority(s).includes('Medium')).length}`,
      `Low Priority Items: ${suggestions.filter(s => this.determineSuggestionPriority(s).includes('Low')).length}`
    ]);
    
    if (suggestions.length === 0) {
      this.addParagraph([
        'EXCELLENT SEO PERFORMANCE DETECTED:',
        '',
        'No specific AI recommendations were generated, indicating that your website demonstrates strong SEO fundamentals ',
        'across all analyzed categories. This suggests excellent implementation of current best practices.',
        '',
        'MAINTENANCE RECOMMENDATIONS:',
        '• Continue monitoring performance metrics regularly',
        '• Stay updated with search engine algorithm changes',
        '• Regularly audit content for freshness and relevance',
        '• Monitor competitor SEO strategies and adapt accordingly',
        '• Implement ongoing technical SEO maintenance schedule'
      ]);
      return;
    }
    
    // Group suggestions by priority
    const suggestionsByPriority = {
      high: suggestions.filter(s => this.determineSuggestionPriority(s).includes('High')),
      medium: suggestions.filter(s => this.determineSuggestionPriority(s).includes('Medium')),
      low: suggestions.filter(s => this.determineSuggestionPriority(s).includes('Low'))
    };
    
    Object.entries(suggestionsByPriority).forEach(([priority, suggestionList]) => {
      if (suggestionList.length > 0) {
        this.addSubsectionTitle(`${priority.toUpperCase()} PRIORITY RECOMMENDATIONS (${suggestionList.length} items)`);
        
        suggestionList.forEach((suggestion, i) => {
          this.checkPageBreak(60);
          
          this.addSubsectionTitle(`${i + 1}. ${suggestion.title}`);
          
          this.addParagraph([
            `RECOMMENDATION OVERVIEW:`,
            suggestion.description,
            '',
            `BUSINESS IMPACT:`,
            suggestion.explanation || 'This optimization will improve search engine visibility and user experience, leading to better organic traffic and engagement metrics.',
            '',
            `IMPLEMENTATION DETAILS:`,
            this.getImplementationDetails(suggestion),
            '',
            `CODE EXAMPLE:`,
            suggestion.suggestedCode || 'Specific implementation code will depend on your website\'s current structure and CMS platform.',
            '',
            `PRIORITY JUSTIFICATION:`,
            this.getPriorityJustification(suggestion),
            '',
            `SUCCESS METRICS:`,
            this.getSuccessMetrics(suggestion)
          ]);
          
          this.currentY += 8;
        });
      }
    });
  }
  
  private async createImplementationRoadmap(issues: SEOIssue[], suggestions: AISuggestion[]): Promise<void> {
    this.addSectionTitle('Implementation Roadmap');
    
    this.addParagraph([
      'This roadmap prioritizes improvements based on impact, effort required, and dependencies.',
      'Follow this phased approach for maximum SEO improvement with efficient resource allocation.'
    ]);
    
    this.addSubsectionTitle('Phase 1: Quick Wins (0-1 week)');
    this.addBulletPoints([
      '• Fix missing meta descriptions',
      '• Optimize title tags length', 
      '• Add missing alt text to images',
      '• Fix broken internal links',
      '• Implement basic structured data'
    ]);
    
    this.addSubsectionTitle('Phase 2: Medium-term Improvements (1-4 weeks)');
    this.addBulletPoints([
      '• Optimize page loading speed',
      '• Improve content structure and headings',
      '• Enhance mobile responsiveness', 
      '• Implement comprehensive schema markup',
      '• Optimize images and media files'
    ]);
    
    this.addSubsectionTitle('Phase 3: Long-term Optimizations (1-3 months)');
    this.addBulletPoints([
      '• Comprehensive site architecture review',
      '• Advanced performance optimization',
      '• Content strategy implementation',
      '• Technical SEO enhancements',
      '• Ongoing monitoring and maintenance setup'
    ]);
    
    this.currentY += 10;
    this.addParagraph([
      'Implementation Tips:',
      '• Start with Phase 1 items for quick SEO wins and immediate impact',
      '• Monitor performance changes after each phase completion', 
      '• Prioritize fixes based on your website\'s specific issues and business goals',
      '• Consider professional SEO assistance for complex technical implementations'
    ]);
  }
  
  private createTechnicalAppendix(analysis: SEOAnalysis): void {
    this.addSectionTitle('Technical Appendix & Next Steps');
    
    this.addSubsectionTitle('Analysis Methodology');
    this.addParagraph([
      'This comprehensive SEO audit was conducted using advanced automated tools combined with AI-powered analysis.',
      'The assessment covers technical SEO factors, on-page optimization, content quality, performance metrics,',
      'accessibility standards, and best practices compliance. Each identified issue includes specific',
      'recommendations with implementation guidance and expected impact assessment.'
    ]);
    
    this.addSubsectionTitle('Tools and Standards Used');
    this.addBulletPoints([
      '• Google Lighthouse for performance and accessibility metrics',
      '• Custom SEO analysis algorithms',
      '• AI-powered content analysis',
      '• WCAG 2.1 accessibility guidelines',
      '• Google Search Console best practices',
      '• Core Web Vitals assessment'
    ]);
    
    this.addSubsectionTitle('Support and Next Steps');
    this.addParagraph([
      'For questions about this report or assistance with implementation:',
      '• Review each recommendation carefully before implementation',
      '• Test changes in a staging environment when possible',
      '• Monitor performance metrics after implementing changes',
      '• Consider professional SEO consultation for complex technical issues',
      '',
      'This report provides a comprehensive foundation for SEO improvement. Regular monitoring',
      'and updates are recommended to maintain and improve search engine performance.'
    ]);
    
    this.currentY += 10;
    this.addInfoBox([
      `Report Summary: This comprehensive SEO analysis identified ${analysis.issues.length} optimization opportunities`,
      `with an overall health score of ${analysis.healthScore}/100. Following the implementation roadmap and AI recommendations`,
      `can significantly improve search engine visibility and user experience. Regular monitoring and updates`,
      `are recommended for sustained SEO performance.`
    ]);
  }
  
  private addNewPage(): void {
    this.doc.addPage();
    this.currentY = this.margin;
  }
  
  private checkPageBreak(requiredSpace: number): void {
    if (this.currentY + requiredSpace > this.pageHeight - this.margin) {
      this.addNewPage();
    }
  }
  
  private addText(text: string, align: 'left' | 'center' | 'right' = 'left'): void {
    const x = align === 'center' ? this.pageWidth / 2 : 
              align === 'right' ? this.pageWidth - this.margin : this.margin;
    
    this.doc.text(text, x, this.currentY, { align });
    this.currentY += this.doc.getTextDimensions(text).h + 2;
  }
  
  private addSectionTitle(title: string): void {
    this.checkPageBreak(20);
    this.doc.setFontSize(16);
    this.doc.setFont('helvetica', 'bold');
    this.addText(title);
    this.currentY += 5;
    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'normal');
  }
  
  private addSubsectionTitle(title: string): void {
    this.checkPageBreak(15);
    this.doc.setFontSize(12);
    this.doc.setFont('helvetica', 'bold');
    this.addText(title);
    this.currentY += 3;
    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'normal');
  }
  
  private addParagraph(lines: string[]): void {
    this.checkPageBreak(lines.length * 5);
    this.doc.setFontSize(10);
    this.doc.setFont('helvetica', 'normal');
    
    lines.forEach(line => {
      if (line.trim()) {
        const splitText = this.doc.splitTextToSize(line, this.pageWidth - 2 * this.margin);
        splitText.forEach((textLine: string) => {
          this.addText(textLine);
        });
      } else {
        this.currentY += 5;
      }
    });
    this.currentY += 3;
  }
  
  private addBulletPoints(points: string[]): void {
    points.forEach(point => {
      this.checkPageBreak(8);
      const splitText = this.doc.splitTextToSize(point, this.pageWidth - 2 * this.margin - 10);
      splitText.forEach((line: string, index: number) => {
        this.addText(index === 0 ? line : `  ${line}`);
      });
    });
    this.currentY += 5;
  }
  
  private addInfoBox(lines: string[]): void {
    this.checkPageBreak(lines.length * 6 + 10);
    
    const boxHeight = lines.length * 6 + 10;
    this.doc.setFillColor(248, 250, 252);
    this.doc.rect(this.margin, this.currentY, this.pageWidth - 2 * this.margin, boxHeight, 'F');
    this.doc.setDrawColor(226, 232, 240);
    this.doc.rect(this.margin, this.currentY, this.pageWidth - 2 * this.margin, boxHeight, 'S');
    
    this.currentY += 8;
    this.doc.setFontSize(10);
    lines.forEach(line => {
      this.addText(line);
    });
    this.currentY += 5;
  }
  
  private createMetricsTable(analysis: SEOAnalysis): void {
    const criticalIssues = analysis.issues.filter(i => i.severity.toLowerCase() === 'critical').length;
    const highIssues = analysis.issues.filter(i => i.severity.toLowerCase() === 'high').length;
    
    const metrics = [
      ['Metric', 'Value', 'Status'],
      ['Total Issues Identified', analysis.issues.length.toString(), analysis.issues.length > 5 ? 'Needs Attention' : 'Good'],
      ['Critical Issues', criticalIssues.toString(), criticalIssues > 0 ? 'Urgent' : 'Good'],
      ['High Priority Issues', highIssues.toString(), highIssues > 0 ? 'Important' : 'Good'],
      ['AI Recommendations', analysis.suggestions.length.toString(), 'Available'],
      ['Estimated Fix Time', this.calculateTotalFixTime(analysis.issues), 'Manageable']
    ];
    
    const startY = this.currentY;
    const rowHeight = 8;
    const colWidths = [60, 40, 40];
    
    metrics.forEach((row, rowIndex) => {
      let x = this.margin;
      row.forEach((cell, colIndex) => {
        if (rowIndex === 0) {
          this.doc.setFillColor(31, 41, 55);
          this.doc.rect(x, startY + rowIndex * rowHeight, colWidths[colIndex], rowHeight, 'F');
          this.doc.setTextColor(255, 255, 255);
          this.doc.setFont('helvetica', 'bold');
        } else {
          this.doc.setFillColor(248, 250, 252);
          this.doc.rect(x, startY + rowIndex * rowHeight, colWidths[colIndex], rowHeight, 'F');
          this.doc.setTextColor(0, 0, 0);
          this.doc.setFont('helvetica', 'normal');
        }
        
        this.doc.setDrawColor(229, 231, 235);
        this.doc.rect(x, startY + rowIndex * rowHeight, colWidths[colIndex], rowHeight, 'S');
        
        this.doc.text(cell, x + 2, startY + rowIndex * rowHeight + 5);
        x += colWidths[colIndex];
      });
    });
    
    this.doc.setTextColor(0, 0, 0);
    this.currentY = startY + metrics.length * rowHeight + 10;
  }
  
  private getScoreColor(score: number): { r: number, g: number, b: number } {
    if (score >= 80) return { r: 5, g: 150, b: 105 };
    if (score >= 60) return { r: 217, g: 119, b: 6 };
    return { r: 220, g: 38, b: 38 };
  }
  
  private getAssessmentLevel(score: number): string {
    if (score >= 90) return 'Excellent';
    if (score >= 75) return 'Good';
    if (score >= 60) return 'Needs Improvement';
    return 'Critical';
  }
  
  private getCategoryAnalysis(category: string, score: number): string {
    const analyses: Record<string, (score: number) => string> = {
      metaTags: (s) => s >= 80 ? 'Excellent meta tag implementation with proper descriptions and titles.' : s >= 60 ? 'Good meta tag foundation with room for optimization in descriptions or title length.' : 'Significant meta tag issues affecting search result appearance and click-through rates.',
      pageSpeed: (s) => s >= 80 ? 'Excellent page loading performance meeting Core Web Vitals standards.' : s >= 60 ? 'Moderate loading speed with opportunities for image and code optimization.' : 'Poor loading performance significantly impacting user experience and search rankings.',
      contentOptimization: (s) => s >= 80 ? 'Well-optimized content with proper keyword usage and structure.' : s >= 60 ? 'Good content foundation with opportunities for better keyword optimization.' : 'Content requires significant optimization for better search engine understanding.',
      technicalSEO: (s) => s >= 80 ? 'Strong technical SEO implementation with proper site structure.' : s >= 60 ? 'Good technical foundation with minor improvements needed.' : 'Technical SEO issues preventing optimal search engine crawling and indexing.'
    };
    
    const analyzer = analyses[category];
    return analyzer ? analyzer(score) : `Score of ${score}/100 indicates ${score >= 70 ? 'good' : 'poor'} performance in this category.`;
  }
  
  private getImpactExplanation(issue: SEOIssue): string {
    const explanations: Record<string, string> = {
      'meta-tags': 'Meta tags directly control how your pages appear in search results. Missing or poor meta descriptions reduce click-through rates, while inadequate title tags hurt search rankings and user engagement.',
      'performance': 'Page speed is a direct Google ranking factor since 2010. Slow-loading pages have higher bounce rates, lower conversion rates, and reduced search visibility. Core Web Vitals are now critical ranking signals.',
      'accessibility': 'Accessibility improvements help both users with disabilities and search engines. Alt text, proper headings, and semantic markup provide context that search engines use for content understanding and ranking.',
      'technical': 'Technical SEO issues prevent search engines from properly crawling, indexing, and understanding your content. This can result in pages not appearing in search results or being ranked poorly.',
      'keywords': 'Proper keyword optimization helps search engines understand page relevance for specific queries. Poor keyword implementation reduces visibility for target search terms and affects organic traffic.',
      'broken-links': 'Broken links create poor user experience and waste search engine crawl budget. They can also indicate site maintenance issues to search engines, potentially affecting overall site quality scores.'
    };
    
    return explanations[issue.category] || `Issues in the ${issue.category.replace('-', ' ')} category can negatively impact search engine visibility, user experience, and overall website performance.`;
  }
  
  private getDetailedFixRecommendation(issue: SEOIssue): string {
    const title = issue.title.toLowerCase();
    
    const recommendations: Record<string, string> = {
      'missing meta description': 'Create a compelling meta description of 150-160 characters that accurately summarizes the page content, includes primary keywords naturally, and encourages clicks with a clear value proposition.',
      'missing title tag': 'Implement a unique, descriptive title tag of 50-60 characters that includes the primary keyword near the beginning, clearly indicates the page topic, and includes your brand name.',
      'missing alt text': 'Add descriptive alt text to all images that explains the image content in 125 characters or less. Include relevant keywords naturally while ensuring the description is helpful for screen readers.',
      'slow page load': 'Implement comprehensive performance optimization: compress and resize images to WebP format, minify CSS/JavaScript files, enable gzip compression, use a Content Delivery Network (CDN), optimize server response times, and eliminate render-blocking resources.',
      'missing h1': 'Add exactly one H1 tag per page that clearly describes the main page topic, includes the primary keyword, and provides a clear hierarchy for the content structure.',
      'multiple h1': 'Restructure heading hierarchy to use only one H1 tag per page. Convert additional H1 tags to H2 or H3 tags based on content importance and maintain logical heading progression.'
    };
    
    for (const [key, recommendation] of Object.entries(recommendations)) {
      if (title.includes(key.replace('missing ', '').replace('multiple ', ''))) {
        return recommendation;
      }
    }
    
    return `Conduct a thorough review of ${issue.category.replace('-', ' ')} elements and implement current SEO best practices. Consider consulting SEO documentation or professional assistance for complex technical implementations.`;
  }
  
  private getImplementationSteps(issue: SEOIssue): string {
    const title = issue.title.toLowerCase();
    
    if (title.includes('meta description')) {
      return '1. Identify pages missing meta descriptions 2. Research target keywords for each page 3. Write compelling descriptions 4. Implement using HTML meta tags 5. Test in search result preview tools';
    } else if (title.includes('title')) {
      return '1. Audit all page titles 2. Research primary keywords 3. Rewrite titles with keyword-first approach 4. Ensure uniqueness across all pages 5. Monitor search result appearance';
    } else if (title.includes('alt text')) {
      return '1. Audit all images on the website 2. Create descriptive alt text for each image 3. Include relevant keywords naturally 4. Implement alt attributes in HTML 5. Test with screen readers';
    } else if (title.includes('speed') || title.includes('performance')) {
      return '1. Run performance audit tools 2. Identify largest performance bottlenecks 3. Optimize images and media 4. Minify code and enable compression 5. Implement caching strategies 6. Monitor Core Web Vitals';
    }
    
    return '1. Identify affected elements 2. Research best practices 3. Implement fixes systematically 4. Test changes thoroughly 5. Monitor results and adjust as needed';
  }
  
  private getExpectedResults(issue: SEOIssue): string {
    const impact = issue.impact || 0;
    const category = issue.category.toLowerCase();
    
    const results: Record<string, string> = {
      'meta-tags': `Improved click-through rates from search results (potential 10-25% increase), better search result appearance, and enhanced user engagement. Expected ranking improvement: ${impact > 80 ? 'Significant' : impact > 60 ? 'Moderate' : 'Minor'}.`,
      'performance': `Faster page loading (target: under 3 seconds), improved Core Web Vitals scores, reduced bounce rates, higher conversion rates, and better search rankings. Performance improvements directly correlate with ranking improvements.`,
      'accessibility': `Better user experience for all users, improved search engine content understanding, potential ranking boost, and compliance with accessibility standards. Enhanced semantic markup helps search engines better categorize content.`,
      'technical': `Improved search engine crawling efficiency, better indexation of content, enhanced site architecture understanding, and potential ranking improvements. Technical fixes often provide foundational improvements for other optimizations.`,
      'keywords': `Better search visibility for target terms, improved content relevance signals, enhanced topical authority, and increased organic traffic for relevant queries. Proper keyword optimization can improve rankings for multiple related terms.`
    };
    
    return results[category] || `Addressing this ${category.replace('-', ' ')} issue should result in improved SEO performance, better user experience, and enhanced search engine visibility with an estimated impact of ${impact}/100 points.`;
  }
  
  private getFixRecommendation(issue: SEOIssue): string {
    return this.getDetailedFixRecommendation(issue).substring(0, 200) + '...';
  }
  
  private determineSuggestionPriority(suggestion: AISuggestion): string {
    const title = suggestion.title.toLowerCase();
    
    if (title.includes('critical') || title.includes('urgent') || title.includes('missing') || title.includes('broken')) {
      return 'High - Address immediately';
    } else if (title.includes('optimize') || title.includes('improve') || title.includes('enhance')) {
      return 'Medium - Address within 2-4 weeks';
    }
    return 'Low - Address when convenient';
  }
  
  private calculateTotalFixTime(issues: SEOIssue[]): string {
    let totalMinutes = 0;
    
    issues.forEach(issue => {
      const category = issue.category.toLowerCase();
      const severity = issue.severity.toLowerCase();
      
      const timeEstimates: Record<string, Record<string, number>> = {
        'meta-tags': { 'critical': 10, 'high': 5, 'warning': 3, 'info': 2 },
        'performance': { 'critical': 120, 'high': 60, 'warning': 30, 'info': 15 },
        'accessibility': { 'critical': 30, 'high': 20, 'warning': 10, 'info': 5 },
        'technical': { 'critical': 60, 'high': 45, 'warning': 20, 'info': 10 },
        'keywords': { 'critical': 45, 'high': 30, 'warning': 15, 'info': 10 }
      };
      
      const categoryTimes = timeEstimates[category] || { 'critical': 30, 'high': 20, 'warning': 15, 'info': 10 };
      totalMinutes += categoryTimes[severity] || 15;
    });
    
    if (totalMinutes < 60) {
      return `${totalMinutes} minutes`;
    } else if (totalMinutes < 480) {
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours} hours`;
    } else {
      const days = Math.floor(totalMinutes / 480);
      const remainingHours = Math.floor((totalMinutes % 480) / 60);
      return remainingHours > 0 ? `${days} days ${remainingHours}h` : `${days} days`;
    }
  }
  
  private getImplementationDetails(suggestion: AISuggestion): string {
    const title = suggestion.title.toLowerCase();
    
    if (title.includes('meta')) {
      return 'Access your website\'s HTML head section or CMS meta tag settings. Write compelling descriptions that include target keywords naturally while accurately describing page content. Ensure each page has a unique meta description.';
    } else if (title.includes('performance') || title.includes('speed')) {
      return 'Use performance analysis tools to identify bottlenecks. Optimize images with compression and modern formats (WebP), minify CSS/JavaScript, enable server compression, implement caching, and consider CDN usage.';
    } else if (title.includes('content')) {
      return 'Review page content for keyword optimization, readability, and value to users. Ensure proper heading structure (H1-H6), include relevant keywords naturally, and provide comprehensive information that answers user queries.';
    } else if (title.includes('technical')) {
      return 'Review technical implementation including URL structure, internal linking, schema markup, XML sitemaps, robots.txt configuration, and server response codes. Ensure search engines can efficiently crawl and index your content.';
    }
    
    return 'Follow SEO best practices for implementation, test changes in a staging environment, and monitor results using analytics tools. Consider professional assistance for complex technical implementations.';
  }
  
  private getPriorityJustification(suggestion: AISuggestion): string {
    const priority = this.determineSuggestionPriority(suggestion);
    const title = suggestion.title.toLowerCase();
    
    if (priority.includes('High')) {
      return 'High priority due to significant impact on search rankings and user experience. These issues directly affect how search engines understand and rank your content. Immediate implementation recommended for maximum SEO benefit.';
    } else if (priority.includes('Medium')) {
      return 'Medium priority offering good return on investment for SEO improvements. These optimizations will enhance search visibility and user experience when implemented within the recommended timeframe.';
    } else {
      return 'Low priority optimization that provides incremental improvements. While not urgent, implementing these suggestions will contribute to overall SEO performance and website quality.';
    }
  }
  
  private getSuccessMetrics(suggestion: AISuggestion): string {
    const title = suggestion.title.toLowerCase();
    
    if (title.includes('meta')) {
      return 'Monitor click-through rates from search results, search result appearance quality, and user engagement metrics. Expected improvement: 10-25% increase in CTR within 2-4 weeks.';
    } else if (title.includes('performance')) {
      return 'Track Core Web Vitals scores, page load times, bounce rates, and conversion rates. Expected improvement: 20-40% faster loading times and improved user engagement metrics.';
    } else if (title.includes('content')) {
      return 'Monitor keyword rankings, organic traffic growth, time on page, and user engagement. Expected improvement: Better rankings for target keywords and increased organic visibility.';
    } else if (title.includes('technical')) {
      return 'Track crawl efficiency, indexation rates, search console error reports, and overall site health scores. Expected improvement: Better search engine understanding and indexation of content.';
    }
    
    return 'Monitor overall SEO health score, search rankings, organic traffic, and user engagement metrics. Track improvements using Google Search Console and analytics tools.';
  }
  
  private getStrongestCategory(categoryScores: Record<string, number>): string {
    let maxScore = 0;
    let strongestCategory = 'Unknown';
    
    Object.entries(categoryScores).forEach(([key, score]) => {
      if (typeof score === 'number' && score > maxScore) {
        maxScore = score;
        strongestCategory = this.getCategoryDisplayName(key);
      }
    });
    
    return strongestCategory;
  }
  
  private getWeakestCategory(categoryScores: Record<string, number>): string {
    let minScore = 100;
    let weakestCategory = 'Unknown';
    
    Object.entries(categoryScores).forEach(([key, score]) => {
      if (typeof score === 'number' && score < minScore) {
        minScore = score;
        weakestCategory = this.getCategoryDisplayName(key);
      }
    });
    
    return weakestCategory;
  }
  
  private getCategoryDisplayName(key: string): string {
    const categoryNames: Record<string, string> = {
      metaTags: 'Meta Tags & Descriptions',
      pageSpeed: 'Page Loading Performance',
      contentOptimization: 'Content Optimization',
      technicalSEO: 'Technical SEO',
      performance: 'Overall Performance',
      accessibility: 'Accessibility Compliance',
      bestPractices: 'SEO Best Practices',
      seo: 'General SEO Factors'
    };
    
    return categoryNames[key] || key.replace(/([A-Z])/g, ' $1').trim();
  }
}