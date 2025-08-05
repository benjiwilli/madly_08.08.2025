#!/usr/bin/env python3
"""
CPP DealLab - Excel Financial Model Generator
Creates a comprehensive Excel workbook with the CPP case study data for valuation and P&L analysis.

This script recreates the original Excel spreadsheet structure with:
- Cover sheet with contact information
- Valuation & Offer analysis with sensitivities
- P&L - Target company financials
- Proper formulas and linkages
"""

import openpyxl
from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.worksheet import Worksheet
import json
import os
from datetime import datetime

# CPP Financial Data (from the JSON provided)
CPP_DATA = {
    "Cover": [
        ["", "", "", "CPP Second Round - MA&I Analyst - Case Workbook", "", "", "", ""],
        ["", "", "", "Target Company P&L", "", "", "", ""],
        ["", "", "", "45866", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["Key CPP Contacts", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", ""],
        ["Sean Walsh", "", "", "", "", "", "", "Lukas Sutherland"],
        ["Email: Swalsh@CPPclinics.com", "", "", "", "", "", "", "Email: Lsutherland@cppclinics.com"],
        ["Phone: (403) 804-8031", "", "", "", "", "", "", "Phone: (438) 493-0800"]
    ],
    "Case Sources>>": [],
    "Valuation & Offer": [
        ["Valuation & Offer", "", "", "", "", "", "", "", "", "", ""],
        ["Period End Date", "", "", "Units", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Valuation", "", "", "", "", "", "", "", "***excluding net debt", "", "Adjustments/Assumptions Rationale"],
        ["Adjusted 2024 EBITDA", "", "", "$ 000s", "", "", "687.6263032745214", "", "", "", "1 - Price off normalized earnings - I anchor value on Adjusted 2024 EBITDA from the P&L (I56)", "not reported EBITDA. That puts the price on sustainable run-rate economics."],
        ["EBITDA Multiple", "", "", "x", "", "", "7", "", "", "", "2 - Market-clean EV construction - EV = EBITDA × Multiple (base 7.0×", "sensitize within a 5–8× band). This keeps the discussion market-grounded and transparent."],
        ["Implied Clinic Valuation", "", "", "$ 000s", "", "", "4813.3841229216505", "", "", "", "3 - Implied Net Debt until QoE => In the absence of a full debt schedule", "I estimate Net Debt = Interest ÷ Blended Rate (base 10%", "sensitize 8–12%). It's reproducible today and replaceable with hard balances later."],
        ["", "", "", "", "", "", "", "", "", "", "4 - Explicit EV to equity bridge => I bridge EV − Net Debt − debt-like + cash-like ± NWC − fees = Equity Value. Debt-like", "cash-like", "NWC true-up", "and fees are zero placeholders now—ready to accept QoE and SPA mechanics without rework."],
        ["Cash Proceeds", "", "", "", "", "", "", "", "", "", "5 - Proceeds split on Equity Value (not EV) => I show 70% cash / 30% rollover off Equity Value. Percentages are dynamic and always sum to 100%", "so alignment and liquidity are clear."],
        ["Valuation Paid in Cash at Close", "", "", "%", "", "", "0.7", "", "", "", "6 - Rate sensitivity => Holding EV constant", "higher assumed debt rate ⇒ lower implied net debt ⇒ higher equity (since ND = Interest/Rate). The table ties to the same Cash% so cash/rollover stay consistent across rows."],
        ["Implied Clinic Valuation", "", "", "$ 000s", "", "", "4813.3841229216505", "", "", "", "7 - Robust Linkages and Labelling => Proceeds base cells reference the bridge equity (not a sensitivity row). Equity% = 1 − Cash% (no hardcodes). The top box is EV (ex-net debt); bottom box is equity (bridge applied)—no mixing of bases."],
        ["Implied Cash Paid at Close", "", "", "", "", "", "3369.3688860451553", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Equity Proceeds", "", "", "", "", "", "", "", "", "", ""],
        ["Valuation Paid in CPP Equity", "", "", "%", "", "", "0.30000000000000004", "", "", "", ""],
        ["Implied Clinic Valuation", "", "", "$ 000s", "", "", "4813.3841229216505", "", "", "", ""],
        ["Implied Equity Paid at Close", "", "", "$ 000s", "", "", "1444.0152368764955", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Assumed Blended Rate", "", "Implied Gross Debt", "Units", "Implied Equity Value", "Cash (70%)", "Rollover (30%)", "", "194.812", "", ""],
        ["0.08", "", "2435.15", "$ 000s", "2378.2341229216504", "1664.7638860451552", "713.4702368764953", "", "", "", ""],
        ["0.09", "", "2164.577777777778", "$ 000s", "2648.8063451438725", "1854.1644416007107", "794.6419035431619", "", "", "", ""],
        ["0.1", "", "1948.1200000000001", "$ 000s", "2865.2641229216506", "2005.6848860451553", "859.5792368764953", "", "", "", ""],
        ["0.11", "", "1771.018181818182", "$ 000s", "3042.3659411034687", "2129.656158772428", "912.7097823310407", "", "", "", ""],
        ["0.12", "", "1623.4333333333334", "$ 000s", "3189.950789588317", "2232.9655527118216", "956.9852368764953", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Valuation & Offer", "", "", "", "", "", "", "", "***including net debt", "", ""],
        ["Period End Date", "", "", "Units", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Valuation", "", "", "", "", "", "", "", "", "", ""],
        ["Adjusted 2024 EBITDA", "", "", "$ 000s", "", "", "687.6263032745214", "", "", "", ""],
        ["EBITDA Multiple", "", "", "x", "", "", "7", "", "", "", ""],
        ["Implied Clinic Valuation (Enterprise Value)", "", "", "$ 000s", "", "", "4813.3841229216505", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Capital Bridge", "", "", "", "", "", "", "", "", "", ""],
        ["Blended Rate", "", "", "%", "", "", "0.1", "", "", "", ""],
        ["Interest Expense (2024)", "", "", "$ 000s", "", "", "194.812", "", "", "", ""],
        ["Implied Net Debt", "", "", "$ 000s", "", "", "1948.1200000000001", "", "", "", ""],
        ["Debt-like Items", "", "", "$ 000s", "", "", "0", "", "", "", ""],
        ["Cash-like / Non-operating Assetrs", "", "", "$ 000s", "", "", "0", "", "", "", ""],
        ["NWC True-up (+/-)", "", "", "$ 000s", "", "", "0", "", "", "", ""],
        ["Transaction Fees & Taxes", "", "", "$ 000s", "", "", "0", "", "", "", ""],
        ["Equity Value (Proceeds Base)", "", "", "$ 000s", "", "", "2865.2641229216506", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Cash Proceeds", "", "", "", "", "", "", "", "", "", ""],
        ["Valuation Paid in Cash at Close", "", "", "%", "", "", "0.7", "", "", "", ""],
        ["Proceeds Base (Equity Value)", "", "", "$ 000s", "", "", "2865.2641229216506", "", "", "", ""],
        ["Implied Cash Paid at Close", "", "", "$ 000s", "", "", "2005.6848860451553", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", ""],
        ["Equity Proceeds", "", "", "", "", "", "", "", "", "", ""],
        ["Valuation Paid in CPP Equity", "", "", "%", "", "", "0.30000000000000004", "", "", "", ""],
        ["Proceeds base (Equity Value)", "", "", "$ 000s", "", "", "2865.2641229216506", "", "", "", ""],
        ["Implied Equity Paid at Close", "", "", "$ 000s", "", "", "859.5792368764953", "", "", "", ""]
    ],
    "P&L - Target": [
        ["", "P&L - Target", "", "", "", "", "", "", "", "", "Marketing Target", "0.1"],
        ["", "Period End Date", "", "", "Units", "44926", "45291", "45657", "2024 Adjusted", "", "OwnerComp_Addback", "300"],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "Revenue", "", "", "", "", "", "", "", "", "Adjustment Rationale", ""],
        ["", "Energy Devices", "", "", "$ 000s", "317.824", "270.1504", "245.836864", "", "", "1 - Normalize Marketing - I set marketing to a sustainable % of revenue (e.g.", "I32 = L2 × I12). A ~$37k spend on ~$3.7M revenue isn't credible for acquisition/retention; normalizing avoids overstating profitability and reflects run-rate demand gen.", ""],
        ["", "Injectables", "", "", "$ 000s", "1123.645", "1044.98985", "930.0409665", "", "", "2 - Fix Operating Income Structure - I compute Operating Income = Gross Profit − Total S&B − Total OpEx (I53 = I23 − I29 − I50). The original layout under-subtracted S&B; this correction puts labor costs in the right place before OpEx.", ""],
        ["", "Wellness", "", "", "$ 000s", "567.666", "652.8159", "763.794603", "", "", "3 - Owner Compensation Add-Back - I add back $300 (I54 = $L$3) to replace the seller's draw with market-rate management. Buyers should underwrite the post-close org chart", "not discretionary owner cash pulls.", ""],
        ["", "Weightloss", "", "", "$ 000s", "617.213", "635.72939", "718.3742106999999", "", "", "4 - EBITDA neutrality to Financing & Non-Cash - Interest is booked inside OpEx here", "so I add back Interest and Depreciation to reach EBITDA (I56 = I55 + H37 + H42). EBITDA should be pre-financing and pre-non-cash.", ""],
        ["", "Retail Sales", "", "", "$ 000s", "322.792", "331.66", "334.9766", "", "", "5 - Remove One-Offs - I set Gain on asset sale to $0 in the adjusted column (non-recurring). That keeps Other income and Pre-tax focused on ongoing operations; EBITDA is unaffected by this.", ""],
        ["", "Surgery", "", "", "$ 000s", "617.225", "685.1197500000001", "733.0781325000002", "", "", "6 - Make OpEx \"adjusted\" truly adjustable - I50 = SUM(I32:I49) so any future I-column normalizations (e.g.", "repairs", "fees) flow through automatically—no mixed columns", "no silent breaks.", ""],
        ["", "Total Revenue", "", "", "$ 000s", "3566.365", "3620.46529", "3726.1013767000004", "3726.1013767000004", "", "7 - Link valuation to the adjusted earnings base - Adjusted 2024 EBITDA (I56) is the single source of truth for valuation. If I change L2 (marketing %)", "L3 (owner add-back)", "or any I-column line", "valuation updates immediately.", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "Cost of Goods Sold", "", "", "", "", "", "", "", "", "", ""],
        ["", "Energy Device Supplies", "", "", "$ 000s", "22.24768", "14.1434540416", "23.733582524288", "", "", "", ""],
        ["", "Injectables", "", "", "$ 000s", "370.80285", "326.5906778204999", "277.831137922545", "", "", "", ""],
        ["", "Wellness", "", "", "$ 000s", "188.2380456", "204.20081352", "268.7793207957", "", "", "", ""],
        ["", "Weightloss", "", "", "$ 000s", "261.3279842", "253.4462359113", "266.703609464482", "", "", "", ""],
        ["", "Retail Products", "", "", "$ 000s", "157.9098464", "169.909418", "129.70293952", "", "", "", ""],
        ["", "Surgical Supplies", "", "", "$ 000s", "77.153125", "103.45308225", "136.352532645", "", "", "", ""],
        ["", "Total Cost of Goods Sold", "", "", "$ 000s", "1077.6795312", "1071.7436815433998", "1103.1031228720149", "1103.103122872015", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "Gross Profit", "", "", "$ 000s", "2488.6854688", "2548.7216084566003", "2622.9982538279855", "2622.998253827986", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "Salaries & Benefits", "", "", "", "", "", "", "", "", "", ""],
        ["", "Employee Benefits", "", "", "$ 000s", "39.5525", "36.14", "31.4275", "", "", "", ""],
        ["", "Payroll", "", "", "$ 000s", "1217", "1112", "967", "", "", "", ""],
        ["", "Payroll Taxes", "", "", "$ 000s", "51.8442", "47.3712", "41.1942", "", "", "", ""],
        ["", "Total Salaries & Benefits", "", "", "$ 000s", "1308.3967", "1195.5112000000001", "1039.6217", "1039.6217", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "Operating Expenses", "", "", "", "", "", "", "", "", "", ""],
        ["", "Marketing", "", "", "$ 000s", "499.2911", "253.4325703", "37.261013767", "372.6101376700001", "", "", ""],
        ["", "Automobile", "", "", "$ 000s", "21.245", "21.49994", "21.75793928", "21.75793928", "", "", ""],
        ["", "Credit Card and Bank Charges", "", "", "$ 000s", "111.270588", "96.66642324300001", "92.77992427983", "92.77992427983", "", "", ""],
        ["", "Donations", "", "", "$ 000s", "1.25", "1.25", "1.25", "1.25", "", "", ""],
        ["", "Computer", "Telephone", "and Utilities", "", "", "$ 000s", "92.72549", "78.926143322", "92.40731414216", "92.40731414216", "", "", ""],
        ["", "Depreciation", "", "", "$ 000s", "167.141", "150.4269", "135.38421", "135.38421", "", "", ""],
        ["", "Dues & Subscriptions", "", "", "$ 000s", "39.943288", "40.549211248", "41.73233541904001", "41.73233541904001", "", "", ""],
        ["", "Education", "", "", "$ 000s", "23.004", "26.175", "24.632", "24.632", "", "", ""],
        ["", "Equipment Rental", "", "", "$ 000s", "17.6241", "0", "0", "0", "", "", ""],
        ["", "Insurance", "", "", "$ 000s", "44.22292599999999", "44.893769596", "46.20365707108", "46.20365707108", "", "", ""],
        ["", "Interest Expense", "", "", "$ 000s", "220.144", "212.167", "194.812", "194.812", "", "", ""],
        ["", "Travel", "Meals", "and Entertainment", "", "", "$ 000s", "12.662", "15.451", "11.667", "11.667", "", "", ""],
        ["", "Rent", "", "", "$ 000s", "199.12559095", "205.0993586785", "211.252339438855", "211.252339438855", "", "", ""],
        ["", "Office Expenses", "", "", "$ 000s", "74.893665", "76.02977109000001", "78.24812891070002", "78.24812891070002", "", "", ""],
        ["", "Professional Fees", "", "", "$ 000s", "35.66365", "36.2046529", "37.261013767", "37.261013767", "", "", ""],
        ["", "Repairs & Maintenance", "", "", "$ 000s", "164.05279", "43.44558348", "44.7132165204", "44.7132165204", "", "", ""],
        ["", "Local Tax", "", "", "$ 000s", "35.66365", "36.2046529", "37.261013767", "37.261013767", "", "", ""],
        ["", "State Tax", "", "", "$ 000s", "78.46002999999999", "79.65023638", "81.9742302874", "81.9742302874", "", "", ""],
        ["", "Total Operating Expense", "", "", "$ 000s", "1838.38286795", "1418.0722131374998", "1190.5973366504647", "1525.9464605534647", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "Operating Income", "", "", "$ 000s", "-658.0940991500001", "-64.8618046808997", "392.7792171775209", "57.43009327452137", "", "", ""],
        ["", "(+) owner compensation add-back", "", "", "", "", "", "", "300", "", "", ""],
        ["", "Adjusted Operating Income", "", "", "$ 000s", "0", "0", "0", "357.43009327452137", "", "", ""],
        ["", "Adjusted EBITDA", "", "", "", "", "", "", "687.6263032745214", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["", "Other Income / (Expense)", "", "", "", "", "", "", "", "", "", ""],
        ["", "Gain (Loss) On Asset Sale", "", "", "$ 000s", "0", "0", "42.2", "0", "", "", ""],
        ["", "Interest Income", "", "", "$ 000s", "4.888", "0", "9.455", "9.455", "", "", ""],
        ["", "Other Expenses", "", "", "$ 000s", "0", "6.13", "5.334", "5.334", "", "", ""],
        ["", "Total Other Income / (Expenses)", "", "", "$ 000s", "4.888", "6.13", "56.989000000000004", "4.121", "", "", ""],
        ["", "", "", "", "", "", "", "", "", "", "", ""],
        ["x", "Net Income Before Taxes", "", "", "$ 000s", "-653.2060991500001", "-58.73180468089969", "449.7682171775209", "361.55109327452135", "", "", ""]
    ]
}

def apply_cell_formatting(worksheet: Worksheet, cell, value, is_header=False, is_currency=False, is_percentage=False):
    """Apply formatting to a cell based on its content type"""
    if value == "":
        return
    
    # Set the value
    worksheet[cell] = value
    
    # Apply formatting
    if is_header:
        worksheet[cell].font = Font(bold=True, size=12)
        worksheet[cell].fill = PatternFill(start_color="366092", end_color="366092", fill_type="solid")
        worksheet[cell].font = Font(bold=True, color="FFFFFF", size=12)
    elif is_currency and isinstance(value, (int, float)):
        worksheet[cell].number_format = '"$ "#,##0.0'
    elif is_percentage and isinstance(value, (int, float)):
        worksheet[cell].number_format = "0.0%"
    elif isinstance(value, (int, float)):
        worksheet[cell].number_format = "#,##0.0"

def create_cover_sheet(workbook):
    """Create the Cover sheet with contact information"""
    ws = workbook.create_sheet("Cover")
    
    # Add data
    for row_idx, row_data in enumerate(CPP_DATA["Cover"], 1):
        for col_idx, cell_value in enumerate(row_data, 1):
            cell = f"{get_column_letter(col_idx)}{row_idx}"
            apply_cell_formatting(ws, cell, cell_value)
    
    # Format title
    ws["D1"].font = Font(bold=True, size=14)
    ws["D2"].font = Font(bold=True, size=12)
    
    # Format contact section
    ws["A5"].font = Font(bold=True, size=12)
    
    # Auto-adjust column widths
    for column in ws.columns:
        max_length = 0
        column_letter = get_column_letter(column[0].column)
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(str(cell.value))
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[column_letter].width = adjusted_width

def create_case_sources_sheet(workbook):
    """Create the Case Sources sheet (empty as specified)"""
    ws = workbook.create_sheet("Case Sources>>")
    ws["A1"] = "Case Sources - To be populated during due diligence"

def create_valuation_sheet(workbook):
    """Create the Valuation & Offer sheet with formulas and sensitivities"""
    ws = workbook.create_sheet("Valuation & Offer")
    
    # Add data
    for row_idx, row_data in enumerate(CPP_DATA["Valuation & Offer"], 1):
        for col_idx, cell_value in enumerate(row_data, 1):
            cell = f"{get_column_letter(col_idx)}{row_idx}"
            
            # Determine formatting
            is_header = row_idx in [1, 4, 15, 35, 40, 50, 55, 60]
            is_currency = "$ 000s" in str(row_data) if row_data else False
            is_percentage = "%" in str(row_data) if row_data else False
            
            apply_cell_formatting(ws, cell, cell_value, is_header, is_currency, is_percentage)
    
    # Add formulas for key calculations
    # EV = EBITDA * Multiple
    ws["G7"] = "=G5*G6"
    
    # Cash proceeds = EV * Cash percentage
    ws["G13"] = "=G7*G10"
    
    # Equity percentage = 1 - Cash percentage
    ws["G16"] = "=1-G10"
    
    # Equity proceeds = EV * Equity percentage
    ws["G18"] = "=G7*G16"
    
    # Sensitivity analysis formulas
    # Implied Gross Debt = Interest Expense / Blended Rate
    for row in range(26, 31):  # Rows 26-30 for sensitivity analysis
        rate_cell = f"A{row}"
        debt_cell = f"C{row}"
        ws[debt_cell] = f"=194.812/{rate_cell}"
    
    # Equity Value = EV - Implied Gross Debt
    for row in range(26, 31):
        equity_cell = f"E{row}"
        debt_cell = f"C{row}"
        ws[equity_cell] = f"=4813.384-{debt_cell}"
    
    # Cash (70%) = Equity Value * 0.7
    for row in range(26, 31):
        cash_cell = f"F{row}"
        equity_cell = f"E{row}"
        ws[cash_cell] = f"={equity_cell}*0.7"
    
    # Rollover (30%) = Equity Value * 0.3
    for row in range(26, 31):
        rollover_cell = f"G{row}"
        equity_cell = f"E{row}"
        ws[rollover_cell] = f"={equity_cell}*0.3"
    
    # Capital bridge formulas
    # Implied Net Debt = Interest Expense / Blended Rate
    ws["G47"] = "=G46/G45"
    
    # Equity Value = EV - Net Debt
    ws["G52"] = "=G42-G47"
    
    # Cash Paid = Equity Value * Cash Percentage
    ws["G57"] = "=G55*G56"
    
    # Equity Paid = Equity Value * Equity Percentage
    ws["G62"] = "=G60*G61"
    
    # Auto-adjust column widths
    for column in ws.columns:
        max_length = 0
        column_letter = get_column_letter(column[0].column)
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(str(cell.value))
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[column_letter].width = adjusted_width

def create_pnl_sheet(workbook):
    """Create the P&L - Target sheet with financial data"""
    ws = workbook.create_sheet("P&L - Target")
    
    # Add data
    for row_idx, row_data in enumerate(CPP_DATA["P&L - Target"], 1):
        for col_idx, cell_value in enumerate(row_data, 1):
            cell = f"{get_column_letter(col_idx)}{row_idx}"
            
            # Determine formatting
            is_header = row_idx in [1, 2, 4, 13, 25, 35, 53, 65, 75]
            is_currency = "$ 000s" in str(row_data) if row_data else False
            is_percentage = "%" in str(row_data) if row_data else False
            
            apply_cell_formatting(ws, cell, cell_value, is_header, is_currency, is_percentage)
    
    # Add key formulas
    # Total Revenue = Sum of all revenue lines
    ws["I12"] = "=SUM(I6:I11)"
    
    # Total COGS = Sum of all COGS lines
    ws["I22"] = "=SUM(I15:I20)"
    
    # Gross Profit = Total Revenue - Total COGS
    ws["I24"] = "=I12-I22"
    
    # Total S&B = Sum of S&B lines
    ws["I30"] = "=SUM(I27:I29)"
    
    # Total Operating Expense = Sum of all OpEx lines
    ws["I50"] = "=SUM(I32:I49)"
    
    # Operating Income = Gross Profit - Total S&B - Total OpEx
    ws["I53"] = "=I24-I30-I50"
    
    # Adjusted Operating Income = Operating Income + Owner Add-back
    ws["I55"] = "=I53+I54"
    
    # Adjusted EBITDA = Adjusted Operating Income + Depreciation + Interest
    ws["I56"] = "=I55+I42+I43"
    
    # Total Other Income/Expense = Sum of other items
    ws["I75"] = "=SUM(I72:I74)"
    
    # Net Income Before Taxes = Adjusted Operating Income + Total Other Income/Expense
    ws["I77"] = "=I55+I75"
    
    # Auto-adjust column widths
    for column in ws.columns:
        max_length = 0
        column_letter = get_column_letter(column[0].column)
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(str(cell.value))
            except:
                pass
        adjusted_width = min(max_length + 2, 50)
        ws.column_dimensions[column_letter].width = adjusted_width

def main():
    """Main function to create the Excel workbook"""
    print("Creating CPP DealLab Financial Model...")
    
    # Create workbook
    workbook = openpyxl.Workbook()
    
    # Remove default sheet
    workbook.remove(workbook.active)
    
    # Create sheets
    create_cover_sheet(workbook)
    create_case_sources_sheet(workbook)
    create_valuation_sheet(workbook)
    create_pnl_sheet(workbook)
    
    # Save the workbook
    output_filename = f"CPP_DealLab_Financial_Model_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
    workbook.save(output_filename)
    
    print(f"✅ Excel file created successfully: {output_filename}")
    print(f"📊 File contains {len(workbook.sheetnames)} sheets:")
    for sheet_name in workbook.sheetnames:
        print(f"   - {sheet_name}")
    
    print("\n📋 Key Features:")
    print("   - Cover sheet with CPP contact information")
    print("   - Valuation & Offer analysis with sensitivity tables")
    print("   - P&L - Target with normalized financials")
    print("   - Embedded formulas for key calculations")
    print("   - Professional formatting and styling")
    
    print(f"\n💡 Next Steps:")
    print("   1. Open the Excel file in your preferred spreadsheet application")
    print("   2. Review and validate the formulas and calculations")
    print("   3. Customize assumptions and scenarios as needed")
    print("   4. Use for deal analysis and presentation purposes")
    
    return output_filename

if __name__ == "__main__":
    try:
        output_file = main()
        print(f"\n🎉 Success! File saved as: {output_file}")
    except Exception as e:
        print(f"❌ Error creating Excel file: {str(e)}")
        import traceback
        traceback.print_exc() 