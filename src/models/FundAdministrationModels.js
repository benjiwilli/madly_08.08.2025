/**
 * Fund Administration Models
 * Data models for fund management, LP tracking, and capital account administration
 */

// Fund Types and Structures
export const FUND_TYPES = {
  PRIVATE_EQUITY: 'private_equity',
  VENTURE_CAPITAL: 'venture_capital',
  HEDGE_FUND: 'hedge_fund',
  REAL_ESTATE: 'real_estate',
  INFRASTRUCTURE: 'infrastructure',
  DEBT_FUND: 'debt_fund',
  FUND_OF_FUNDS: 'fund_of_funds'
};

export const FUND_STRUCTURES = {
  LIMITED_PARTNERSHIP: 'limited_partnership',
  CORPORATION: 'corporation',
  LLC: 'llc',
  TRUST: 'trust',
  OFFSHORE_FUND: 'offshore_fund'
};

// Capital Account Status Types
export const CAPITAL_ACCOUNT_STATUS = {
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  WITHDRAWN: 'withdrawn',
  DEFAULTED: 'defaulted',
  TRANSFERRED: 'transferred'
};

// Distribution Types
export const DISTRIBUTION_TYPES = {
  RETURN_OF_CAPITAL: 'return_of_capital',
  PREFERRED_RETURN: 'preferred_return',
  CATCH_UP: 'catch_up',
  CARRIED_INTEREST: 'carried_interest',
  PROFIT_DISTRIBUTION: 'profit_distribution',
  LIQUIDATION: 'liquidation'
};

// Waterfall Calculation Methods
export const WATERFALL_METHODS = {
  AMERICAN: 'american',
  EUROPEAN: 'european',
  DEAL_BY_DEAL: 'deal_by_deal',
  WHOLE_FUND: 'whole_fund'
};

/**
 * Fund Class
 * Comprehensive fund management with capital accounts and waterfall distributions
 */
