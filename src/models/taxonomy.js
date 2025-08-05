/**
 * Versioned KPI & Risk Taxonomy (Phase 1)
 * Unifies analyzers/validators against shared categories and factors.
 * Categories: financial, market, legal, operational.
 * Each factor defines an id, label, weight (0-1), and description.
 */
const taxonomy = {
  version: "1.0.0",
  categories: {
    financial: {
      label: "Financial",
      weight: 0.25,
      factors: [
        { id: "revenue_growth", label: "Revenue Growth", weight: 0.25, description: "YoY and forward growth trajectory." },
        { id: "gross_margin", label: "Gross Margin", weight: 0.25, description: "Unit economics and margin stability." },
        { id: "cash_runway", label: "Cash Runway", weight: 0.25, description: "Liquidity and burn-rate sufficiency." },
        { id: "valuation_fit", label: "Valuation Fit", weight: 0.25, description: "Valuation vs. peers and fundamentals." }
      ]
    },
    market: {
      label: "Market",
      weight: 0.25,
      factors: [
        { id: "tam_sam_som", label: "TAM/SAM/SOM", weight: 0.25, description: "Addressable market and reachable share." },
        { id: "competition_intensity", label: "Competition Intensity", weight: 0.25, description: "Incumbents, disruptors, and moat." },
        { id: "demand_signals", label: "Demand Signals", weight: 0.25, description: "Pipeline, conversion, retention signals." },
        { id: "regulatory_outlook", label: "Regulatory Outlook", weight: 0.25, description: "Policy and compliance tail/headwinds." }
      ]
    },
    legal: {
      label: "Legal",
      weight: 0.25,
      factors: [
        { id: "ip_position", label: "IP Position", weight: 0.34, description: "IP ownership, filings, and risks." },
        { id: "contract_risk", label: "Contract Risk", weight: 0.33, description: "Key terms, MFN, indemnities, change-of-control." },
        { id: "litigation_exposure", label: "Litigation Exposure", weight: 0.33, description: "Open cases and contingent liabilities." }
      ]
    },
    operational: {
      label: "Operational",
      weight: 0.25,
      factors: [
        { id: "execution_capacity", label: "Execution Capacity", weight: 0.25, description: "Team strength and delivery velocity." },
        { id: "supply_chain", label: "Supply Chain", weight: 0.25, description: "Vendor dependency and resilience." },
        { id: "tech_scalability", label: "Tech Scalability", weight: 0.25, description: "Architecture, reliability, and cost." },
        { id: "security_compliance", label: "Security & Compliance", weight: 0.25, description: "Security posture and certifications." }
      ]
    }
  },
  // Normalization helpers for analyzers/validators to produce unified outputs
  contracts: {
    analyzerOutput: {
      // score: 0-100, confidence: 0-1, rationale: string, deltas: [{factorId, change, note}]
      required: ["category", "score", "confidence"],
      optional: ["rationale", "deltas", "nextActions"]
    },
    validatorOutput: {
      // status: "pass" | "warn" | "fail", notes, affectedFactors: [factorId]
      required: ["category", "status"],
      optional: ["notes", "affectedFactors"]
    }
  }
};

export default taxonomy;
