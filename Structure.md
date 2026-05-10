# TextileOps Current File Structure

`	ext
TextileOS/
├── .env
├── .env.local
├── .gitignore
├── Answers.md
├── Application_Preview_26001000050.pdf
├── dev.db
├── eslint.config.mjs
├── legacy-v1
│   ├── about
│   │   └── index.html
│   ├── contact
│   │   └── index.html
│   ├── index.html
│   ├── main.js
│   ├── package.json
│   ├── style.css
│   └── thanks
│       └── index.html
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── prisma
│   ├── dev.db
│   └── schema.prisma
├── public
│   ├── hero-bg.png
│   └── logo.svg
├── src
│   ├── app
│   │   ├── (dashboard)
│   │   │   ├── analytics
│   │   │   │   └── page.tsx
│   │   │   ├── approvals
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]
│   │   │   │       └── page.tsx
│   │   │   ├── audit-logs
│   │   │   │   └── page.tsx
│   │   │   ├── billing
│   │   │   │   └── page.tsx
│   │   │   ├── clients
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]
│   │   │   │       └── page.tsx
│   │   │   ├── dashboard
│   │   │   │   ├── new-request-button.tsx
│   │   │   │   └── page.tsx
│   │   │   ├── documents
│   │   │   │   └── page.tsx
│   │   │   ├── help
│   │   │   │   └── page.tsx
│   │   │   ├── integrations
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   ├── notifications
│   │   │   │   └── page.tsx
│   │   │   ├── projects
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]
│   │   │   │       └── page.tsx
│   │   │   ├── reports
│   │   │   │   └── page.tsx
│   │   │   ├── revisions
│   │   │   │   └── page.tsx
│   │   │   ├── samples
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]
│   │   │   │       └── page.tsx
│   │   │   ├── settings
│   │   │   │   └── page.tsx
│   │   │   ├── tasks
│   │   │   │   └── page.tsx
│   │   │   ├── team
│   │   │   │   └── page.tsx
│   │   │   └── vendors
│   │   │       └── page.tsx
│   │   ├── actions
│   │   │   ├── activity.ts
│   │   │   ├── approvals.ts
│   │   │   ├── bulk.ts
│   │   │   ├── notifications.ts
│   │   │   └── samples.ts
│   │   ├── api
│   │   │   ├── auth
│   │   │   │   └── [...nextauth]
│   │   │   │       └── route.ts
│   │   │   ├── search
│   │   │   │   └── route.ts
│   │   │   └── upload
│   │   │       └── route.ts
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── login
│   │   │   └── page.tsx
│   │   ├── page.tsx
│   │   ├── pricing
│   │   │   └── page.tsx
│   │   └── signup
│   │       └── page.tsx
│   ├── components
│   │   ├── layout
│   │   │   ├── global-search.tsx
│   │   │   └── sidebar.tsx
│   │   ├── providers
│   │   │   └── query-provider.tsx
│   │   └── ui
│   │       ├── avatar-group.tsx
│   │       ├── badge.tsx
│   │       ├── csv-importer.tsx
│   │       ├── data-table.tsx
│   │       ├── empty-state.tsx
│   │       ├── filter-bar.tsx
│   │       ├── modal.tsx
│   │       ├── page-header.tsx
│   │       ├── progress-bar.tsx
│   │       ├── quick-actions.tsx
│   │       ├── skeleton.tsx
│   │       ├── stat-card.tsx
│   │       ├── tabs.tsx
│   │       └── toast-container.tsx
│   ├── hooks
│   │   └── use-toast.ts
│   ├── lib
│   │   ├── audit.ts
│   │   ├── auth.ts
│   │   ├── email.ts
│   │   ├── pdf.ts
│   │   ├── permissions.ts
│   │   ├── prisma.ts
│   │   ├── s3.ts
│   │   ├── store.ts
│   │   ├── supabase.ts
│   │   └── utils.ts
│   ├── middleware.ts
│   ├── services
│   │   ├── approvals.ts
│   │   ├── clients.ts
│   │   ├── notifications.ts
│   │   ├── projects.ts
│   │   ├── samples.ts
│   │   ├── tasks.ts
│   │   └── vendors.ts
│   └── types
│       ├── index.ts
│       └── next-auth.d.ts
├── tsconfig.json
└── tsconfig.tsbuildinfo
`
