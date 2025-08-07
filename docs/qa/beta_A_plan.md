# Beta A Fixes - Implementation Plan

## Defects Identified

### D-001: Routing Punycode Issue (S2 - Major)
- **Root Cause**: Navigation links using `<a href>` instead of React Router `<Link>` components
- **Impact**: Deal Intake link generates puny-coded domain on unique Netlify deploys
- **Evidence**: Navigates to `xn--689384e8f6ec818e7cb95167madlabxyz-0m8t.netlify.app`

### D-002: Wizard Validation Gap (S3 - Minor)  
- **Root Cause**: Missing client-side validation in Deal Intake Step 1
- **Impact**: Users can proceed to Step 2 without filling required fields (Description, Source)
- **Evidence**: Only Deal Name and Company required; other fields bypassed

## Implementation Actions

### 1. Fix Routing (D-001)
- [x] Audit all navigation components for `<a href>` usage
- [x] Replace with React Router `<Link to="/route">` components
- [x] Verify router basename configuration
- [x] Ensure Netlify SPA fallback (`public/_redirects`)
- [x] Test on both production and unique deploy URLs

### 2. Fix Wizard Validation (D-002)
- [x] Add Zod schema for Step 1 validation
- [x] Integrate react-hook-form with zodResolver
- [x] Implement form state validation (disable Next until valid)
- [x] Add inline error messages with aria-describedby
- [x] Test validation blocking progression

### 3. Accessibility Improvements
- [x] Add skip-to-content link
- [x] Enhance focus indicators
- [x] Add aria-live regions for step changes
- [x] Ensure proper form labeling

### 4. Testing Strategy
- [x] Unit tests for navigation components
- [x] Unit tests for wizard validation
- [x] E2E tests for routing flows
- [x] E2E tests for wizard validation blocking

## Success Criteria
- [x] All navigation uses client-side routing (no full page reloads)
- [x] No puny-coded domains generated on unique deploys
- [x] Wizard Step 1 blocks Next until all required fields valid
- [x] Inline errors displayed for invalid fields
- [x] Accessibility improvements implemented
- [x] All tests pass in CI

## Risk Assessment
- **Low Risk**: Changes limited to navigation and form validation
- **Rollback**: Simple branch revert if issues arise
- **Testing**: Comprehensive test coverage to prevent regressions
- **Note**: CI stabilized with Jest/Playwright isolation and ESM configuration