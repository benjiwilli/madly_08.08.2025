/* @jest-environment node */
import {
  computeDealScore,
  predictTimelineRisk,
  rankDashboardWidgets,
  rankQuickActions,
  suggestComparisons,
  generateDueDiligenceChecklist,
  calculateConfidenceScore,
  detectPatterns,
  advancedDealScoring,
  predictDealOutcome,
  generateActionableInsights,
  ensembleScoring,
  adaptiveModelUpdate,
  analyzeFeatureImportance,
  createMLHooks
} from "../ai-ml";

describe("ai-ml heuristics", () => {
  test("computeDealScore produces bounded score and sensible risk levels", () => {
    const low = computeDealScore({ growth: -10, margin: 5, churn: 18, budgetVariance: 25, stage: "prospect" });
    expect(low.score).toBeGreaterThanOrEqual(0);
    expect(low.score).toBeLessThanOrEqual(100);
    expect(["low", "medium", "high"]).toContain(low.riskLevel);

    const high = computeDealScore({ growth: 35, margin: 35, churn: 2, budgetVariance: 2, stage: "signed" });
    expect(high.score).toBeGreaterThanOrEqual(low.score);
    expect(["low", "medium", "high"]).toContain(high.riskLevel);
  });

  test("predictTimelineRisk increases with longer-than-benchmark stages", () => {
    const now = Date.now();
    const shortHist = [
      { stage: "diligence", enteredAt: now - 5 * 24 * 3600 * 1000, exitedAt: now - 2 * 24 * 3600 * 1000 },
      { stage: "negotiation", enteredAt: now - 2 * 24 * 3600 * 1000, exitedAt: now },
    ];
    const longHist = [
      { stage: "diligence", enteredAt: now - 30 * 24 * 3600 * 1000, exitedAt: now - 2 * 24 * 3600 * 1000 },
    ];

    const benchmarks = { diligence: 7, negotiation: 7 };
    const shortRisk = predictTimelineRisk(shortHist, benchmarks);
    const longRisk = predictTimelineRisk(longHist, benchmarks);

    const order = { low: 0, medium: 1, high: 2 };
    expect(order[longRisk.risk]).toBeGreaterThanOrEqual(order[shortRisk.risk]);
    expect(longRisk.expectedSlipDays).toBeGreaterThanOrEqual(0);
  });

  test("rankDashboardWidgets returns sorted list and stable shape", () => {
    const ranked = rankDashboardWidgets({
      catalog: [{ id: "a" }, { id: "b" }, { id: "c" }],
      signals: { events: [{ ts: Date.now(), type: "widget_interact", payload: { widgetId: "b" } }] },
      userRole: "analyst",
    });
    expect(Array.isArray(ranked)).toBe(true);
    expect(ranked.length).toBe(3);
    // ensure sorted desc
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].score).toBeGreaterThanOrEqual(ranked[i].score);
    }
  });

  test("rankQuickActions returns sorted list and stable shape", () => {
    const ranked = rankQuickActions({
      actions: [{ id: "x" }, { id: "y" }, { id: "z" }],
      usageStats: { x: 5, y: 1, z: 0 },
      context: { role: "analyst" },
    });
    expect(Array.isArray(ranked)).toBe(true);
    expect(ranked.length).toBe(3);
    for (let i = 1; i < ranked.length; i++) {
      expect(ranked[i - 1].score).toBeGreaterThanOrEqual(ranked[i].score);
    }
  });

  test("suggestComparisons prefers more similar vectors", () => {
    const deal = { id: "A", size: 20, growth: 10, margin: 25, churn: 5 };
    const candidates = [
      { id: "B", size: 20, growth: 10, margin: 25, churn: 5 }, // identical
      { id: "C", size: 5, growth: 50, margin: 10, churn: 20 }, // very different
    ];
    const res = suggestComparisons(deal, candidates);
    expect(res[0].dealId).toBe("B");
    expect(res[0].similarity).toBeGreaterThanOrEqual(res[1].similarity);
  });

  test("generateDueDiligenceChecklist adds context-driven items", () => {
    const list = generateDueDiligenceChecklist({ churn: 15, margin: 10 }, { accounting: true });
    const text = list.map((i) => i.item).join(" | ");
    expect(text).toMatch(/Cohort retention/i);
    expect(text).toMatch(/Unit economics/i);
    expect(text).toMatch(/Accounting policy/i);
  });
});

