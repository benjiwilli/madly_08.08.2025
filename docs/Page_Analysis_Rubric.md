# Page Analysis Rubric v1

Purpose: Provide a consistent, measurable checklist to evaluate each page across layout, components, styling/design system compliance, UX/accessibility, and performance. Use this rubric to produce comparable, actionable findings and to define “done” criteria.

Scoring: For each item mark Pass / Needs Work / N/A, and include Notes with evidence (screenshot ref, code snippet, or file path/line).

## 1) Layout Structure

1.1 Grid and Columns  
- Check: Grid system present and coherent (Tailwind grid/flex usage).  
- Check: Appropriate column distribution per breakpoint (sm/md/lg/xl).  
- Check: Content width constrained (e.g., max-w-7xl) with consistent paddings (p-6 lg:p-8).  
- Check: Clear visual hierarchy (header, metrics, content sections).  
- Output: Pass / Needs Work / N/A — Notes:

1.2 Responsiveness  
- Check: Layout adapts at sm, md, lg, xl without overflow or crowding.  
- Check: No horizontal scrollbars on mobile.  
- Check: Cards/sections stack appropriately on small screens.  
- Output: Pass / Needs Work / N/A — Notes:

1.3 Screen Real Estate and Flow  
- Check: Above-the-fold communicates page purpose and key actions/metrics.  
- Check: Logical reading order and scannability.  
- Check: Sticky elements (if any) used judiciously.  
- Output: Pass / Needs Work / N/A — Notes:

## 2) Component Inventory and Consistency

2.1 Inventory and Reuse  
- Check: List all components on page and their locations (file paths).  
- Check: Components follow standardized patterns (cards, metrics, inputs, buttons).  
- Check: Reusable props and variants instead of ad-hoc styling.  
- Output: Pass / Needs Work / N/A — Notes:

2.2 Relationships and Dependencies  
- Check: Shared components (e.g., CommandPalette, dashboards) used consistently.  
- Check: Duplicated patterns identified for refactor to shared components.  
- Output: Pass / Needs Work / N/A — Notes:

## 3) Styling and Design System Compliance

3.1 Tokens and Colors  
- Check: Colors map to design tokens and Tailwind config (tailwind.config.js, DESIGN_TOKENS.md).  
- Check: No arbitrary hex values unless defined in tokens.  
- Output: Pass / Needs Work / N/A — Notes:

3.2 Typography and Scale  
- Check: Headings follow scale (e.g., text-3xl font-bold for page titles).  
- Check: Body text and muted-foreground applied consistently.  
- Output: Pass / Needs Work / N/A — Notes:

3.3 Spacing and Sizing  
- Check: Consistent spacing system (e.g., 16/24px equivalent Tailwind steps).  
- Check: Card padding and section gaps are consistent (e.g., p-6, gap-6).  
- Output: Pass / Needs Work / N/A — Notes:

3.4 Borders, Radii, Shadows  
- Check: Standardized radii (rounded-xl etc.) and shadows (shadow-subtle).  
- Check: Border use is consistent and token-aligned (border, border-border/50).  
- Output: Pass / Needs Work / N/A — Notes:

## 4) User Experience and Accessibility

4.1 Navigation and IA  
- Check: Clear page title, description, and primary actions.  
- Check: Tab navigation or section navigation patterns consistent.  
- Output: Pass / Needs Work / N/A — Notes:

4.2 Accessibility  
- Check: Landmarks present (header/main).  
- Check: Interactive controls have labels, focus states, and ARIA where needed.  
- Check: Sufficient color contrast; avoids “color-only” indicators.  
- Output: Pass / Needs Work / N/A — Notes:

4.3 Mobile and Touch  
- Check: Touch targets ≥ 44px.  
- Check: No hover-only interactions critical to task completion.  
- Output: Pass / Needs Work / N/A — Notes:

## 5) Performance and Loading

5.1 Loading and Splitting  
- Check: Heavy components lazy-loaded where appropriate.  
- Check: Avoid unnecessary re-renders; memoization as needed.  
- Output: Pass / Needs Work / N/A — Notes:

5.2 Runtime Health  
- Check: No console errors/warnings.  
- Check: Lightweight initial paint for above-the-fold content.  
- Output: Pass / Needs Work / N/A — Notes:

## Success Metrics Mapping (Per Page)

Visual Consistency  
- [ ] Components follow design system and tokens  
- [ ] Consistent spacing and typography  
- [ ] Color system implemented via tokens  
- [ ] Responsive at sm/md/lg/xl

User Experience  
- [ ] Clear information hierarchy  
- [ ] Intuitive navigation flow  
- [ ] Accessibility compliance (WCAG AA targets)  
- [ ] No critical performance regressions

Technical Quality  
- [ ] No console errors/warnings  
- [ ] Clean component structure and reuse  
- [ ] Consistent code style and patterns  
- [ ] Maintainable and scalable

## Evidence Log Template

- Screenshots: desktop, tablet, mobile  
- DOM Structure: top-level layout and grids  
- Snippets: unique styles or deviations with file refs  
- Notes: route, user actions, observed issues

## Usage

- Apply this rubric page-by-page.  
- Summarize Pass/Needs Work counts and prioritize fixes.  
- Feed issues into the integration plan for that page.
