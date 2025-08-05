# CPP DealLab Financial Data Integration Guide

## Overview

This guide explains how the CPP (Canadian Pension Plan) financial case study data has been integrated into the DealLab platform as default data. The data represents a comprehensive valuation and P&L analysis for a target clinic company in the medical aesthetics sector.

## Data Structure

### 1. Financial Data File
**Location**: `src/utils/demoData/financialData.js`

This file contains the complete CPP case study data structured as:

```javascript
export const cppFinancialData = {
  cover: { /* Contact information */ },
  valuation: { /* Valuation metrics and sensitivities */ },
  pnl: { /* P&L financials */ },
  dealInfo: { /* Deal metadata */ },
  keyMetrics: { /* Summary metrics */ }
}
```

### 2. Key Components

#### Cover Sheet Data
- **Title**: "CPP Second Round - MA&I Analyst - Case Workbook"
- **Case Number**: 45866
- **Contacts**: 
  - Sean Walsh (Primary)
  - Lukas Sutherland (Secondary)

#### Valuation Analysis
- **Adjusted EBITDA**: $687,626 ($000s)
- **EBITDA Multiple**: 7.0x
- **Enterprise Value**: $4,813,384 ($000s)
- **Equity Value**: $2,865,264 ($000s)
- **Proceeds Structure**: 70% cash / 30% equity rollover

#### P&L Financials
- **Total Revenue**: $3,726,101 ($000s)
- **Gross Profit**: $2,622,998 ($000s)
- **Adjusted EBITDA**: $687,626 ($000s)
- **EBITDA Margin**: 18.5%

#### Sensitivity Analysis
The data includes sensitivity analysis for blended debt rates:
- 8% Rate: Equity Value $2,378M, Cash $1,665M
- 10% Rate: Equity Value $2,865M, Cash $2,006M  
- 12% Rate: Equity Value $3,190M, Cash $2,233M

## Integration Points

### 1. Deal Valuation Workbench
**File**: `src/pages/deal-valuation-workbench/index.jsx`

The workbench now loads with CPP data by default:
- Pre-populated financial metrics
- Sensitivity analysis scenarios
- Interactive valuation inputs

### 2. Deal Navigation Sidebar
**File**: `src/pages/deal-valuation-workbench/components/DealNavigationSidebar.jsx`

Shows "CPP Target Clinic Company" as the primary deal with scenarios:
- Base Case (10% Rate)
- Conservative (12% Rate)
- Optimistic (8% Rate)
- Synergy Case

### 3. Valuation Workspace
**File**: `src/pages/deal-valuation-workbench/components/ValuationWorkspace.jsx`

Displays key metrics and allows interactive analysis:
- Enterprise Value, Equity Value, EBITDA metrics
- Sensitivity analysis tables
- Input fields for scenario modeling

### 4. Quick Stats Bar
**File**: `src/pages/deal-valuation-workbench/components/QuickStatsBar.jsx`

Shows real-time financial metrics:
- EV, Equity Value, EBITDA, Multiple, Margin
- Color-coded icons for easy identification

## Excel Generation

### Python Script
**File**: `scripts/generate_cpp_excel.py`

This script recreates the original Excel spreadsheet with:
- Cover sheet with contact information
- Valuation & Offer analysis with sensitivities
- P&L - Target company financials
- Embedded formulas and linkages

### Usage
```bash
cd scripts
pip install -r requirements.txt
python generate_cpp_excel.py
```

### Output
Generates an Excel file with timestamp: `CPP_DealLab_Financial_Model_YYYYMMDD_HHMMSS.xlsx`

## Key Assumptions & Rationale

### 1. Marketing Normalization
- Set marketing to sustainable 10% of revenue
- Original $37k spend on $3.7M revenue not credible
- Reflects run-rate demand generation

### 2. Owner Compensation Add-Back
- Add back $300k to replace seller's draw
- Replace with market-rate management
- Buyers should underwrite post-close org chart

### 3. EBITDA Neutrality
- Add back Interest and Depreciation
- EBITDA should be pre-financing and pre-non-cash
- Links to cell I56 in P&L

### 4. Capital Structure
- Implied Net Debt = Interest ÷ Blended Rate
- Base 10% rate, sensitize 8-12%
- Reproducible and replaceable with hard balances

## Data Access Functions

### Helper Functions
```javascript
// Get specific data sections
getValuationData()     // Returns valuation metrics
getPnlData()          // Returns P&L data
getCoverData()        // Returns contact info
getDealInfo()         // Returns deal metadata
getKeyMetrics()       // Returns summary metrics

// Get analysis data
getSensitivityAnalysis()  // Returns rate sensitivity table
getRevenueBreakdown()     // Returns revenue by service line
getOperatingExpenses()    // Returns OpEx breakdown

// Calculate derived metrics
calculateDerivedMetrics() // Returns ratios and margins
```

## Customization

### Adding New Scenarios
1. Update `sensitivityAnalysis` array in `financialData.js`
2. Add scenario logic in `ValuationWorkspace.jsx`
3. Update navigation in `DealNavigationSidebar.jsx`

### Modifying Assumptions
1. Edit values in `cppFinancialData` object
2. Update formulas in Excel generation script
3. Test calculations in valuation workspace

### Extending Data Structure
1. Add new properties to data objects
2. Update helper functions
3. Modify UI components to display new data

## Validation

### Excel Reconciliation
- Compare platform calculations with Excel formulas
- Validate sensitivity analysis across scenarios
- Check P&L linkages and adjustments

### Key Checks
- EV = EBITDA × Multiple
- Equity Value = EV - Net Debt
- Cash Proceeds = Equity Value × 70%
- Adjusted EBITDA = Operating Income + Depreciation + Interest

## Best Practices

### 1. Data Consistency
- Use single source of truth for key metrics
- Maintain formula linkages across components
- Validate calculations regularly

### 2. User Experience
- Provide clear labeling and context
- Include rationale for key assumptions
- Enable easy scenario switching

### 3. Documentation
- Document all assumptions and rationale
- Maintain clear data lineage
- Update guides when data changes

## Troubleshooting

### Common Issues
1. **Data not loading**: Check import paths in components
2. **Calculations incorrect**: Verify formula implementations
3. **Excel generation fails**: Install required Python packages

### Debug Steps
1. Check browser console for errors
2. Validate data structure in `financialData.js`
3. Test Excel script with sample data
4. Verify component prop passing

## Future Enhancements

### Planned Features
- Dynamic scenario generation
- Real-time sensitivity analysis
- Export to multiple formats
- Integration with external data sources

### Data Extensions
- Comparable company analysis
- Industry benchmarks
- Historical performance trends
- Risk assessment metrics

---

For questions or issues with the CPP financial data integration, please refer to the development team or create an issue in the project repository. 