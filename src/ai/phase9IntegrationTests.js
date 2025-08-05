/**
 * Phase 9 Integration Tests
 * Tests for AI integration with existing workflow and multi-tenant systems
 * Validates seamless operation between Phase 9 AI capabilities and existing infrastructure
 */

import { multiTenantDB } from '../services/multiTenantDatabase.js';
import { aiWorkflowIntegration } from './aiWorkflowIntegration.js';
import { autonomousDealIntelligence } from './autonomousDealIntelligence.js';
import { competitiveIntelligencePlatform } from './competitiveIntelligence.js';
import { personalizationEngine } from './personalizationEngine.js';

class Phase9IntegrationTests {
  constructor() {
    this.testResults = [];
    this.testTenantId = 'test-tenant-phase9-' + Date.now();
    this.testUserId = 'test-user-phase9-' + Date.now();
  }

  // =============================================================================
  // INTEGRATION TEST SUITE
  // =============================================================================

  /**
   * Run complete Phase 9 integration test suite
   */
  async runIntegrationTests() {
    console.log('🚀 Starting Phase 9 Integration Tests...');
    
    try {
      // Setup test environment
      await this.setupTestEnvironment();
      
      // Test AI-Workflow Integration
      await this.testAIWorkflowIntegration();
      
      // Test Multi-Tenant AI Configuration
      await this.testMultiTenantAIConfiguration();
      
      // Test Deal Intelligence Integration
      await this.testDealIntelligenceIntegration();
      
      // Test Competitive Intelligence Integration
      await this.testCompetitiveIntelligenceIntegration();
      
      // Test Personalization Integration
      await this.testPersonalizationIntegration();
      
      // Test Workflow Enhancement Pipeline
      await this.testWorkflowEnhancementPipeline();
      
      // Test AI Optimization Integration
      await this.testAIOptimizationIntegration();
      
      // Cleanup test environment
      await this.cleanupTestEnvironment();
      
      // Generate test report
      const report = this.generateTestReport();
      console.log('✅ Phase 9 Integration Tests Completed');
      
      return report;
    } catch (error) {
      console.error('❌ Phase 9 Integration Tests Failed:', error);
      throw error;
    }
  }

  /**
   * Setup test environment with mock data
   */
  async setupTestEnvironment() {
    try {
      // Initialize test tenant
      await multiTenantDB.setTenantContext(this.testTenantId);
      
      // Create test tenant configuration
      await aiWorkflowIntegration.configureTenantAI(this.testTenantId, {
        aiServicesEnabled: {
          autonomousDeals: true,
          competitiveIntelligence: true,
          personalization: true,
          mlInfrastructure: true
        },
        workflowEnhancementsEnabled: {
          dealIntelligence: true,
          competitiveInsights: true,
          personalizedWorkflows: true,
          aiOptimization: true
        },
        aiSettings: {
          confidenceThreshold: 0.8,
          autoApplyRecommendations: false,
          enableRealTimeInsights: true,
          enablePredictiveAnalytics: true
        }
      });
      
      this.addTestResult('setup', 'Test environment setup', true);
    } catch (error) {
      this.addTestResult('setup', 'Test environment setup', false, error.message);
      throw error;
    }
  }

  /**
   * Test AI-Workflow Integration core functionality
   */
  async testAIWorkflowIntegration() {
    try {
      // Test initialization
      const integrationStatus = await aiWorkflowIntegration.getIntegrationStatus(this.testTenantId);
      const initializationSuccess = integrationStatus.status === 'active';
      
      this.addTestResult('ai_workflow_integration', 'AI-Workflow integration initialization', initializationSuccess);
      
      // Test configuration retrieval
      const configValid = integrationStatus.services &&
                         integrationStatus.workflowEnhancements &&
                         integrationStatus.settings;
      
      this.addTestResult('ai_workflow_integration', 'Configuration retrieval', configValid);
      
    } catch (error) {
      this.addTestResult('ai_workflow_integration', 'AI-Workflow integration', false, error.message);
    }
  }

