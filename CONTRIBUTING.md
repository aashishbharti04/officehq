# Contributing to OfficeHQ

Thanks for your interest in improving OfficeHQ! 🎉 This project is intentionally simple — vanilla HTML/CSS/JS with no build step — so it's easy to jump in.

## Ways to contribute

- 🐛 **Report bugs** — [open an issue](https://github.com/aashishbharti04/officehq/issues) with steps to reproduce.
- 💡 **Suggest features** — use the feature request template.
- 🔧 **Send a pull request** — fixes, new views, polish, accessibility, docs.

## Development setup

No dependencies, no build:

```bash
git clone https://github.com/aashishbharti04/officehq.git
cd officehq
python -m http.server 8080   # or any static server
# visit http://localhost:8080
```

Click **“Load sample office”** on the dashboard to get realistic data to work against.

## Project structure

| File | Responsibility |
|------|----------------|
| `assets/js/store.js` | The **single source of truth** — all state, CRUD, derived selectors, persistence. UI never mutates state directly. |
| `assets/js/app.js` | Router, views (render functions returning HTML strings), modals, event delegation. |
| `assets/js/charts.js` | Dependency-free SVG charts. |
| `assets/css/style.css` | All styling via CSS custom properties (theme-aware). |

## Guidelines

- **Keep it dependency-free.** No frameworks or build tooling — that's the point of this project.
- **State flows through `store.js`.** Add a mutation there, call `persist()`, and let subscribers re-render.
- **Escape user input** with the existing `esc()` helper when injecting into HTML.
- **Match the existing style** — small, readable functions; theme variables for colours.
- Test in both **light and dark** themes and at **mobile width**.

## Pull request process

1. Fork the repo and create a branch: `git checkout -b feature/my-thing`.
2. Make your change; verify it works in the browser (no console errors).
3. Commit with a clear message and open a PR describing **what** and **why**.

By contributing, you agree your work is licensed under the [MIT License](LICENSE).
