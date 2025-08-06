# Beta A Fixes Workplan

## Defects Identified

### D-001: Routing Issue (S2 - Major)
- **Issue**: "Deal Intake" link on unique deploy opens puny-coded domain instead of internal route
- **Root Cause**: Likely absolute URLs or incorrect href attributes in navigation
- **Impact**: Breaks SPA routing, causes cross-origin navigation

### D-002: Wizard Validation Issue (S3 - Minor)  
- **Issue**: Step 1 of /deal-intake-wizard allows Next with empty Description and Source
- **Root Cause**: Missing client-side validation for required fields
- **Impact**: Allows incomplete data to proceed to next step

## Implementation Plan

### Phase 1: Routing Fix (D-001)
1. **Audit Navigation Components**
   - Find all navigation links in sidebar/top bar
   - Replace `<a href>` with React Router `<Link to>`
   - Ensure relative routing (no absolute URLs)

2. **Router Configuration**
   - Verify BrowserRouter basename configuration
   - Ensure SPA fallback in Netlify (_redirects)

3. **Testing**
   - Unit test: Verify client-side navigation
   - E2E test: Confirm no cross-origin navigation

### Phase 2: Wizard Validation Fix (D-002)
1. **Schema Implementation**
   - Add validation schema for Step 1 fields
   - Integrate with react-hook-form + zod

2. **Form Validation**
   - Disable Next button until form is valid
   - Show inline error messages
   - Add proper ARIA attributes

3. **Testing**
   - Unit test: Validation behavior
   - E2E test: Step progression blocking

### Phase 3: Accessibility & UX
1. **Quick Wins**
   - Add skip-to-content link
   - Enhance focus indicators
   - Add aria-live for step changes

## Success Criteria
- [ ] All navigation uses client-side routing
- [ ] No punycode domains generated
- [ ] Step 1 validation blocks Next until required fields filled
- [ ] Tests pass (unit + e2E)
- [ ] Accessibility improvements implemented