// mad lab - Default Financial Case Study Data
// This data represents a comprehensive valuation and P&L analysis for a target clinic company

export const cppFinancialData = {
  // Cover Sheet - Basic company and contact information
  cover: {
    title: "CPP Second Round - MA&I Analyst - Case Workbook",
    subtitle: "Target Company P&L",
    caseNumber: "45866",
    contacts: {
      primary: {
        name: "Sean Walsh",
        email: "Swalsh@CPPclinics.com",
        phone: "(403) 804-8031"
      },
      secondary: {
        name: "Lukas Sutherland", 
        email: "Lsutherland@cppclinics.com",
        phone: "(438) 493-0800"
      }
    }
  },

  // Valuation & Offer Analysis
  valuation: {
    // Key Valuation Metrics
    adjustedEBITDA: 687.626, // $000s
    ebitdaMultiple: 7.0,
    impliedClinicValuation: 4813.384, // $000s (EV)
    
    // Proceeds Structure
    cashProceeds: {
      percentage: 0.7, // 70%
      amount: 3369.369 // $000s
    },
    equityProceeds: {
      percentage: 0.3, // 30%
      amount: 1444.015 // $000s
    },

    // Sensitivity Analysis - Blended Rate Impact
    sensitivityAnalysis: [
      { rate: 0.08, impliedGrossDebt: 2435.15, equityValue: 2378.234, cash: 1664.764, rollover: 713.470 },
      { rate: 0.09, impliedGrossDebt: 2164.58, equityValue: 2648.806, cash: 1854.164, rollover: 794.642 },
      { rate: 0.10, impliedGrossDebt: 1948.12, equityValue: 2865.264, cash: 2005.685, rollover: 859.579 },
      { rate: 0.11, impliedGrossDebt: 1771.02, equityValue: 3042.366, cash: 2129.656, rollover: 912.710 },
      { rate: 0.12, impliedGrossDebt: 1623.43, equityValue: 3189.951, cash: 2232.966, rollover: 956.985 }
    ],

    // Capital Bridge (including net debt)
    capitalBridge: {
      blendedRate: 0.10, // 10%
      interestExpense: 194.812, // $000s
      impliedNetDebt: 1948.12, // $000s
      debtLikeItems: 0,
      cashLikeAssets: 0,
      nwcTrueUp: 0,
      transactionFees: 0,
      equityValue: 2865.264 // $000s
    },

    // Assumptions and Rationale
    assumptions: [
      "Price off normalized earnings - anchor value on Adjusted 2024 EBITDA from P&L",
      "Market-clean EV construction - EV = EBITDA × Multiple (base 7.0×, sensitize 5–8×)",
      "Implied Net Debt until QoE - estimate Net Debt = Interest ÷ Blended Rate (base 10%, sensitize 8–12%)",
      "Explicit EV to equity bridge - EV − Net Debt − debt-like + cash-like ± NWC − fees = Equity Value",
      "Proceeds split on Equity Value (not EV) - 70% cash / 30% rollover off Equity Value",
      "Rate sensitivity - higher assumed debt rate ⇒ lower implied net debt ⇒ higher equity",
      "Robust Linkages and Labelling - proceeds base cells reference bridge equity, no hardcodes"
    ]
  },

  // P&L - Target Company Financials
  pnl: {
    // Revenue by Service Line ($000s)
    revenue: {
      energyDevices: 245.837,
      injectables: 930.041,
      wellness: 763.795,
      weightloss: 718.374,
      retailSales: 334.977,
      surgery: 733.078,
      total: 3726.101
    },

    // Cost of Goods Sold ($000s)
    cogs: {
      energyDeviceSupplies: 23.734,
      injectables: 277.831,
      wellness: 268.779,
      weightloss: 266.704,
      retailProducts: 129.703,
      surgicalSupplies: 136.353,
      total: 1103.103
    },

    // Gross Profit
    grossProfit: 2622.998, // $000s

    // Salaries & Benefits ($000s)
    salariesAndBenefits: {
      employeeBenefits: 31.428,
      payroll: 967.000,
      payrollTaxes: 41.194,
      total: 1039.622
    },

    // Operating Expenses ($000s)
    operatingExpenses: {
      marketing: 372.610, // Normalized to 10% of revenue
      automobile: 21.758,
      creditCardCharges: 92.780,
      donations: 1.250,
      computerTelephoneUtilities: 92.407,
      depreciation: 135.384,
      duesSubscriptions: 41.732,
      education: 24.632,
      equipmentRental: 0.000,
      insurance: 46.204,
      interestExpense: 194.812,
      travelMealsEntertainment: 11.667,
      rent: 211.252,
      officeExpenses: 78.248,
      professionalFees: 37.261,
      repairsMaintenance: 44.713,
      localTax: 37.261,
      stateTax: 81.974,
      total: 1525.946
    },

    // Operating Income
    operatingIncome: 57.430, // $000s

    // Adjustments
    adjustments: {
      ownerCompensationAddback: 300.000, // $000s
      adjustedOperatingIncome: 357.430, // $000s
      adjustedEBITDA: 687.626 // $000s (includes depreciation and interest addback)
    },

    // Other Income/Expense
    otherIncome: {
      gainOnAssetSale: 0.000, // Set to 0 for adjusted (non-recurring)
      interestIncome: 9.455,
      otherExpenses: 5.334,
      total: 4.121
    },

    // Net Income Before Taxes
    netIncomeBeforeTaxes: 361.551, // $000s

    // Key Assumptions
    assumptions: {
      marketingTarget: 0.10, // 10% of revenue
      ownerCompAddback: 300 // $000s
    },

    // Adjustment Rationale
    adjustmentRationale: [
      "Normalize Marketing - set marketing to sustainable % of revenue (10%). $37k spend on $3.7M revenue isn't credible for acquisition/retention",
      "Fix Operating Income Structure - Operating Income = Gross Profit − Total S&B − Total OpEx",
      "Owner Compensation Add-Back - add back $300k to replace seller's draw with market-rate management",
      "EBITDA neutrality to Financing & Non-Cash - add back Interest and Depreciation to reach EBITDA",
      "Remove One-Offs - set Gain on asset sale to $0 in adjusted column (non-recurring)",
      "Make OpEx 'adjusted' truly adjustable - any future normalizations flow through automatically",
      "Link valuation to adjusted earnings base - Adjusted 2024 EBITDA is single source of truth for valuation"
    ]
  },

  // Deal Information
  dealInfo: {
    targetCompany: "Target Clinic Company",
    periodEndDate: "2024-12-31",
    dealType: "Acquisition",
    sector: "Healthcare - Medical Aesthetics",
    location: "Multiple Locations",
    transactionSize: 4813.384, // $000s
    dealStage: "Valuation & Due Diligence"
  },

  // Key Metrics Summary
  keyMetrics: {
    enterpriseValue: 4813.384, // $000s
    equityValue: 2865.264, // $000s
    ebitdaMultiple: 7.0,
    adjustedEBITDA: 687.626, // $000s
    revenue: 3726.101, // $000s
    grossMargin: 70.4, // %
    ebitdaMargin: 18.5, // %
    cashProceeds: 2005.685, // $000s
    equityRollover: 859.579 // $000s
  }
};