  /**
   * Test multi-tenant AI configuration
   */
  async testMultiTenantAIConfiguration() {
    try {
      // Test tenant isolation
      const tenant1Config = await aiWorkflowIntegration.getIntegrationStatus(this.testTenantId);
      const tenant2Id = 'test-tenant-2-' + Date.now();
      
      // Configure second tenant with different settings
      await aiWorkflowIntegration.configureTenantAI(tenant2Id, {
        aiServicesEnabled: {
          autonomousDeals: false,
          competitiveIntelligence: true,
          personalization: false,
          mlInfrastructure: true
        }
      });
      
      const tenant2Config = await aiWorkflowIntegration.getIntegrationStatus(tenant2Id);
      
      // Verify isolation
      const isolationSuccess = tenant1Config.services.autonomousDeals !== tenant2Config.services.autonomousDeals;
      
      this.addTestResult('multi_tenant_ai', 'Tenant configuration isolation', isolationSuccess);
      
      // Test configuration updates
      const updatedConfig = await aiWorkflowIntegration.updateIntegrationConfig(this.testTenantId, {
        aiSettings: { confidenceThreshold: 0.9 }
      });
      
      const updateSuccess = updatedConfig.aiSettings.confidenceThreshold === 0.9;
      this.addTestResult('multi_tenant_ai', 'Configuration updates', updateSuccess);
      
    } catch (error) {
      this.addTestResult('multi_tenant_ai', 'Multi-tenant AI configuration', false, error.message);
    }
  }

  /**
   * Test Deal Intelligence integration with workflows
   */
  async testDealIntelligenceIntegration() {
    try {
      // Create mock workflow data
      const mockWorkflow = {
        id: 'test-workflow-' + Date.now(),
        name: 'Test Deal Workflow',
        steps: [
          { id: 'step1', name: 'Initial Analysis', type: 'analysis' },
          { id: 'step2', name: 'Due Diligence', type: 'due_diligence' },
          { id: 'step3', name: 'Decision', type: 'decision' }
        ]
      };
      
      // Create mock deal data
      const mockDealData = {
        companyName: 'Test Company',
        industry: 'technology',
        revenue: 10000000,
        ebitda: 2000000,
        geography: 'US'
      };
      
      // Test deal intelligence enhancement
      const enhancedWorkflow = await aiWorkflowIntegration.enhanceWorkflowWithDealIntelligence(
        this.testTenantId,
        mockWorkflow,
        mockDealData
      );
      
      // Verify enhancement
      const enhancementSuccess = enhancedWorkflow.aiEnhancements &&
                               enhancedWorkflow.intelligentTasks &&
                               enhancedWorkflow.predictiveInsights;
      
      this.addTestResult('deal_intelligence', 'Deal intelligence workflow enhancement', enhancementSuccess);
      
      // Test AI recommendations generation
      const hasRecommendations = enhancedWorkflow.aiEnhancements.recommendedActions &&
                                Array.isArray(enhancedWorkflow.aiEnhancements.recommendedActions);
      
      this.addTestResult('deal_intelligence', 'AI recommendations generation', hasRecommendations);
      
    } catch (error) {
      this.addTestResult('deal_intelligence', 'Deal intelligence integration', false, error.message);
    }
  }

  /**
   * Test Competitive Intelligence integration
   */
  async testCompetitiveIntelligenceIntegration() {
    try {
      // Create mock workflow data
      const mockWorkflow = {
        id: 'test-competitive-workflow-' + Date.now(),
        name: 'Competitive Analysis Workflow',
        steps: []
      };
      
      // Test competitive intelligence addition
      const enhancedWorkflow = await aiWorkflowIntegration.addCompetitiveIntelligence(
        this.testTenantId,
        mockWorkflow,
        'technology'
      );
      
      // Verify competitive context addition
      const competitiveContextSuccess = enhancedWorkflow.competitiveContext &&
                                      enhancedWorkflow.competitiveContext.marketPosition &&
                                      enhancedWorkflow.competitiveAlerts;
      
      this.addTestResult('competitive_intelligence', 'Competitive intelligence workflow integration', competitiveContextSuccess);
      
      // Test competitive alerts generation
      const hasAlerts = Array.isArray(enhancedWorkflow.competitiveAlerts);
      
      this.addTestResult('competitive_intelligence', 'Competitive alerts generation', hasAlerts);
      
    } catch (error) {
      this.addTestResult('competitive_intelligence', 'Competitive intelligence integration', false, error.message);
    }
  }

