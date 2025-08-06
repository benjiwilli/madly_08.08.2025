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
- [ ] Audit all navigation components for `<a href>` usage
- [ ] Replace with React Router `<Link to="/route">` components
- [ ] Verify router basename configuration
- [ ] Ensure Netlify SPA fallback (`public/_redirects`)
- [ ] Test on both production and unique deploy URLs

### 2. Fix Wizard Validation (D-002)
- [ ] Add Zod schema for Step 1 validation
- [ ] Integrate react-hook-form with zodResolver
- [ ] Implement form state validation (disable Next until valid)
- [ ] Add inline error messages with aria-describedby
- [ ] Test validation blocking progression

### 3. Accessibility Improvements
- [ ] Add skip-to-content link
- [ ] Enhance focus indicators
- [ ] Add aria-live regions for step changes
- [ ] Ensure proper form labeling

### 4. Testing Strategy
- [ ] Unit tests for navigation components
- [ ] Unit tests for wizard validation
- [ ] E2E tests for routing flows
- [ ] E2E tests for wizard validation blocking

## Success Criteria
- [ ] All navigation uses client-side routing (no full page reloads)
- [ ] No puny-coded domains generated on unique deploys
- [ ] Wizard Step 1 blocks Next until all required fields valid
- [ ] Inline errors displayed for invalid fields
- [ ] Accessibility improvements implemented
- [ ] All tests pass in CI

## Risk Assessment
- **Low Risk**: Changes limited to navigation and form validation
- **Rollback**: Simple branch revert if issues arise
- **Testing**: Comprehensive test coverage to prevent regressions 