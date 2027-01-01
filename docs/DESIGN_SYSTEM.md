# FOUNDEX — Design System

**Brand direction:** Obsidian × Burgundy  
**Status:** Initial design specification  
**Version:** 0.2

## 1. Design objective

FOUNDEX should look and behave like a mature, trustworthy professional SaaS product. The interface should feel precise, calm, structured and capable—not like a generic AI dashboard, student project or neon sci-fi concept.

Visual language: refined editorial technology + Swiss-inspired structure + practical enterprise SaaS discipline.

## 2. Brand identity

- **Name:** FOUNDEX
- **Tagline:** From idea to enterprise.
- **Primary visual idea:** Obsidian surfaces with restrained burgundy accents.
- Burgundy is a signature accent, not the dominant colour across every screen.

## 3. Colour tokens

### Dark theme

| Token | Hex | Intended use |
|---|---|---|
| Background | `#101010` | Main application background |
| Surface | `#191719` | Cards, panels and navigation |
| Surface elevated | `#24171B` | Selected/elevated secondary surfaces |
| Burgundy | `#681F35` | Brand accent and selected actions |
| Muted rose | `#A64D65` | Secondary accent |
| Text primary | `#F2EEEC` | Main text |
| Text secondary | `#A9A1A0` | Supporting text |
| Border | `#332D30` | Dividers and outlines |

### Light theme

| Token | Hex | Intended use |
|---|---|---|
| Background | `#E9E2DF` | Warm neutral page background |
| Surface | `#F7F4F2` | Main panels and cards |
| Surface elevated | `#FFFFFF` | Popovers and elevated surfaces |
| Burgundy | `#681F35` | Brand accent |
| Muted rose | `#8F4056` | Secondary accent |
| Text primary | `#211D1E` | Main text |
| Text secondary | `#6F6868` | Supporting text |
| Border | `#D7CECB` | Dividers and outlines |

These are starting tokens. Verify contrast ratios and adjust where needed before release. Never use colour alone to communicate status.

## 4. Typography

- **Space Grotesk:** display and page headings.
- **Inter:** body text, navigation, forms and general UI.
- **IBM Plex Mono:** technical identifiers, timestamps and compact data labels.

Use a restrained type scale and prioritise legibility. Provide system fallbacks and avoid loading unnecessary font weights.

## 5. Layout and navigation

- Persistent, compact desktop sidebar.
- Clear page title and contextual actions.
- Consistent spacing scale and alignment.
- Use whitespace to establish hierarchy; avoid excessive panels and nested cards.
- Keep main content width readable.
- Responsive navigation must preserve access to all primary destinations.
- Make the active venture easy to identify.

## 6. Components

Create reusable primitives for buttons, inputs, textareas, selects, navigation, breadcrumbs, panels, tables, badges, status indicators, dialogs, drawers, popovers, confirmation prompts, and loading/empty/error/unavailable states.

Components need consistent focus, hover, active, disabled and error states. Use semantic HTML and accessible labels.

## 7. Interaction and motion

Motion should communicate state changes or cause and effect. Prefer short, subtle transitions; avoid constant movement. Respect reduced-motion preferences. Do not use animation to imply fake AI activity or progress. Provide clear feedback after save, error, approval and status changes.

## 8. Data visualisation

Use charts only when they answer a real question. Label axes, units, time ranges and data sources. Distinguish actual data from estimates and AI interpretations. Avoid vanity metrics and decorative charts. Provide a readable text or table alternative for important findings.

## 9. AI-specific visual language

Clearly distinguish user content, source evidence, AI interpretation and proposed actions. Show supporting records for important recommendations. Mark uncertainty and incomplete context. Make pending approval visually clear. Never make simulated AI look like a real completed operation.

## 10. Accessibility and responsive behaviour

- Meet WCAG AA contrast targets where applicable.
- Full keyboard navigation and visible focus indicators.
- Correct labels, headings, landmarks and accessible names.
- Do not rely on colour alone for status.
- Support browser zoom and narrow viewports.
- Respect reduced motion and system theme preferences.

## 11. Avoid

- Entirely burgundy screens or large burgundy backgrounds by default.
- Neon gradients, excessive glow or heavy glassmorphism.
- Unnecessary 3D effects, decorative charts and floating cards.
- Inconsistent radii, shadows, spacing or icon styles.
- Fake metrics, fake testimonials or invented traction.
- Overloaded dashboards and excessive nested containers.

## 12. Design acceptance checklist

- [ ] Dark and light themes both feel intentional and complete.
- [ ] Burgundy is restrained and used consistently.
- [ ] Typography and spacing are consistent.
- [ ] Sidebar and page hierarchy remain predictable.
- [ ] Controls have keyboard and focus states.
- [ ] Empty, loading, error and unavailable states are designed.
- [ ] Responsive layouts work on mobile and desktop.
- [ ] Contrast and reduced-motion behaviour are checked.
- [ ] No fabricated business data is presented as real.
