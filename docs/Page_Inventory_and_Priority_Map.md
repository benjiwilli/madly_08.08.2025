# Page Inventory and Priority Map v1

Purpose: Establish a single-source inventory of main landing pages, mapped to categories, routes, and related components to guide analysis and rollout sequencing.

Legend:  
- Category: Primary / Secondary / Specialized  
- Priority: High / Medium / Low (relative to user journey impact and platform visibility)

## Inventory Table

| Page Name | File Path | Route (Assumed) | Category | Priority | Related Components | Notes |
|---|---|---|---|---|---|---|
| Dashboard / Executive Command Center | src/pages/dashboard/index.jsx | /dashboard | Primary | High | CommandPalette, common cards, metric widgets | Core entry point; should standardize header, metrics, and content cards. |
| Deal Management Hub | src/pages/pipeline-sourcing-hub.jsx | /pipeline-sourcing-hub | Primary | High | Workflow components, common filters, data grids | Ensure consistent filters, tab navigation, and card shells. |
| Financial Models Hub | src/pages/deal-valuation-workbench/index.jsx | /deal-valuation-workbench | Primary | High | LBOPanel, model inputs, charts | Standardize forms, metric cards, and tabs; performance considerations. |
| Enhanced Features Hub | src/pages/enhanced-features-hub/index.jsx | /enhanced-features-hub | Secondary | Medium | Feature cards, navigation | Apply standardized content cards and consistent spacing/typography. |
| Portfolio Operations Hub | (TBD in repo) | /portfolio-operations | Primary | High | Tenant dashboards | If present elsewhere, unify with tenant components. |
| Fund Administration Hub | (TBD in repo) | /fund-administration | Primary | Medium | Form inputs, data tables | Standardize inputs/buttons; ensure accessibility. |
| Analytics & Reporting | (TBD) | /analytics | Secondary | Medium | Charts, tables, filters | Standardize chart cards and filter bars. |
| Settings & Configuration | (TBD) | /settings | Secondary | Medium | Forms, toggles | Strict token adherence and form patterns. |
| User Management | (TBD) | /users | Secondary | Medium | Tables, modals | Consistent table and modal patterns. |
| Integrations | (TBD) | /integrations | Secondary | Low | Cards, forms | Apply content card standardization. |
| Documentation | (TBD) | /docs | Specialized | Low | Content cards | Visual polish and typography. |
| Help & Support | (TBD) | /help | Specialized | Low | FAQ, contact forms | Accessibility and navigation clarity. |
| Onboarding | (TBD) | /onboarding | Specialized | Medium | Steps, progress | Standardized stepper and input patterns. |
| Error / 404 | (TBD) | /404 | Specialized | Low | Status components | Consistent empty/error states. |

Note: Rows marked (TBD) are placeholders until page files are discovered under src/pages.

## Discovery Notes (Initial)
- Present in repo:
  - src/pages/dashboard/index.jsx
  - src/pages/pipeline-sourcing-hub.jsx
  - src/pages/deal-valuation-workbench/index.jsx
  - src/pages/enhanced-features-hub/index.jsx
- Likely related components to standardize soon:
  - src/components/CommandPalette.jsx
  - src/components/tenant/EnhancedTenantDashboard.jsx
  - src/components/tenant/TenantManagementDashboard.jsx
  - src/components/workflow/WorkflowMonitoringDashboard.jsx
  - src/components/workflow/AdvancedWorkflowDesigner.jsx

## Next Steps
1. Complete route verification by reviewing the router configuration (App.jsx / AppDebugRouter.jsx) to confirm paths.
2. Expand inventory by scanning src/pages recursively and updating this table.
3. Link each page to the standardized patterns defined in “Standard_Layout_and_Component_Patterns.md”.
4. Annotate dependencies to shared components to anticipate cross-page impacts.

## Revision Log
- v1: Seeded with discovered key pages and assumptions for missing ones.