// Helper functions to access and manipulate the data
export const getValuationData = () => cppFinancialData.valuation;
export const getPnlData = () => cppFinancialData.pnl;
export const getCoverData = () => cppFinancialData.cover;
export const getDealInfo = () => cppFinancialData.dealInfo;
export const getKeyMetrics = () => cppFinancialData.keyMetrics;

// Get sensitivity analysis data
export const getSensitivityAnalysis = () => cppFinancialData.valuation.sensitivityAnalysis;

// Get revenue breakdown
export const getRevenueBreakdown = () => cppFinancialData.pnl.revenue;

// Get operating expenses breakdown
export const getOperatingExpenses = () => cppFinancialData.pnl.operatingExpenses;

// Calculate derived metrics
export const calculateDerivedMetrics = () => {
  const { pnl, valuation } = cppFinancialData;
  
  return {
    grossMargin: (pnl.grossProfit / pnl.revenue.total) * 100,
    ebitdaMargin: (pnl.adjustments.adjustedEBITDA / pnl.revenue.total) * 100,
    netDebtToEbitda: valuation.capitalBridge.impliedNetDebt / pnl.adjustments.adjustedEBITDA,
    cashToEquityRatio: valuation.cashProceeds.amount / valuation.capitalBridge.equityValue,
    rolloverToEquityRatio: valuation.equityProceeds.amount / valuation.capitalBridge.equityValue
  };
};

// Export the complete dataset
export default cppFinancialData; 