export class Fund {
  constructor(data = {}) {
    this.id = data.id || `fund_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.name = data.name || '';
    this.description = data.description || '';
    this.fund_type = data.fund_type || FUND_TYPES.PRIVATE_EQUITY;
    this.fund_structure = data.fund_structure || FUND_STRUCTURES.LIMITED_PARTNERSHIP;
    this.vintage_year = data.vintage_year || new Date().getFullYear();
    
    // Fund Economics
    this.total_commitments = data.total_commitments || 0;
    this.management_fee_rate = data.management_fee_rate || 0.02; // 2%
    this.carried_interest_rate = data.carried_interest_rate || 0.20; // 20%
    this.preferred_return_rate = data.preferred_return_rate || 0.08; // 8%
    this.catch_up_rate = data.catch_up_rate || 1.0; // 100%
    
    // Fund Lifecycle
    this.fund_life = data.fund_life || 10; // years
    this.investment_period = data.investment_period || 5; // years
    this.final_closing_date = data.final_closing_date;
    this.first_closing_date = data.first_closing_date;
    this.liquidation_date = data.liquidation_date;
    
    // Waterfall Configuration
    this.waterfall_method = data.waterfall_method || WATERFALL_METHODS.AMERICAN;
    this.distribution_frequency = data.distribution_frequency || 'quarterly';
    
    // Capital Accounts
    this.capital_accounts = data.capital_accounts || [];
    this.capital_calls = data.capital_calls || [];
    this.distributions = data.distributions || [];
    
    // Fund Performance
    this.nav = data.nav || 0;
    this.irr = data.irr || 0;
    this.tvpi = data.tvpi || 0;
    this.dpi = data.dpi || 0;
    this.rvpi = data.rvpi || 0;
    
    // Regulatory and Compliance
    this.regulatory_status = data.regulatory_status || 'registered';
    this.compliance_flags = data.compliance_flags || [];
    this.audit_firm = data.audit_firm || '';
    this.administrator = data.administrator || '';
    
    // Timestamps
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
    this.last_valuation_date = data.last_valuation_date;
  }

  /**
   * Add Limited Partner to Fund
   */
  addLimitedPartner(lpData) {
    const capitalAccount = new CapitalAccount({
      fund_id: this.id,
      investor_id: lpData.investor_id,
      investor_name: lpData.investor_name,
      investor_type: lpData.investor_type,
      commitment_amount: lpData.commitment_amount,
      commitment_date: lpData.commitment_date || new Date().toISOString(),
      side_letter_terms: lpData.side_letter_terms || {}
    });

    this.capital_accounts.push(capitalAccount);
    this.total_commitments += lpData.commitment_amount;
    this.updated_at = new Date().toISOString();
    
    return capitalAccount;
  }

  /**
   * Issue Capital Call
   */
  issueCapitalCall(callData) {
    const capitalCall = {
      id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      fund_id: this.id,
      call_number: callData.call_number,
      call_date: callData.call_date || new Date().toISOString(),
      settlement_date: callData.settlement_date,
      total_amount: callData.total_amount,
      purpose: callData.purpose,
      management_fee_amount: callData.management_fee_amount || 0,
      investment_amount: callData.investment_amount || 0,
      expense_amount: callData.expense_amount || 0,
      allocations: [], // Will be calculated per LP
      status: 'pending'
    };

    // Calculate pro-rata allocations for each LP
    this.capital_accounts.forEach(account => {
      if (account.status === CAPITAL_ACCOUNT_STATUS.ACTIVE) {
        const proRataPercentage = account.commitment_amount / this.total_commitments;
        const allocation = {
          capital_account_id: account.id,
          investor_id: account.investor_id,
          called_amount: capitalCall.total_amount * proRataPercentage,
          management_fee_portion: capitalCall.management_fee_amount * proRataPercentage,
          investment_portion: capitalCall.investment_amount * proRataPercentage,
          expense_portion: capitalCall.expense_amount * proRataPercentage,
          due_date: capitalCall.settlement_date,
          status: 'pending'
        };
        capitalCall.allocations.push(allocation);
      }
    });

    this.capital_calls.push(capitalCall);
    this.updated_at = new Date().toISOString();
    
    return capitalCall;
  }

  /**
   * Process Distribution using Waterfall
   */
  processDistribution(distributionData) {
    const distribution = {
      id: `dist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      fund_id: this.id,
      distribution_date: distributionData.distribution_date || new Date().toISOString(),
      total_amount: distributionData.total_amount,
      source: distributionData.source, // exit, dividend, etc.
      distribution_type: distributionData.distribution_type,
      allocations: []
    };

    // Calculate waterfall distribution
    const waterfallResult = this.calculateWaterfall(distributionData.total_amount);
    
    // Allocate distributions to LPs
    this.capital_accounts.forEach(account => {
      if (account.status === CAPITAL_ACCOUNT_STATUS.ACTIVE) {
        const proRataPercentage = account.commitment_amount / this.total_commitments;
        
        const allocation = {
          capital_account_id: account.id,
          investor_id: account.investor_id,
          total_distribution: 0,
          return_of_capital: waterfallResult.returnOfCapital * proRataPercentage,
          preferred_return: waterfallResult.preferredReturn * proRataPercentage,
          catch_up: waterfallResult.catchUp * proRataPercentage * (account.investor_type === 'gp' ? 0 : 1),
          carried_interest: waterfallResult.carriedInterest * proRataPercentage * (account.investor_type === 'gp' ? 1 : 0),
          profit_distribution: waterfallResult.profitDistribution * proRataPercentage
        };

        allocation.total_distribution = 
          allocation.return_of_capital + 
          allocation.preferred_return + 
          allocation.catch_up + 
          allocation.carried_interest + 
          allocation.profit_distribution;

        distribution.allocations.push(allocation);
        
        // Update capital account
        account.addDistribution(allocation);
      }
    });

    this.distributions.push(distribution);
    this.updated_at = new Date().toISOString();
    
