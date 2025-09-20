import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { SEOIssue } from '../types';

// Register Chart.js components
Chart.register(...registerables);

export class ChartGenerator {
  /**
   * Create a health score circular chart as base64 image
   */
  static async createHealthScoreChart(score: number): Promise<string> {
    const canvas = document.createElement('canvas');
    canvas.width = 300;
    canvas.height = 300;
    
    const ctx = canvas.getContext('2d')!;
    
    // Create circular progress chart
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 80;
    const lineWidth = 12;
    
    // Background circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    
    // Progress arc
    const progressAngle = (score / 100) * 2 * Math.PI;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, -Math.PI / 2, -Math.PI / 2 + progressAngle);
    ctx.strokeStyle = this.getScoreColor(score);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.stroke();
    
    // Score text
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 32px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(score.toString(), centerX, centerY - 5);
    
    ctx.font = '14px Arial';
    ctx.fillText('Score', centerX, centerY + 25);
    
    return canvas.toDataURL('image/png');
  }
  
  /**
   * Create issues distribution pie chart
   */
  static async createIssuesChart(issues: SEOIssue[]): Promise<string> {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 300;
    
    // Count issues by severity
    const severityCounts = {
      Critical: issues.filter(i => i.severity.toLowerCase() === 'critical').length,
      High: issues.filter(i => i.severity.toLowerCase() === 'high').length,
      Warning: issues.filter(i => i.severity.toLowerCase() === 'warning').length,
      Info: issues.filter(i => i.severity.toLowerCase() === 'info').length
    };
    
    // Filter out zero counts
    const data = Object.entries(severityCounts)
      .filter(([_, count]) => count > 0)
      .map(([label, count]) => ({ label, count }));
    
    if (data.length === 0) {
      // Return empty chart placeholder
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#f3f4f6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6b7280';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('No issues found', canvas.width / 2, canvas.height / 2);
      return canvas.toDataURL('image/png');
    }
    
    const config: ChartConfiguration = {
      type: 'pie',
      data: {
        labels: data.map(d => d.label),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: [
            '#dc2626', // Critical - Red
            '#ea580c', // High - Orange  
            '#d97706', // Warning - Yellow
            '#2563eb'  // Info - Blue
          ]
        }]
      },
      options: {
        responsive: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: { size: 12 },
              padding: 20
            }
          },
          title: {
            display: true,
            text: 'Issues by Severity',
            font: { size: 16, weight: 'bold' },
            padding: 20
          }
        }
      }
    };
    
    const chart = new Chart(canvas.getContext('2d')!, config);
    
    // Wait for chart to render
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const imageData = canvas.toDataURL('image/png');
    chart.destroy();
    
    return imageData;
  }
  
  /**
   * Create category scores bar chart
   */
  static async createCategoryChart(categoryScores: Record<string, number>): Promise<string> {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 400;
      
      // Filter and prepare data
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
      
      const data = Object.entries(categoryScores)
        .filter(([_, score]) => typeof score === 'number' && score > 0)
        .map(([key, score]) => ({
          label: categoryNames[key] || key.replace(/([A-Z])/g, ' $1').trim(),
          score: score as number
        }));
      
      if (data.length === 0) {
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#f3f4f6';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#6b7280';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('No category data available', canvas.width / 2, canvas.height / 2);
        return canvas.toDataURL('image/png');
      }
      
      const config: ChartConfiguration = {
        type: 'bar',
        data: {
          labels: data.map(d => d.label),
          datasets: [{
            data: data.map(d => d.score),
            backgroundColor: data.map(d => this.getScoreColor(d.score)),
            borderColor: data.map(d => this.getScoreColor(d.score)),
            borderWidth: 1
          }]
        },
        options: {
          responsive: false,
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                font: { size: 10 }
              }
            },
            x: {
              ticks: {
                font: { size: 10 },
                maxRotation: 45
              }
            }
          },
          plugins: {
            legend: { display: false },
            title: {
              display: true,
              text: 'SEO Category Scores',
              font: { size: 16, weight: 'bold' },
              padding: 20
            }
          }
        }
      };
      
      const chart = new Chart(canvas.getContext('2d')!, config);
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const imageData = canvas.toDataURL('image/png');
      chart.destroy();
      
      return imageData;
      
    } catch (error) {
      console.error('Error creating category chart:', error);
      return this.createFallbackChart('Category Scores', 600, 400);
    }
  }
  
  /**
   * Create fallback chart when Chart.js fails
   */
  private static createFallbackChart(title: string, width: number, height: number): string {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    
    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);
    
    // Border
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, width, height);
    
    // Title
    ctx.fillStyle = '#1f2937';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(title, width / 2, 30);
    
    // Message
    ctx.font = '14px Arial';
    ctx.fillStyle = '#6b7280';
    ctx.fillText('Chart will be generated with actual data', width / 2, height / 2);
    
    return canvas.toDataURL('image/png');
  }
  
  /**
   * Get color based on score value
   */
  private static getScoreColor(score: number): string {
    if (score >= 80) return '#059669'; // Green
    if (score >= 60) return '#d97706'; // Orange
    return '#dc2626'; // Red
  }
}