  /**
   * Test Personalization Engine integration
   */
  async testPersonalizationIntegration() {
    try {
      // Create mock workflow data
      const mockWorkflow = {
        id: 'test-personalization-workflow-' + Date.now(),
        name: 'Personalized Workflow',
        steps: [],
        userId: this.testUserId
      };
      
      // Test workflow personalization
      const personalizedWorkflow = await aiWorkflowIntegration.personalizeWorkflow(
        this.testTenantId,
        this.testUserId,
        mockWorkflow
      );
      
      // Verify personalization
      const personalizationSuccess = personalizedWorkflow.personalization &&
                                   personalizedWorkflow.personalization.optimizedSteps &&
                                   personalizedWorkflow.adaptiveElements;
      
      this.addTestResult('personalization', 'Workflow personalization', personalizationSuccess);
      
      // Test adaptive elements generation
      const hasAdaptiveElements = personalizedWorkflow.adaptiveElements &&
                                personalizedWorkflow.adaptiveElements.adaptiveNavigation;
      
      this.addTestResult('personalization', 'Adaptive elements generation', hasAdaptiveElements);
      
    } catch (error) {
      this.addTestResult('personalization', 'Personalization integration', false, error.message);
    }
  }

  /**
   * Test complete workflow enhancement pipeline
   */
  async testWorkflowEnhancementPipeline() {
    try {
      // Create comprehensive workflow test
      const mockWorkflow = {
        id: 'test-pipeline-workflow-' + Date.now(),
        name: 'Complete Enhancement Pipeline Test',
        steps: [
          { id: 'analysis', name: 'Market Analysis', type: 'analysis' },
          { id: 'evaluation', name: 'Deal Evaluation', type: 'evaluation' },
          { id: 'decision', name: 'Investment Decision', type: 'decision' }
        ]
      };
      
      const mockDealData = {
        companyName: 'Pipeline Test Company',
        industry: 'fintech',
        revenue: 25000000,
        ebitda: 5000000,
        geography: 'US'
      };
      
      // Apply all enhancements in sequence
      let enhancedWorkflow = await aiWorkflowIntegration.enhanceWorkflowWithDealIntelligence(
        this.testTenantId,
        mockWorkflow,
        mockDealData
      );
      
      enhancedWorkflow = await aiWorkflowIntegration.addCompetitiveIntelligence(
        this.testTenantId,
        enhancedWorkflow,
        'fintech'
      );
      
      enhancedWorkflow = await aiWorkflowIntegration.personalizeWorkflow(
        this.testTenantId,
        this.testUserId,
        enhancedWorkflow
      );
      
      // Verify complete enhancement
      const pipelineSuccess = enhancedWorkflow.aiEnhancements &&
                            enhancedWorkflow.competitiveContext &&
                            enhancedWorkflow.personalization;
      
      this.addTestResult('workflow_pipeline', 'Complete enhancement pipeline', pipelineSuccess);
      
      // Test recommendations compilation
      const recommendations = await aiWorkflowIntegration.getWorkflowRecommendations(
        this.testTenantId,
        {
          dealData: mockDealData,
          industry: 'fintech',
          userId: this.testUserId,
          workflowHistory: []
        }
      );
      
      const recommendationsSuccess = recommendations.dealIntelligence !== null;
      
      this.addTestResult('workflow_pipeline', 'Recommendations compilation', recommendationsSuccess);
      
    } catch (error) {
      this.addTestResult('workflow_pipeline', 'Workflow enhancement pipeline', false, error.message);
    }
  }

  /**
   * Test AI optimization integration
   */
  async testAIOptimizationIntegration() {
    try {
      // Create mock workflow with execution history
      const mockWorkflow = {
        id: 'test-optimization-workflow-' + Date.now(),
        name: 'Optimization Test Workflow',
        steps: [
          { id: 'step1', name: 'Data Collection', estimatedTime: 60 },
          { id: 'step2', name: 'Analysis', estimatedTime: 120 },
          { id: 'step3', name: 'Reporting', estimatedTime: 30 }
        ]
      };
      
      const mockExecutionHistory = [
        { workflowId: mockWorkflow.id, actualTime: 180, completedSteps: 2, efficiency: 0.8 },
        { workflowId: mockWorkflow.id, actualTime: 220, completedSteps: 3, efficiency: 0.7 },
        { workflowId: mockWorkflow.id, actualTime: 195, completedSteps: 3, efficiency: 0.9 }
      ];
      
      // Test optimization
      const optimizedWorkflow = await aiWorkflowIntegration.optimizeWorkflowPerformance(
        this.testTenantId,
        mockWorkflow,
        mockExecutionHistory
      );
      
      // Verify optimization (should have suggestions since autoApply is false by default)
      const optimizationSuccess = optimizedWorkflow.aiSuggestions &&
                                 optimizedWorkflow.aiSuggestions.performance;
      
      this.addTestResult('ai_optimization', 'Workflow optimization', optimizationSuccess);
      
    } catch (error) {
      this.addTestResult('ai_optimization', 'AI optimization integration', false, error.message);
    }
  }