    return distribution;
  }

  /**
   * Calculate Waterfall Distribution
   */
  calculateWaterfall(distributionAmount) {
    let remainingAmount = distributionAmount;
    const result = {
      returnOfCapital: 0,
      preferredReturn: 0,
      catchUp: 0,
      carriedInterest: 0,
      profitDistribution: 0
    };

    // Step 1: Return of Capital to LPs
    const totalContributed = this.getTotalContributed();
    const totalPreviousReturns = this.getTotalPreviousReturns();
    const remainingCapital = Math.max(0, totalContributed - totalPreviousReturns);
    
    result.returnOfCapital = Math.min(remainingAmount, remainingCapital);
    remainingAmount -= result.returnOfCapital;

    // Step 2: Preferred Return to LPs
    if (remainingAmount > 0) {
      const unpaidPreferredReturn = this.calculateUnpaidPreferredReturn();
      result.preferredReturn = Math.min(remainingAmount, unpaidPreferredReturn);
      remainingAmount -= result.preferredReturn;
    }

    // Step 3: Catch-up to GP
    if (remainingAmount > 0 && this.waterfall_method === WATERFALL_METHODS.AMERICAN) {
      const catchUpAmount = this.calculateCatchUpAmount(result.preferredReturn);
      result.catchUp = Math.min(remainingAmount, catchUpAmount);
      remainingAmount -= result.catchUp;
    }

    // Step 4: Remaining distributions split between LP and GP
    if (remainingAmount > 0) {
      result.carriedInterest = remainingAmount * this.carried_interest_rate;
      result.profitDistribution = remainingAmount * (1 - this.carried_interest_rate);
    }

    return result;
  }

  /**
   * Calculate NAV (Net Asset Value)
   */
  calculateNAV(valuationDate = new Date().toISOString()) {
    // This would typically integrate with portfolio valuation systems
    // For now, implementing basic calculation
    const totalPortfolioValue = this.getPortfolioValue(valuationDate);
    const totalCash = this.getCashBalance();
    const totalLiabilities = this.getTotalLiabilities();
    
    this.nav = totalPortfolioValue + totalCash - totalLiabilities;
    this.last_valuation_date = valuationDate;
    this.updated_at = new Date().toISOString();
    
    return this.nav;
  }

  /**
   * Generate LP Report
   */
  generateLPReport(capitalAccountId, reportDate = new Date().toISOString()) {
    const account = this.capital_accounts.find(acc => acc.id === capitalAccountId);
    if (!account) return null;

    return {
      fund_name: this.name,
      investor_name: account.investor_name,
      report_date: reportDate,
      commitment: account.commitment_amount,
      contributions: account.getTotalContributions(),
      distributions: account.getTotalDistributions(),
      nav: account.getCurrentNAV(),
      irr: account.calculateIRR(),
      multiple: account.calculateMultiple(),
      capital_call_history: this.capital_calls.filter(call => 
        call.allocations.some(alloc => alloc.capital_account_id === capitalAccountId)
      ),
      distribution_history: this.distributions.filter(dist =>
        dist.allocations.some(alloc => alloc.capital_account_id === capitalAccountId)
      ),
      performance_metrics: {
        tvpi: account.calculateTVPI(),
        dpi: account.calculateDPI(),
        rvpi: account.calculateRVPI()
      }
    };
  }

  /**
   * Helper Methods
   */
  getTotalContributed() {
    return this.capital_calls.reduce((sum, call) => {
      return sum + call.allocations.reduce((callSum, alloc) => callSum + alloc.called_amount, 0);
    }, 0);
  }

  getTotalPreviousReturns() {
    return this.distributions.reduce((sum, dist) => {
      return sum + dist.allocations.reduce((distSum, alloc) => distSum + alloc.return_of_capital, 0);
    }, 0);
  }

  calculateUnpaidPreferredReturn() {
    // Calculate cumulative preferred return owed based on time and rate
    const totalContributed = this.getTotalContributed();
    const timeWeightedReturn = totalContributed * this.preferred_return_rate; // Simplified
    const paidPreferredReturn = this.distributions.reduce((sum, dist) => {
      return sum + dist.allocations.reduce((distSum, alloc) => distSum + alloc.preferred_return, 0);
    }, 0);
    
    return Math.max(0, timeWeightedReturn - paidPreferredReturn);
  }

  calculateCatchUpAmount(preferredReturnAmount) {
    // GP catch-up calculation based on carried interest rate
    return preferredReturnAmount * (this.carried_interest_rate / (1 - this.carried_interest_rate));
  }

  getPortfolioValue(valuationDate) {
    // This would integrate with portfolio valuation system
    return this.nav || 0;
  }

  getCashBalance() {
    // This would integrate with cash management system
    return 0;
  }

  getTotalLiabilities() {
    // This would integrate with accounting system
    return 0;
  }
}