describe("Advanced AI/ML Functions", () => {
  describe("calculateConfidenceScore", () => {
    test("returns bounded confidence score with level", () => {
      const confidence = calculateConfidenceScore({}, {
        sampleSize: 100,
        dataQuality: 0.8,
        recency: 0.9,
        consistency: 0.7
      });
      
      expect(confidence.score).toBeGreaterThanOrEqual(0);
      expect(confidence.score).toBeLessThanOrEqual(1);
      expect(['low', 'medium', 'high']).toContain(confidence.level);
      expect(confidence.factors).toBeDefined();
      expect(confidence.factors.sampleSize).toBeDefined();
    });

    test("handles edge cases gracefully", () => {
      const emptyConfidence = calculateConfidenceScore({}, {});
      expect(emptyConfidence.score).toBeGreaterThanOrEqual(0);
      expect(emptyConfidence.level).toBe('low');
    });
  });

  describe("detectPatterns", () => {
    test("detects trends in data", () => {
      const increasingData = Array.from({ length: 10 }, (_, i) => ({ value: i * 2 }));
      const result = detectPatterns(increasingData);
      
      expect(result.patterns).toBeDefined();
      expect(result.confidence).toBeDefined();
      
      const trendPattern = result.patterns.find(p => p.type === 'trend');
      expect(trendPattern).toBeDefined();
      expect(trendPattern.direction).toBe('increasing');
      expect(trendPattern.strength).toBeGreaterThan(0.5);
    });

    test("detects outliers in data", () => {
      const dataWithOutliers = [
        { value: 10 }, { value: 12 }, { value: 11 }, 
        { value: 100 }, // outlier
        { value: 9 }, { value: 13 }, { value: 10 }
      ];
      const result = detectPatterns(dataWithOutliers);
      
      const outlierPattern = result.patterns.find(p => p.type === 'outliers');
      expect(outlierPattern).toBeDefined();
      expect(outlierPattern.count).toBeGreaterThan(0);
    });

    test("handles insufficient data gracefully", () => {
      const result = detectPatterns([{ value: 1 }]);
      expect(result.patterns).toEqual([]);
      expect(result.confidence.level).toBe('low');
    });
  });

  describe("advancedDealScoring", () => {
    test("provides comprehensive deal scoring", () => {
      const deal = {
        growth: 20,
        margin: 25,
        churn: 5,
        multiple: 2.5,
        competitivePosition: 0.8,
        marketShare: 0.15,
        regulatoryRisk: 0.1,
        technologyRisk: 0.05,
        marketRisk: 0.1,
        operationalRisk: 0.08
      };

      const marketData = { averageMultiple: 2.8 };
      const result = advancedDealScoring(deal, marketData);

      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.confidence).toBeDefined();
      expect(result.dimensions).toBeDefined();
      expect(result.riskFactors).toBeDefined();
      expect(result.breakdown).toBeDefined();
    });
  });

  describe("predictDealOutcome", () => {
    test("provides prediction with confidence", () => {
      const deal = { growth: 15, margin: 20, churn: 8 };
      const historicalDeals = Array.from({ length: 15 }, (_, i) => ({
        id: `deal_${i}`,
        growth: 10 + Math.random() * 20,
        margin: 15 + Math.random() * 15,
        churn: 5 + Math.random() * 10,
        outcome: Math.random() > 0.3 ? 'successful' : 'failed'
      }));

      const result = predictDealOutcome(deal, historicalDeals, {});

      expect(['likely_success', 'uncertain', 'likely_challenges', 'insufficient_data', 'no_similar_deals'])
        .toContain(result.prediction);
      expect(result.confidence).toBeDefined();
      
      expect(result.probability).toBeDefined();
      expect(result.probability).toBeGreaterThanOrEqual(0);
      expect(result.probability).toBeLessThanOrEqual(1);
    });
  });

  describe("generateActionableInsights", () => {
    test("generates relevant insights based on deal data", () => {
      const dealData = {
        growth: 5, // low growth
        margin: 10, // low margin
        churn: 15, // high churn
        performanceHistory: [
          { value: 100 }, { value: 95 }, { value: 90 }, { value: 85 } // declining
        ]
      };

      const result = generateActionableInsights(dealData, {});

      expect(result.insights).toBeDefined();
      expect(Array.isArray(result.insights)).toBe(true);
      expect(result.summary).toBeDefined();
      expect(result.summary.totalInsights).toBeGreaterThanOrEqual(0);
      
      // Should have insights for low performance
      const hasRiskInsights = result.insights.some(i => i.type === 'risk');
      expect(hasRiskInsights).toBe(true);
    });
  });

  describe("ensembleScoring", () => {
    test("combines multiple model predictions", () => {
      const deal = { growth: 20, margin: 25, churn: 5 };
      const mockModels = [
        { predict: () => ({ score: 75, confidence: { score: 0.8 } }) },
        { predict: () => ({ score: 80, confidence: { score: 0.7 } }) },
        { predict: () => ({ score: 70, confidence: { score: 0.9 } }) }
      ];

      const result = ensembleScoring(deal, mockModels, {});

      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
      expect(result.confidence).toBeDefined();
      expect(result.confidenceInterval).toBeDefined();
      expect(result.modelCount).toBe(3);
      expect(result.agreement).toBeGreaterThanOrEqual(0);
      expect(result.individualPredictions).toHaveLength(3);
    });

    test("falls back to single model when no models provided", () => {
      const deal = { growth: 20, margin: 25, churn: 5 };
      const result = ensembleScoring(deal, [], {});

      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });
  });

  describe("adaptiveModelUpdate", () => {
    test("updates model state based on outcomes", () => {
      const initialState = {
        version: 1,
        accuracy: 0.7,
        trainingCount: 50
      };

      const newData = { growth: 20, margin: 25 };
      const outcome = 0.8; // successful outcome

      const updatedState = adaptiveModelUpdate(initialState, newData, outcome);

      expect(updatedState.version).toBe(1);
      expect(updatedState.trainingCount).toBe(51);
      expect(updatedState.lastUpdated).toBeDefined();
      expect(updatedState.accuracy).toBeGreaterThanOrEqual(0);
      expect(updatedState.accuracy).toBeLessThanOrEqual(1);
    });
  });

  describe("analyzeFeatureImportance", () => {
    test("calculates feature importance from data", () => {
      const data = Array.from({ length: 20 }, (_, i) => ({
        growth: 10 + i * 2,
        margin: 15 + i * 1.5,
        churn: 10 - i * 0.5,
        size: 1000 + i * 100,
        multiple: 2 + i * 0.1
      }));

      const outcomes = data.map(d => d.growth > 25 ? 1 : 0);
      const result = analyzeFeatureImportance(data, outcomes);

      expect(result.importance).toBeDefined();
      expect(result.confidence).toBeDefined();
      
      Object.keys(result.importance).forEach(feature => {
        expect(result.importance[feature].correlation).toBeGreaterThanOrEqual(-1);
        expect(result.importance[feature].correlation).toBeLessThanOrEqual(1);
        expect(result.importance[feature].importance).toBeGreaterThanOrEqual(0);
        expect(['positive', 'negative']).toContain(result.importance[feature].direction);
      });
    });
  });

  describe("createMLHooks", () => {
    test("creates ML hooks infrastructure", () => {
      const hooks = createMLHooks();

      expect(hooks.modelRegistry).toBeDefined();
      expect(hooks.extractFeatures).toBeDefined();
      expect(hooks.performanceMetrics).toBeDefined();
      expect(hooks.experimentFramework).toBeDefined();

      // Test feature extraction
      const testData = {
        growth: 20,
        margin: 25,
        churn: 5,
        stage: 'diligence',
        lastUpdated: Date.now()
      };

      const features = hooks.extractFeatures(testData);
      expect(features.growth).toBe(20);
      expect(features.stage_diligence).toBe(1);
      expect(features.stage_prospect).toBe(0);
      expect(features.recency).toBeDefined();
    });

    test("experiment framework works correctly", () => {
      const hooks = createMLHooks();
      const experimentId = 'test_experiment';
      
      hooks.experimentFramework.activeExperiments.set(experimentId, {
        treatmentPercent: 50
      });

      const userId1 = 'user_123';
      const userId2 = 'user_456';
      
      const treatment1 = hooks.experimentFramework.shouldUseTreatment(experimentId, userId1);
      const treatment2 = hooks.experimentFramework.shouldUseTreatment(experimentId, userId2);
      
      expect(typeof treatment1).toBe('boolean');
      expect(typeof treatment2).toBe('boolean');
      
      // Same user should get consistent assignment
      const treatment1Again = hooks.experimentFramework.shouldUseTreatment(experimentId, userId1);
      expect(treatment1Again).toBe(treatment1);
    });
  });
});
