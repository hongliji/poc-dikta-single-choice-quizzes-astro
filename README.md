# DIKTA Interactive Single-Choice Quizzes (Astro)

Static Astro website for interactive single-choice practice quizzes, built for hosting on **GitHub Pages**.

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # Automatic GitHub Pages build & deployment
├── data/
│   ├── ui-config.json             # Global UI labels, buttons, feedback templates
│   ├── quiz-001.json              # Quiz 001 page title & subtitle config
│   ├── quiz-001-questions.json    # Quiz 001 questions
│   ├── quiz-002.json              # Quiz 002 page title & subtitle config
│   └── quiz-002-questions.json    # Quiz 002 questions
├── public/
│   ├── sipt-logo-svg.svg          # Site/quiz logo banner
│   └── images/                    # Optional question illustrations (e.g. q-001-01.svg)
├── src/
│   ├── components/QuizApp.astro   # Interactive quiz UI & client logic
│   ├── layouts/Layout.astro       # Shared HTML layout
│   ├── lib/
│   │   ├── paths.ts               # BASE_URL-aware path helper for GitHub Pages
│   │   └── quizzes.ts             # Auto-discovery loader for data/quiz-*.json
│   ├── pages/
│   │   ├── index.astro            # Summary portal page (includes summary.md + quiz links)
│   │   └── quizzes/[slug].astro   # Static page generated for each quiz
│   ├── styles/global.css          # Styles matching dikta.html
│   └── content.config.ts          # Content collection loading root summary.md
├── summary.md                     # Customizable Markdown rendered on the summary page
├── astro.config.mjs               # Astro static site config (auto site/base for Pages)
├── package.json
└── dikta.html                     # Original single-page sample reference
```

## Adding a New Quiz (e.g. `quiz-003`)

No code changes are required. Simply add two files inside `data/`:

1. `data/quiz-003.json` — metadata for the quiz:
   ```json
   {
     "quizId": "003",
     "pageTitle": "CCNA 200-301 練習測驗（003）",
     "title": "CCNA 200-301 核心領域自我診斷測驗（DIKTA）— 第 003 回",
     "subtitle": "第三回練習題庫"
   }
   ```
2. `data/quiz-003-questions.json` — array of question objects (`topic`, `question`, optional `image`, `options`, optional `hint`), using the same format as `data/quiz-001-questions.json`.
3. *(Optional)* Place any question illustrations referenced by `"image"` (for example `q-003-01.svg`) in `public/images/`. If an illustration file is not present, a built-in fallback SVG icon is shown automatically.

Astro automatically discovers every `data/quiz-<id>-questions.json` pair at build time, generates `/quizzes/quiz-003/`, and adds a card for it on the top-level summary page sorted in numeric order.

## Customizing the Summary Page (`summary.md`)

Edit [`summary.md`](./summary.md) at the repository root to customize the top-level summary page.

- Standard GitHub Flavored Markdown (headings, lists, tables, blockquotes, links, code blocks) is supported.
- Optional YAML frontmatter lets you override the summary page's `pageTitle`, `title`, and `subtitle` (if omitted, values fall back to `data/ui-config.json`).

## Local Development

Requires **Node.js 20+** (Node 22 recommended):

```bash
npm install
npm run dev       # Start local dev server at http://localhost:4321
npm run check     # Type-check Astro & TypeScript files
npm run build     # Build static site into ./dist
npm run preview   # Preview the production build locally
```

## Deploying to GitHub Pages

1. Push this repository to GitHub (default branch `main`).
2. Open your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. Push to `main` (or trigger the **Deploy Astro site to GitHub Pages** workflow manually from the **Actions** tab).

The workflow uses `actions/configure-pages@v5` to automatically inject `SITE_URL` and `BASE_PATH`, so all links and assets work out of the box on both project sites (`https://<user>.github.io/<repo>/`) and custom domains.
# poc-dikta-single-choice-quizzes-astro