/**
 * Capital Account Class
 * Individual LP investment tracking
 */
export class CapitalAccount {
  constructor(data = {}) {
    this.id = data.id || `cap_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.fund_id = data.fund_id;
    this.investor_id = data.investor_id;
    this.investor_name = data.investor_name;
    this.investor_type = data.investor_type || 'lp'; // lp, gp, key_person
    
    // Commitment and Capital
    this.commitment_amount = data.commitment_amount || 0;
    this.commitment_date = data.commitment_date || new Date().toISOString();
    this.unfunded_commitment = data.unfunded_commitment || this.commitment_amount;
    
    // Status and Terms
    this.status = data.status || CAPITAL_ACCOUNT_STATUS.ACTIVE;
    this.side_letter_terms = data.side_letter_terms || {};
    
    // Transaction History
    this.contributions = data.contributions || [];
    this.distributions = data.distributions || [];
    
    // Performance Tracking
    this.current_nav = data.current_nav || 0;
    this.unrealized_gain_loss = data.unrealized_gain_loss || 0;
    this.realized_gain_loss = data.realized_gain_loss || 0;
    
    // Timestamps
    this.created_at = data.created_at || new Date().toISOString();
    this.updated_at = data.updated_at || new Date().toISOString();
  }

  /**
   * Add contribution from capital call
   */
  addContribution(contributionData) {
    const contribution = {
      id: `contrib_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      capital_call_id: contributionData.capital_call_id,
      amount: contributionData.amount,
      contribution_date: contributionData.contribution_date || new Date().toISOString(),
      management_fee_portion: contributionData.management_fee_portion || 0,
      investment_portion: contributionData.investment_portion || 0,
      expense_portion: contributionData.expense_portion || 0
    };

    this.contributions.push(contribution);
    this.unfunded_commitment = Math.max(0, this.unfunded_commitment - contribution.amount);
    this.updated_at = new Date().toISOString();
    