  /**
   * Cleanup test environment
   */
  async cleanupTestEnvironment() {
    try {
      // Remove test data
      await multiTenantDB.setTenantContext(this.testTenantId);
      await multiTenantDB.query('DELETE FROM ai_configurations WHERE tenant_id = ?', [this.testTenantId]);
      
      this.addTestResult('cleanup', 'Test environment cleanup', true);
    } catch (error) {
      this.addTestResult('cleanup', 'Test environment cleanup', false, error.message);
    }
  }

  // =============================================================================
  // TEST UTILITIES
  // =============================================================================

  /**
   * Add test result to collection
   */
  addTestResult(category, testName, success, error = null) {
    this.testResults.push({
      category: category,
      testName: testName,
      success: success,
      error: error,
      timestamp: new Date().toISOString()
    });
    
    const status = success ? '✅' : '❌';
    console.log(`${status} ${category}: ${testName}${error ? ` - ${error}` : ''}`);
  }

  /**
   * Generate comprehensive test report
   */
  generateTestReport() {
    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(r => r.success).length;
    const failedTests = totalTests - passedTests;
    const successRate = (passedTests / totalTests) * 100;

    const report = {
      summary: {
        totalTests: totalTests,
        passedTests: passedTests,
        failedTests: failedTests,
        successRate: successRate.toFixed(2) + '%'
      },
      categoryResults: this.generateCategoryResults(),
      detailedResults: this.testResults,
      timestamp: new Date().toISOString()
    };

    // Log summary
    console.log('\n📊 Phase 9 Integration Test Report:');
    console.log(`Total Tests: ${totalTests}`);
    console.log(`Passed: ${passedTests}`);
    console.log(`Failed: ${failedTests}`);
    console.log(`Success Rate: ${report.summary.successRate}`);

    if (failedTests > 0) {
      console.log('\n❌ Failed Tests:');
      this.testResults
        .filter(r => !r.success)
        .forEach(r => console.log(`  - ${r.category}: ${r.testName} - ${r.error}`));
    }

    return report;
  }

  /**
   * Generate category-wise test results
   */
  generateCategoryResults() {
    const categories = {};
    
    this.testResults.forEach(result => {
      if (!categories[result.category]) {
        categories[result.category] = {
          total: 0,
          passed: 0,
          failed: 0
        };
      }
      
      categories[result.category].total++;
      if (result.success) {
        categories[result.category].passed++;
      } else {
        categories[result.category].failed++;
      }
    });

    // Calculate success rates
    Object.keys(categories).forEach(category => {
      const cat = categories[category];
      cat.successRate = ((cat.passed / cat.total) * 100).toFixed(2) + '%';
    });

    return categories;
  }

  /**
   * Run quick smoke tests for Phase 9 integration
   */
  async runSmokeTests() {
    console.log('🔥 Running Phase 9 Smoke Tests...');
    
    try {
      // Test basic AI service availability
      const aiServicesAvailable = {
        autonomousDeals: await this.testServiceAvailability(autonomousDealIntelligence),
        competitiveIntelligence: await this.testServiceAvailability(competitiveIntelligencePlatform),
        personalization: await this.testServiceAvailability(personalizationEngine),
        integration: await this.testServiceAvailability(aiWorkflowIntegration)
      };

      const allServicesAvailable = Object.values(aiServicesAvailable).every(available => available);
      
      console.log(`✅ AI Services Availability: ${allServicesAvailable ? 'PASS' : 'FAIL'}`);
      console.log(`  - Autonomous Deals: ${aiServicesAvailable.autonomousDeals ? 'OK' : 'FAIL'}`);
      console.log(`  - Competitive Intelligence: ${aiServicesAvailable.competitiveIntelligence ? 'OK' : 'FAIL'}`);
      console.log(`  - Personalization: ${aiServicesAvailable.personalization ? 'OK' : 'FAIL'}`);
      console.log(`  - Integration: ${aiServicesAvailable.integration ? 'OK' : 'FAIL'}`);

      return {
        passed: allServicesAvailable,
        services: aiServicesAvailable,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ Smoke tests failed:', error);
      return {
        passed: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Test if a service is available and responsive
   */
  async testServiceAvailability(service) {
    try {
      return service && typeof service === 'object';
    } catch (error) {
      return false;
    }
  }
}

// Export for testing
export const phase9IntegrationTests = new Phase9IntegrationTests();
export default Phase9IntegrationTests;
