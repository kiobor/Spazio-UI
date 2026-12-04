# Spazio UI

An accessible, open-source React design system built with Tailwind CSS.

License: [MIT](LICENSE)

## Installation

The package is not published on npm yet. Clone the repository and run `npm install && npm run build`.

## Quick Start

```tsx
import { Button, Input, Card } from "spazio-ui";
import "spazio-ui/styles.css";

function App() {
  return (
    <Card>
      <Button variant="primary">Get Started</Button>
    </Card>
  );
}
```

The theme follows the system preference; force it with `data-theme="light"` or `"dark"` on `<html>`. On a nested element it applies too, but dialogs render in `body` and take the page theme.
Fonts are not bundled: load Instrument Sans, Bricolage Grotesque and JetBrains Mono, or the system fallbacks are used.

## Styles

- `spazio-ui/styles.css` is a complete stylesheet for apps without Tailwind. It includes Tailwind's reset, `body` colors and font, and a global reduced-motion rule.
- Apps already on Tailwind 4 should use `@import "tailwindcss"; @import "spazio-ui/theme.css";` instead.
- The package entry is a client module. In React Server Components, read tokens from `spazio-ui/tokens`; the `*Variants` helpers can only be called from client components.

## Components

| Component | Description |
|-----------|-------------|
| Accordion | Collapsible content sections |
| Alert | Inline message with optional live announcement |
| AlertDialog | Confirmation dialog, WAI-ARIA alertdialog pattern |
| ApprovalGate | Human approval before an irreversible action (AI interfaces) |
| Avatar | User profile image with fallback |
| Badge | Status indicator labels |
| BarChart | Bar chart with text summary and data table |
| Breadcrumb | Hierarchical navigation |
| Button | Interactive trigger element |
| Card | Content container with sections |
| Checkbox | Native checkbox with indeterminate state |
| Combobox | Filterable list, WAI-ARIA combobox pattern |
| CostMeter | Token and cost usage against a budget (AI interfaces) |
| DataTable | Sortable table with row selection |
| DiffViewer | Accessible unified diff (AI interfaces) |
| Drawer | Modal side panel |
| Field | Label, hint and error wiring for a control |
| Input | Text input field |
| Label | Form field label |
| Menu | Menu button, WAI-ARIA menu pattern |
| Modal | Dialog overlay with focus trap |
| Pagination | Page navigation |
| Popover | Non-modal disclosure dialog |
| Progress | Determinate and indeterminate progress bar |
| RadioGroup | Native radio group with legend |
| Select | Dropdown selection |
| Skeleton | Decorative loading placeholder |
| Spinner | Loading indicator |
| StreamingText | Incremental text with stop control (AI interfaces) |
| Switch | Toggle control |
| Tabs | Tabbed content navigation |
| Textarea | Multi-line text input |
| Toast | Notification messages |
| ToolCall | Agent tool call status with input and output (AI interfaces) |
| Tooltip | Contextual information popup |

## Accessibility

Evidence per component, with known gaps: [docs/accessibility.md](docs/accessibility.md) (Italian). No conformance is claimed.

## Features

- 35 React components
- Automated checks: vitest-axe, Storybook a11y and Playwright keyboard tests
- Manual screen reader checks: see [checklist](docs/screen-reader-checklist.md) (not completed yet)
- Built with Tailwind CSS 4 + CVA
- Full TypeScript support
- Light and dark themes from layered design tokens, WCAG contrast checked at build time
- Keyboard navigation
- Tree-shakeable ESM build (checked at build time), plus CJS

## Documentation

- Run `npm run storybook` locally

## Development

```bash
git clone https://github.com/kiobor/Spazio-UI.git
cd Spazio-UI
npm install
npm run dev          # watch mode
npm run storybook    # component playground
```

## Testing

```bash
npm test             # run all tests
npm run test:watch   # watch mode
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for development setup and guidelines.

## License

MIT - see [LICENSE](./LICENSE)