    return contribution;
  }

  /**
   * Add distribution
   */
  addDistribution(distributionData) {
    const distribution = {
      id: `dist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      distribution_id: distributionData.distribution_id,
      total_amount: distributionData.total_distribution,
      return_of_capital: distributionData.return_of_capital || 0,
      preferred_return: distributionData.preferred_return || 0,
      catch_up: distributionData.catch_up || 0,
      carried_interest: distributionData.carried_interest || 0,
      profit_distribution: distributionData.profit_distribution || 0,
      distribution_date: distributionData.distribution_date || new Date().toISOString()
    };

    this.distributions.push(distribution);
    this.updated_at = new Date().toISOString();
    
    return distribution;
  }

  /**
   * Calculate performance metrics
   */
  getTotalContributions() {
    return this.contributions.reduce((sum, contrib) => sum + contrib.amount, 0);
  }

  getTotalDistributions() {
    return this.distributions.reduce((sum, dist) => sum + dist.total_amount, 0);
  }

  getCurrentNAV() {
    return this.current_nav;
  }

  calculateTVPI() {
    const totalContributions = this.getTotalContributions();
    if (totalContributions === 0) return 0;
    
    const totalValue = this.getTotalDistributions() + this.getCurrentNAV();
    return totalValue / totalContributions;
  }

  calculateDPI() {
    const totalContributions = this.getTotalContributions();
    if (totalContributions === 0) return 0;
    
    return this.getTotalDistributions() / totalContributions;
  }

  calculateRVPI() {
    const totalContributions = this.getTotalContributions();
    if (totalContributions === 0) return 0;
    
    return this.getCurrentNAV() / totalContributions;
  }

  calculateIRR() {
    // Simplified IRR calculation - would use more sophisticated algorithm in production
    const totalContributions = this.getTotalContributions();
    const totalValue = this.getTotalDistributions() + this.getCurrentNAV();
    
    if (totalContributions === 0) return 0;
    
    const multiple = totalValue / totalContributions;
    const yearsInvested = this.getAverageTimeInvested();
    
    if (yearsInvested === 0) return 0;
    
    return Math.pow(multiple, 1 / yearsInvested) - 1;
  }

  calculateMultiple() {
    return this.calculateTVPI();
  }

  getAverageTimeInvested() {
    // Calculate weighted average time based on contribution dates
    if (this.contributions.length === 0) return 0;
    
    const now = new Date();
    let weightedTime = 0;
    let totalAmount = 0;
    
    this.contributions.forEach(contrib => {
      const contributionDate = new Date(contrib.contribution_date);
      const yearsHeld = (now - contributionDate) / (365.25 * 24 * 60 * 60 * 1000);
      weightedTime += yearsHeld * contrib.amount;
      totalAmount += contrib.amount;
    });
    
    return totalAmount > 0 ? weightedTime / totalAmount : 0;
  }
}

/**
 * LP Report Generator
 */
export class LPReportGenerator {
  constructor(fund) {
    this.fund = fund;
  }

  /**
   * Generate quarterly LP report
   */
  generateQuarterlyReport(quarter, year) {
    const reportDate = new Date(year, (quarter - 1) * 3 + 2, 30); // End of quarter
    
    return {
      fund_name: this.fund.name,
      quarter: quarter,
      year: year,
      report_date: reportDate.toISOString(),
      fund_overview: this.generateFundOverview(),
      portfolio_summary: this.generatePortfolioSummary(),
      capital_activity: this.generateCapitalActivity(quarter, year),
      performance_metrics: this.generatePerformanceMetrics(),
      lp_details: this.generateLPDetails(),
      compliance_status: this.generateComplianceStatus()
    };
  }

  generateFundOverview() {
    return {
      total_commitments: this.fund.total_commitments,
      total_contributions: this.fund.getTotalContributed(),
      total_distributions: this.fund.getTotalPreviousReturns(),
      current_nav: this.fund.nav,
      unfunded_commitments: this.fund.total_commitments - this.fund.getTotalContributed(),
      fund_size: this.fund.total_commitments,
      vintage_year: this.fund.vintage_year
    };
  }

  generatePortfolioSummary() {
    // This would integrate with portfolio management system
    return {
      total_investments: 0,
      active_investments: 0,
      realized_investments: 0,
      portfolio_value: this.fund.nav
    };
  }

  generateCapitalActivity(quarter, year) {
    const quarterStart = new Date(year, (quarter - 1) * 3, 1);
    const quarterEnd = new Date(year, quarter * 3, 0);
    
    const quarterCalls = this.fund.capital_calls.filter(call => {
      const callDate = new Date(call.call_date);
      return callDate >= quarterStart && callDate <= quarterEnd;
    });
    
    const quarterDistributions = this.fund.distributions.filter(dist => {
      const distDate = new Date(dist.distribution_date);
      return distDate >= quarterStart && distDate <= quarterEnd;
    });
    
    return {
      capital_calls: quarterCalls,
      distributions: quarterDistributions,
      net_cash_flow: quarterDistributions.reduce((sum, d) => sum + d.total_amount, 0) - 
                     quarterCalls.reduce((sum, c) => sum + c.total_amount, 0)
    };
  }

  generatePerformanceMetrics() {
    return {
      irr: this.fund.irr,
      tvpi: this.fund.tvpi,
      dpi: this.fund.dpi,
      rvpi: this.fund.rvpi,
      nav: this.fund.nav
    };
  }

  generateLPDetails() {
    return this.fund.capital_accounts.map(account => ({
      investor_name: account.investor_name,
      commitment: account.commitment_amount,
      contributions: account.getTotalContributions(),
      distributions: account.getTotalDistributions(),
      nav: account.getCurrentNAV(),
      unfunded: account.unfunded_commitment
    }));
  }

  generateComplianceStatus() {
    return {
      regulatory_status: this.fund.regulatory_status,
      compliance_flags: this.fund.compliance_flags,
      last_audit_date: this.fund.last_audit_date || null,
      next_audit_due: this.fund.next_audit_due || null
    };
  }
}
