<div align="center">

# 🏢 OfficeHQ

### Run your whole office from one private dashboard.

**Team directory · Attendance · Leave · Tasks · Announcements** — all in your browser.
No signup. No server. Nothing ever leaves your device.

[![Live Demo](https://img.shields.io/badge/▶_Live_Demo-6366f1?style=for-the-badge)](https://aashishbharti04.github.io/officehq/)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg?style=for-the-badge)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-06b6d4.svg?style=for-the-badge)](CONTRIBUTING.md)

</div>

---

## ✨ Why OfficeHQ?

Most office tools are heavy SaaS products that lock your data behind a login and a monthly bill. **OfficeHQ is the opposite** — a single-page app that runs entirely in your browser. Open it, manage your team, close the tab. Your data lives in `localStorage` on **your** machine and is never uploaded anywhere.

Perfect for small teams, studios, classrooms, NGOs, or anyone who wants a clean, fast office cockpit without the overhead.

## 🚀 Features

| | |
|---|---|
| 📊 **Dashboard** | Headcount, who's in today, on-leave, open tasks & pending requests — at a glance, with department donut + a 7-day attendance chart. |
| 👥 **Team directory** | Add colleagues with role, department, email & phone. Search and filter by department. Colour-coded avatars. |
| 🕗 **Attendance** | One-click **Clock in / Clock out** with timestamps, plus a Present / On-leave / Absent status per person. Daily summary. |
| 🌴 **Leave** | Submit leave requests (Casual / Sick / Earned / Unpaid), then **approve or reject** — with a clean pending/history split. |
| ✅ **Tasks** | Assign work to people with priority & due dates. Tap to cycle To-do → In progress → Done. Overdue highlighting. |
| 📣 **Announcements** | A team notice board with **pinned** posts. |
| 🔒 **100% private** | No backend, no analytics, no tracking. Works offline after first load. |
| 💾 **Your data, portable** | Export / import a JSON backup anytime. |
| 🌗 **Light & dark** | Auto-detects your system theme; toggle any time. |
| 📱 **Responsive** | Works beautifully on desktop, tablet and phone. |

## 🖥️ Quick start

It's a static site — **no build step, no dependencies.**

```bash
git clone https://github.com/aashishbharti04/officehq.git
cd officehq
# open index.html directly, or serve it:
python -m http.server 8080
# then visit http://localhost:8080
```

Or just **[use the live version](https://aashishbharti04.github.io/officehq/)** and click *“Load sample office”* to explore.

## 🧱 Tech

- **Vanilla JavaScript** (ES modules) — zero frameworks, zero dependencies
- **CSS custom properties** for theming
- **Hand-rolled SVG charts** (no chart library)
- **localStorage** for persistence
- Deployed free on **GitHub Pages**

```
officehq/
├── index.html
└── assets/
    ├── css/style.css
    └── js/
        ├── app.js      # router, views, modals, wiring
        ├── store.js    # local-first data layer (single source of truth)
        └── charts.js   # dependency-free SVG donut + bars
```

## 🤝 Contributing

Contributions are welcome! Please read **[CONTRIBUTING.md](CONTRIBUTING.md)** and our **[Code of Conduct](CODE_OF_CONDUCT.md)**. Found a bug or have an idea? [Open an issue](https://github.com/aashishbharti04/officehq/issues).

## 📄 License

Released under the **[MIT License](LICENSE)** — free to use, modify and share.

---

<div align="center">

### Built with ❤️ by Aashish Bharti

[![Email](https://img.shields.io/badge/Email-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:aashish@marketdoctorsonline.com)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://in.linkedin.com/in/aashana1012)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/aashishbharti04)
[![YouTube](https://img.shields.io/badge/YouTube-FF0000?style=flat-square&logo=youtube&logoColor=white)](https://www.youtube.com/@CodeWithAsur)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=flat-square&logo=instagram&logoColor=white)](https://www.instagram.com/asurwave1012)

**© 2026 OfficeHQ. All rights reserved.**
*Open source — free for educational, learning & community contributions.*

⭐ If this helped you, consider starring the repo!

</div>
