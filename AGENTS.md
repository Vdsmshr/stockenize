# Project Rules

1. Stack: React, Vite, TypeScript, Tailwind CSS, React Router, Framer Motion.
2. This is a mobile-first PWA designed for a tall 9:21 portrait viewport. Never use hard-coded pixel heights for page layout; use `100dvh` and flexbox.
3. Use only the design tokens (colors, fonts, spacing, radius) defined in the Tailwind theme. Never hard-code hex colors in components.
4. Reusable UI components live in `src/components/ui`. Screens live in `src/screens`. Static data lives in `src/data`.
5. There is no backend. All data is imported from typed static files in `src/data`.
6. Do not change files unrelated to the current task.
