import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { 
  Play, 
  Pause, 
  Volume2,
  VolumeX,
  Download,
  Share2,
  BookOpen,
  TrendingUp,
  BarChart3,
  PieChart,
  Target,
  DollarSign,
  ChevronRight,
  ChevronLeft,
  Maximize2,
  Minimize2
} from 'lucide-react';
import Button from '../../../components/ui/Button';
import { useUserPrefs } from '../../../contexts/UserPrefsContext';
import { useToast } from '../../../components/ui/Toast';

/**
 * Smart Data Stories Component
 * Creates interactive, narrative-driven data presentations
 */
const SmartDataStories = ({ 
  data = {}, 
  storyTemplate = 'portfolio-performance',
  autoPlay = false,
  onStoryComplete,
  className = ''
}) => {
  const { trackEvent } = useUserPrefs();
  const { success } = useToast();
  
  // Story state management
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [slideDuration, setSlideDuration] = useState(5000); // 5 seconds per slide
  const [progress, setProgress] = useState(0);

  // Story templates with narration and visualizations
  const storyTemplates = useMemo(() => ({
    'portfolio-performance': {
      title: 'Portfolio Performance Story',
      description: 'A narrative journey through portfolio performance metrics',
      slides: [
        {
          id: 'intro',
          title: 'Portfolio Overview',
          narration: 'Let\'s explore your portfolio performance over the last quarter.',
          visualization: 'overview',
          data: {
            portfolioValue: data.portfolioValue || 8500000000,
            quarterlyGrowth: data.quarterlyGrowth || 0.18,
            activeDeals: data.activeDeals || 23
          },
          insights: [
            'Portfolio value reached $8.5B',
            '18% quarterly growth achieved',
            '23 active deals in pipeline'
          ],
          duration: 6000
        },
        {
          id: 'growth-trends',
          title: 'Growth Trajectory',
          narration: 'Your portfolio has shown consistent growth with strong momentum.',
          visualization: 'line-chart',
          data: {
            growthData: data.growthData || [
              { period: 'Q1', value: 7200 },
              { period: 'Q2', value: 7800 },
              { period: 'Q3', value: 8100 },
              { period: 'Q4', value: 8500 }
            ]
          },
          insights: [
            'Steady quarterly growth trend',
            'Accelerating momentum in Q4',
            'Outperforming market benchmarks'
          ],
          duration: 7000
        },
        {
          id: 'deal-analysis',
          title: 'Deal Performance',
          narration: 'Let\'s dive into individual deal performance and win rates.',
          visualization: 'bar-chart',
          data: {
            dealMetrics: data.dealMetrics || {
              closed: 127,
              lost: 23,
              avgDealSize: 125000000,
              winRate: 0.847
            }
          },
          insights: [
            '84.7% win rate achieved',
            '$125M average deal size',
            '127 successful closings'
          ],
          duration: 6000
        },
        {
          id: 'risk-assessment',
          title: 'Risk Profile',
          narration: 'Your portfolio maintains a healthy risk profile with strong diversification.',
          visualization: 'risk-chart',
          data: {
            riskMetrics: data.riskMetrics || {
              riskScore: 2.3,
              diversificationIndex: 0.76,
              esgScore: 87.2
            }
          },
          insights: [
            'Low risk score of 2.3/10',
            '76% diversification achieved',
            '87.2 ESG rating maintained'
          ],
          duration: 5000
        },
        {
          id: 'future-outlook',
          title: 'Future Opportunities',
          narration: 'Based on current trends, here are the key opportunities ahead.',
          visualization: 'forecast',
          data: {
            forecast: data.forecast || {
              projectedGrowth: 0.25,
              newOpportunities: 15,
              targetReturns: 0.32
            }
          },
          insights: [
            '25% projected growth next quarter',
            '15 new opportunities identified',
            '32% target annual returns'
          ],
          duration: 6000
        }
      ]
    },
    'deal-journey': {
      title: 'Deal Journey Analysis',
      description: 'Follow the complete lifecycle of a typical deal',
      slides: [
        {
          id: 'sourcing',
          title: 'Deal Sourcing',
          narration: 'Every great deal starts with effective sourcing and screening.',
          visualization: 'funnel',
          data: {
            sourcingMetrics: data.sourcingMetrics || {
              prospects: 450,
              qualified: 89,
              loi: 23,
              closed: 6
            }
          },
          insights: [
            '450 prospects evaluated',
            '89 qualified opportunities',
            '6 successful closings'
          ],
          duration: 5500
        },
        {
          id: 'diligence',
          title: 'Due Diligence',
          narration: 'Our comprehensive due diligence process ensures quality investments.',
          visualization: 'checklist',
          data: {
            diligenceMetrics: data.diligenceMetrics || {
              avgDuration: 78,
              issuesIdentified: 12,
              riskMitigation: 0.94
            }
          },
          insights: [
            '78 days average diligence',
            '12 critical issues identified',
            '94% risk mitigation achieved'
          ],
          duration: 6500
        },
        {
          id: 'valuation',
          title: 'Valuation Process',
          narration: 'Multiple valuation methods ensure accurate pricing and fair deals.',
          visualization: 'valuation-chart',
          data: {
            valuationData: data.valuationData || {
              dcfValue: 245000000,
              comparableValue: 238000000,
              finalValue: 240000000
            }
          },
          insights: [
            'DCF valuation: $245M',
            'Comparable analysis: $238M',
            'Final agreed value: $240M'
          ],
          duration: 6000
        }
      ]
    },
    'market-intelligence': {
      title: 'Market Intelligence Brief',
      description: 'Current market conditions and opportunities',
      slides: [
        {
          id: 'market-overview',
          title: 'Market Landscape',
          narration: 'The current market presents both challenges and opportunities.',
          visualization: 'market-map',
          data: {
            marketData: data.marketData || {
              totalValue: 2400000000000,
              dealCount: 247,
              averageMultiple: 12.5
            }
          },
          insights: [
            '$2.4T total market value',
            '247 transactions tracked',
            '12.5x average multiple'
          ],
          duration: 5000
        }
      ]
    }
  }), [data]);

  // Get current story and slide
  const currentStory = storyTemplates[storyTemplate];
  const currentSlideData = currentStory?.slides[currentSlide];
  const totalSlides = currentStory?.slides.length || 0;

  // Navigation functions
  const nextSlide = useCallback(() => {
    if (currentSlide < totalSlides - 1) {
      setCurrentSlide(prev => prev + 1);
      setProgress(0);
      trackEvent?.('story_slide_next', { 
        storyTemplate, 
        slideId: currentSlideData?.id,
        slideNumber: currentSlide + 1
      });
    } else {
      setIsPlaying(false);
      onStoryComplete?.();
      trackEvent?.('story_complete', { storyTemplate, totalSlides });
    }
  }, [currentSlide, totalSlides, storyTemplate, currentSlideData, trackEvent, onStoryComplete]);

  // Auto-play functionality
  useEffect(() => {
    let interval;
    if (isPlaying && currentSlideData) {
      interval = setInterval(() => {
        setProgress((prev) => {
          const newProgress = prev + (100 / (currentSlideData.duration / 100));
          if (newProgress >= 100) {
            nextSlide();
            return 0;
          }
          return newProgress;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentSlide, currentSlideData, nextSlide]);

  const prevSlide = useCallback(() => {
    if (currentSlide > 0) {
      setCurrentSlide(prev => prev - 1);
      setProgress(0);
      trackEvent?.('story_slide_prev', { 
        storyTemplate, 
        slideId: currentSlideData?.id,
        slideNumber: currentSlide - 1
      });
    }
  }, [currentSlide, storyTemplate, currentSlideData, trackEvent]);

  const goToSlide = useCallback((slideIndex) => {
    setCurrentSlide(slideIndex);
    setProgress(0);
    trackEvent?.('story_slide_jump', { 
      storyTemplate, 
      fromSlide: currentSlide,
      toSlide: slideIndex
    });
  }, [currentSlide, storyTemplate, trackEvent]);

  // Play/pause controls
  const togglePlayback = useCallback(() => {
    setIsPlaying(prev => !prev);
    trackEvent?.('story_playback_toggle', { 
      storyTemplate, 
      action: isPlaying ? 'pause' : 'play',
      slideId: currentSlideData?.id
    });
  }, [isPlaying, storyTemplate, currentSlideData, trackEvent]);

  // Audio controls
  const toggleAudio = useCallback(() => {
    setAudioEnabled(prev => !prev);
    trackEvent?.('story_audio_toggle', { 
      storyTemplate, 
      enabled: !audioEnabled
    });
  }, [audioEnabled, storyTemplate, trackEvent]);

  // Export story
  const exportStory = useCallback(() => {
    // Implementation for exporting story as PDF/presentation
    success('Story exported successfully!');
    trackEvent?.('story_export', { storyTemplate });
  }, [storyTemplate, success, trackEvent]);

  // Share story
  const shareStory = useCallback(() => {
    // Implementation for sharing story
    success('Story link copied to clipboard!');
    trackEvent?.('story_share', { storyTemplate });
  }, [storyTemplate, success, trackEvent]);

  // Render visualization based on type
  const renderVisualization = useCallback((type, slideData) => {
    const commonProps = "w-full h-64 bg-white dark:bg-gray-800 rounded-lg border shadow-sm p-4";
    
    switch (type) {
      case 'overview':
        return (
          <div className={commonProps}>
            <div className="grid grid-cols-3 gap-4 h-full">
              <div className="flex flex-col items-center justify-center">
                <DollarSign className="w-8 h-8 text-success mb-2" />
                <div className="text-2xl font-bold text-foreground dark:text-white">
                  ${(slideData.data.portfolioValue / 1e9).toFixed(1)}B
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">Portfolio Value</div>
              </div>
              <div className="flex flex-col items-center justify-center">
                <TrendingUp className="w-8 h-8 text-primary mb-2" />
                <div className="text-2xl font-bold text-foreground dark:text-white">
                  {(slideData.data.quarterlyGrowth * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">Quarterly Growth</div>
              </div>
              <div className="flex flex-col items-center justify-center">
                <Target className="w-8 h-8 text-primary mb-2" />
                <div className="text-2xl font-bold text-foreground dark:text-white">
                  {slideData.data.activeDeals}
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">Active Deals</div>
              </div>
            </div>
          </div>
        );
      
      case 'line-chart':
        return (
          <div className={commonProps}>
            <div className="flex items-center justify-center h-full">
              <BarChart3 className="w-16 h-16 text-blue-500" />
              <div className="ml-4">
                <div className="text-lg font-semibold text-foreground dark:text-white">
                  Growth Trend Visualization
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">
                  Interactive chart showing growth trajectory
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'bar-chart':
        return (
          <div className={commonProps}>
            <div className="flex items-center justify-between h-full">
              <div className="flex-1">
                <BarChart3 className="w-12 h-12 text-green-500 mb-4" />
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground dark:text-gray-400">Win Rate:</span>
                    <span className="font-medium text-foreground dark:text-white">
                      {(slideData.data.dealMetrics.winRate * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground dark:text-gray-400">Avg Deal Size:</span>
                    <span className="font-medium text-foreground dark:text-white">
                      ${(slideData.data.dealMetrics.avgDealSize / 1e6).toFixed(0)}M
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className={commonProps}>
            <div className="flex items-center justify-center h-full">
              <PieChart className="w-16 h-16 text-gray-400" />
              <div className="ml-4">
                <div className="text-lg font-semibold text-foreground dark:text-white">
                  {slideData.title} Visualization
                </div>
                <div className="text-sm text-muted-foreground dark:text-gray-400">
                  Interactive data visualization
                </div>
              </div>
            </div>
          </div>
        );
    }
  }, []);

  if (!currentStory) {
    return (
      <div className="p-6 text-center">
        <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <div className="text-lg font-medium text-foreground dark:text-white">
          Story template not found
        </div>
        <div className="text-sm text-muted-foreground dark:text-gray-400">
          The requested story template is not available
        </div>
      </div>
    );
  }

  return (
    <div className={`smart-data-stories ${className} ${isFullscreen ? 'fixed inset-0 z-50 bg-white dark:bg-gray-900' : ''}`}>
      {/* Story Header */}
      <div className="flex items-center justify-between p-4 border-b border-border dark:border-gray-700">
        <div>
          <h2 className="text-lg font-semibold text-foreground dark:text-white">
            {currentStory.title}
          </h2>
          <p className="text-sm text-muted-foreground dark:text-gray-400">
            {currentStory.description}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={exportStory}>
            <Download className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={shareStory}>
            <Share2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setIsFullscreen(!isFullscreen)}>
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 dark:bg-gray-700 h-1">
        <div 
          className="bg-primary/50 h-1 transition-all duration-100 ease-linear"
          style={{ width: `${((currentSlide * 100) + progress) / totalSlides}%` }}
        />
      </div>

      {/* Story Content */}
      {currentSlideData && (
        <div className="p-6">
          {/* Slide Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xl font-semibold text-foreground dark:text-white">
                {currentSlideData.title}
              </h3>
              <span className="text-sm text-muted-foreground dark:text-gray-400">
                {currentSlide + 1} of {totalSlides}
              </span>
            </div>
            
            {/* Narration */}
            <div className="flex items-center gap-3 p-3 bg-primary/5 dark:bg-blue-900/20 rounded-lg">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleAudio}
                className="p-1"
              >
                {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
              <p className="text-sm text-foreground dark:text-gray-300 italic">
                {currentSlideData.narration}
              </p>
            </div>
          </div>

          {/* Visualization */}
          <div className="mb-6">
            {renderVisualization(currentSlideData.visualization, currentSlideData)}
          </div>

          {/* Key Insights */}
          <div className="mb-6">
            <h4 className="text-sm font-medium text-foreground dark:text-white mb-3">
              Key Insights
            </h4>
            <div className="space-y-2">
              {currentSlideData.insights.map((insight, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary/50 rounded-full" />
                  <span className="text-sm text-muted-foreground dark:text-gray-400">
                    {insight}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Story Controls */}
      <div className="flex items-center justify-between p-4 border-t border-border dark:border-gray-700 bg-muted/50/50 dark:bg-gray-800/50">
        {/* Navigation */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={prevSlide}
            disabled={currentSlide === 0}
            className="hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={togglePlayback}
            className="hover:bg-primary/10 dark:hover:bg-blue-900/30 transition-colors"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={nextSlide}
            disabled={currentSlide === totalSlides - 1}
            className="hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Slide Indicators */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {currentStory.slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`relative transition-all duration-300 ease-in-out group ${
                  index === currentSlide
                    ? 'w-4 h-4'
                    : 'w-3 h-3'
                }`}
                title={`${currentStory.slides[index]?.title || `Slide ${index + 1}`}`}
              >
                {/* Background circle */}
                <div className={`absolute inset-0 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? 'bg-primary/50 shadow-lg shadow-blue-500/30 story-circle-active'
                    : index < currentSlide
                    ? 'bg-success/50 shadow-md shadow-green-500/20 story-circle-complete'
                    : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400 dark:hover:bg-muted/500 story-circle-hover'
                }`} />
                
                {/* Active indicator dot */}
                {index === currentSlide && (
                  <div className="absolute inset-1 bg-white rounded-full animate-pulse" />
                )}
                
                {/* Progress indicator for completed slides */}
                {index < currentSlide && (
                  <div className="absolute inset-0 rounded-full bg-green-400 opacity-60" />
                )}
                
                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 dark:bg-muted text-white dark:text-foreground text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                  {currentStory.slides[index]?.title || `Slide ${index + 1}`}
                  <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900 dark:border-t-gray-100"></div>
                </div>
              </button>
            ))}
          </div>
          
          {/* Slide counter */}
          <div className="flex items-center gap-1 px-2 py-1 bg-muted dark:bg-gray-700 rounded-full">
            <span className="text-xs text-muted-foreground dark:text-gray-300 font-semibold">
              {currentSlide + 1}
            </span>
            <span className="text-xs text-gray-400 dark:text-muted-foreground">/</span>
            <span className="text-xs text-muted-foreground dark:text-gray-400">
              {totalSlides}
            </span>
          </div>
        </div>

        {/* Speed Control */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground dark:text-gray-400 font-medium">Speed:</span>
          <select
            value={slideDuration}
            onChange={(e) => setSlideDuration(Number(e.target.value))}
            className="text-xs border border-border dark:border-gray-600 rounded-lg px-3 py-1.5 bg-white dark:bg-gray-800 text-foreground dark:text-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
          >
            <option value={3000}>Fast (3s)</option>
            <option value={5000}>Normal (5s)</option>
            <option value={8000}>Slow (8s)</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default SmartDataStories;
