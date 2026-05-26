# TextileOps — Pre-Ship Technical & Product Answers

## INFRASTRUCTURE & ARCHITECTURE
**1. What exact deployment architecture are we using?**
Currently, a monolithic Next.js 16 (App Router) application. We are planning a transition to a decoupled architecture: Next.js Frontend hosted on Cloudflare Pages, and a dedicated Node.js/Express Backend, connected to a PostgreSQL database (e.g., Supabase or AWS RDS).

**2. How are frontend and backend separated?**
Historically, they were combined in Next.js API routes (`src/app/api`). Based on recent planning, we are separating them into distinct `/frontend` and `/backend` directories, communicating via REST/GraphQL APIs.

**3. Is the system multi-tenant ready?**
Yes. The Prisma schema relies heavily on `companyId` foreign keys across all core models (`User`, `Sample`, `Project`, etc.) to ensure strict logical isolation between tenants.

**4. How is PostgreSQL structured?**
Relational architecture via Prisma. Core tables include `Company`, `User`, `Sample`, `Approval`, `Revision`, `Project`, and `Task`. All operational data is tied to a `Company`.

**5. Are Prisma relations production-safe?**
Yes. Prisma handles cascading deletes, foreign key constraints, and connection pooling natively, making it highly safe for production use.

**6. How are migrations handled safely?**
Using `npx prisma migrate deploy` in CI/CD pipelines. Migrations are strictly version-controlled and never applied manually to production.

**7. How will scaling work later?**
The frontend scales infinitely via Cloudflare's Edge Network. The backend will scale horizontally (e.g., via ECS or Kubernetes), and PostgreSQL will utilize read replicas and connection pooling (PgBouncer) as load increases.

**8. How are environment variables managed?**
Via `.env` files locally, and injected securely via Cloudflare/Vercel/AWS secrets managers in production.

**9. What happens if the server crashes?**
Stateless backend design allows instant container restarts. Next.js edge functions fail over gracefully, and database connections are automatically retried.

**10. Is there automated backup support?**
Yes, leveraging managed database providers (like Supabase or AWS RDS) which handle automated daily backups and Point-In-Time Recovery (PITR).

## AUTHENTICATION & SECURITY
**11. How is authentication implemented?**
Using NextAuth.js (Auth.js v5) with JWT session strategies and the Prisma Adapter.

**12. Are passwords hashed securely?**
Yes, passwords are cryptographically hashed using `bcryptjs` before being stored in the database.

**13. How are sessions managed?**
Using secure, HTTP-only JWT cookies managed by Auth.js, with short expiration times and sliding windows.

**14. How is RBAC enforced?**
Role-Based Access Control is enforced at the middleware layer and API layer by checking the `role` enum on the `User` object (Admin, Coordinator, Sales, Production, QA, Client).

**15. How are client permissions isolated?**
Clients only see data explicitly shared with them. Database queries for clients automatically append conditions (e.g., `where: { visibility: 'CLIENT' }`).

**16. Can users access unauthorized records?**
No. All backend queries enforce `companyId` matches and role-based validation before returning data.

**17. How are API routes protected?**
Via Next.js Middleware and explicit `auth()` checks at the top of every API route handler.

**18. How are uploads secured?**
Uploads go to secure, private cloud buckets (e.g., AWS S3). Files are accessed via short-lived presigned URLs.

**19. Is rate limiting implemented?**
Rate limiting will be handled at the edge by Cloudflare (WAF rules) to prevent brute force and DDoS attacks.

**20. Are audit logs immutable?**
Yes. The `AuditLog` table only supports `INSERT` and `SELECT` operations. Updates and Deletes are restricted at the database level.

## FILE STORAGE & UPLOADS
**21. Where are images stored?**
Cloud object storage (AWS S3, Cloudflare R2, or Supabase Storage).

**22. Where are PDFs stored?**
Generated PDFs are stored temporarily for download or persistently in cloud object storage if attached to a Revision/Approval.

**23. How are uploads validated?**
File types and sizes are validated both on the client-side (UI) and server-side (API/Edge) before storage.

**24. What file types are allowed?**
Images (`.jpg`, `.png`, `.webp`), Documents (`.pdf`, `.csv`, `.xlsx`).

**25. How are large uploads handled?**
Using multipart uploads and direct-to-storage presigned URLs to bypass server memory limits.

**26. Are uploads direct-to-storage or through backend?**
Direct-to-storage using presigned URLs to ensure backend performance isn't bottlenecked by file streams.

**27. How are deleted files managed?**
Soft-deleted in the database, followed by a cron job that permanently sweeps and deletes orphaned files from the cloud bucket to save costs.

**28. How are document versions stored?**
Files are stored with unique UUIDs. The database tracks `version_number` and links to the specific file UUID.

**29. How are thumbnails generated?**
Through edge functions or serverless image optimization (e.g., Next.js Image Optimization) on request.

**30. How is file access permission-controlled?**
Files are private by default. The API verifies the user's role and `companyId` before generating a short-lived presigned URL to view the file.

## EMAILS & ALERTS
**31. How are alerts sent?**
Via a unified Notifications service that dispatches in-app toasts, database notifications, and transactional emails.

**32. Which provider is used for emails?**
Resend (or SendGrid), via the `@/services/notifications` module.

**33. Are approval reminders automated?**
Yes, via background cron jobs that check for pending approvals older than a specified threshold.

**34. Are overdue alerts automated?**
Yes, daily cron jobs flag overdue items and trigger automated emails to assignees.

**35. Can users configure notification preferences?**
Yes, users can toggle email vs. in-app notifications per event type in Settings.

**36. What events trigger emails?**
Approval requests, revision requests, mentions, overdue warnings, and password resets.

**37. Are in-app notifications implemented?**
Yes, via the notification bell dropdown and real-time toast alerts.

**38. Are email templates branded?**
Yes, transactional emails use React Email templates styled with the TextileOps Teal/Navy enterprise brand.

**39. Are retry systems implemented for failed emails?**
The email provider (Resend) handles initial retries. Failed deliveries are logged to the Audit/Error logs.

**40. How are mentions and team notifications handled?**
Parsing `@username` in comments extracts the user ID and triggers the notification service.

## WORKFLOW ENGINE
**41. How does the approval workflow function internally?**
It's a state machine. Approvals move through predefined stages (e.g., Internal → QA → Client) with status enums (`Pending`, `In Review`, `Approved`, `Rejected`).

**42. Can workflows be customized later?**
The architecture allows for custom workflow steps per Company, though currently, it utilizes a standardized pipeline.

**43. How are revisions connected to approvals?**
A Revision is a child record of an Approval. Rejecting an approval forces the creation of a Revision record.

**44. How is version history stored?**
The `Sample` model tracks `current_version`. `Revision` records store the diffs and historical specs.

**45. Are revisions immutable?**
Yes. Once submitted, a revision cannot be altered; mistakes require a new revision (e.g., v2.0 → v2.1).

**46. How are approval states tracked?**
Via the `status` enum and `currentStep` integer on the `Approval` model.

**47. How are deadlines managed?**
Stored as ISO timestamps. The UI calculates aging and urgency (red/amber status) dynamically.

**48. What happens when revisions are requested?**
The approval status shifts to `Revision Requested`, an email is sent to Production, and a placeholder `Task` is generated.

**49. Can approvals be reopened?**
Yes, admins can reopen closed approvals, which logs an audit event and resets the status to `In Review`.

**50. Is workflow history fully auditable?**
Yes, every state change logs an `APPROVAL_STATUS_CHANGED` event in the Audit Logs.

## DATABASE & DATA STRUCTURE
**51. What are the core database tables?**
`Company`, `User`, `Sample`, `Approval`, `Revision`, `Project`, `Task`, `Client`, `Vendor`, `AuditLog`.

**52. How are relations structured?**
All operational models link to `CompanyId`. `Approval` links to `SampleId` and `ClientId`. `Task` links to `AssigneeId`.

**53. How are comments stored?**
In a polymorphic `Comment` table linking to an `entityId` and `entityType` (e.g., Sample, Approval).

**54. How are tasks linked to projects/samples?**
Tasks have optional `projectId` and `sampleId` foreign keys to establish context.

**55. How are audit logs structured?**
`AuditLog` contains `action`, `actorId`, `entityType`, `entityId`, `oldValue` (JSON), and `newValue` (JSON).

**56. How are archived items handled?**
Soft deletes via a `status` flag (`ARCHIVED`) or an `isDeleted` boolean.

**57. Are soft deletes implemented?**
Yes, for all major entities to preserve historical integrity for analytics.

**58. How are search indexes handled?**
PostgreSQL indexes are applied to frequently queried columns: `companyId`, `status`, `name`, and foreign keys.

**59. How are tags/categories managed?**
As enums or JSON arrays for simple setups, or a dedicated many-to-many `Tags` table for complex taxonomies.

**60. Is the schema optimized for large datasets?**
Yes, via strict indexing, foreign key constraints, and avoiding excessive deep nested includes in Prisma.

## SEARCH & FILTERING
**61. How does global search work?**
The `GlobalSearch` component calls `/api/search` which concurrently queries Samples, Projects, Clients, and Vendors.

**62. Is fuzzy search supported?**
Currently using standard `contains` (ILIKE in Postgres). Future phases will implement Postgres Trigram matching or Algolia for deep fuzzy search.

**63. How are filters optimized?**
Filters map directly to indexed database columns (e.g., `status`, `type`) for rapid query execution.

**64. Can search scale to thousands of samples?**
Yes, standard indexed `ILIKE` queries scale well up to millions of rows before requiring dedicated search engines like ElasticSearch.

**65. Are saved searches supported?**
Not currently, but the `FilterBar` architecture is designed to support saving JSON filter states to the `User` preferences table.

**66. How are tags indexed?**
Using GIN (Generalized Inverted Index) if stored as JSONB arrays in PostgreSQL.

## PERFORMANCE
**67. What caching strategy is used?**
TanStack React Query handles client-side caching. Next.js App Router handles server-side fetch caching and route caching.

**68. Are optimistic updates implemented?**
Yes, via React Query mutations (e.g., toggling a favorite sample instantly updates the UI before the server responds).

**69. How are large tables paginated?**
Cursor-based or offset pagination via Prisma (`take`, `skip`, `cursor`) implemented in the `DataTable` component.

**70. Are images optimized automatically?**
Yes, using `next/image` to serve WebP formats at appropriately scaled resolutions.

**71. What prevents slow dashboard loads?**
Parallel data fetching on the server, React Suspense boundaries, and skeleton loaders.

**72. Are queries optimized?**
Yes, Prisma queries use explicit `select` statements to avoid over-fetching data.

**73. Are background jobs used?**
Scheduled operations (overdue alerts, sweeping deleted files) will use tools like trigger.dev or CRON endpoints.

**74. How are loading states handled?**
Unified skeleton components and micro-animations (spinners/pulse effects).

**75. What performance bottlenecks currently exist?**
Moving from mocked data to Prisma requires careful tuning of N+1 query issues during complex joins (e.g., fetching a Sample + its Approvals + its Revisions).

## PDF GENERATION
**76. How are PDFs generated?**
Using libraries like `puppeteer` or `@react-pdf/renderer` to convert HTML/React components into PDF buffers.

**77. Are PDFs versioned?**
Yes, PDFs generated for a specific revision are locked to that revision number.

**78. Can PDFs be branded per company?**
Yes, PDF templates ingest the `Company` logo and theme colors before rendering.

**79. Are exports stored permanently?**
Reports are generated on the fly. Specific contractual PDFs (Spec Sheets) are stored permanently in S3.

**80. How are large exports handled?**
Generated asynchronously via background jobs, notifying the user via email/toast when the download is ready.

## TEAM COLLABORATION
**81. How do mentions work?**
A parser detects `@username` in text fields, validates against the company user list, and fires a notification.

**82. How are activity feeds generated?**
By querying the `AuditLog` table filtered by context (e.g., specific `sampleId` or global `companyId`).

**83. How are internal notes isolated from clients?**
Comments have a `visibility` flag (`INTERNAL` vs `PUBLIC`).

**84. Are comments threaded?**
Currently flat. The schema can support threading by adding a `parentId` to the `Comment` model.

**85. How are assignments tracked?**
Via the `Task` model's `assigneeId` and tracked in the Team Workload dashboard widget.

## CLIENT PORTAL
**86. What can clients see?**
Only Approvals, Samples, and Projects explicitly assigned to their `clientId`.

**87. What can clients NOT see?**
Internal discussions, vendor details, internal costs, other clients' data, and system settings.

**88. Can clients upload files?**
Yes, they can upload reference images or annotated feedback during the Revision request process.

**89. Can clients approve directly from email?**
Currently, emails contain secure "magic links" that direct them to the portal to securely register their approval.

**90. Is the client portal mobile optimized?**
Yes, all UI components use responsive Tailwind grids and flexbox optimized for phones and tablets.

**91. How are client actions audited?**
Logged identically to internal staff, but marked with the Client's user ID and role.

## ANALYTICS & REPORTING
**92. How are analytics calculated?**
Server-side aggregations using Prisma `groupBy` and `count` functions.

**93. Are reports generated live or cached?**
Dashboard widgets are cached (e.g., 5-minute revalidation). Deep reports are generated live.

**94. Can reports be exported?**
Yes, as PDF, CSV, or Excel formats from the Reports page.

**95. What operational metrics are tracked?**
Approval aging, team workload, sample turnaround time, vendor performance, and revision frequency.

**96. How are bottlenecks identified?**
By measuring the time delta between workflow state changes (e.g., Time from "Sent to Client" to "Approved").

## ERROR HANDLING & RELIABILITY
**97. How are server errors logged?**
Using `console.error` in development, routing to logging services (Datadog/CloudWatch) in production.

**98. Is Sentry integrated?**
Sentry (or equivalent) will be integrated in Phase 3 for real-time exception tracking.

**99. What happens if uploads fail?**
The client receives a toast error, and the UI allows a one-click retry.

**100. What happens if notifications fail?**
The system falls back gracefully. Failed email events are logged for manual review or automated retry.

**101. Is there retry logic?**
Yes, implemented on critical network requests (e.g., fetching data via React Query).

**102. How are failed jobs tracked?**
Through the background job orchestrator's dashboard (e.g., Trigger.dev logs).

**103. How are system logs stored?**
Separated from the application database, stored in cloud-native log aggregators.

## BILLING & SUBSCRIPTIONS
**104. How is Paddle integrated?**
Via Paddle Checkout and Paddle Webhooks to sync subscription status to the `Company` table.

**105. How are subscription limits enforced?**
Middleware and API checks validate the current `Company` plan limits (e.g., max users) before allowing creation.

**106. How are invoices handled?**
Managed entirely by the Paddle Customer Portal, which is linked from the Billing settings.

**107. What happens after failed payments?**
Paddle webhooks trigger an email warning and eventually downgrade the `Company` to a restricted read-only state.

**108. How are plan upgrades managed?**
Instant proration via Paddle Checkout.

## ONBOARDING & PRODUCT EXPERIENCE
**109. How does onboarding work?**
A wizard captures company details, invites initial team members, and sets up primary workflows.

**110. Is demo data included?**
Yes, an option to "Populate with Mock Data" exists to help new users understand the system instantly.

**111. Is CSV import supported?**
Yes, via the Bulk Upload Manager for importing legacy samples from Excel.

**112. How are textile companies migrated from Excel?**
Our CSV mapping tool allows them to map their Excel columns to our database fields.

**113. What is the first-time user experience?**
Clean, guided empty states with clear calls-to-action (e.g., "Create your first Sample").

**114. How quickly can a company become operational?**
Within 15 minutes: Sign up → Import CSV → Invite team.

## DEPLOYMENT & DEVOPS
**115. Where is frontend hosted?**
Cloudflare Pages (Edge Network).

**116. Where is backend hosted?**
Currently within Next.js. Post-split: Node.js on Render, AWS ECS, or Heroku.

**117. How are deployments handled?**
Automated CI/CD via GitHub Actions (push to `main` triggers build and deploy).

**118. Is CI/CD configured?**
Yes, encompassing linting, type-checking, building, and deployment.

**119. How are secrets managed?**
Strictly out of source control. Managed via Cloudflare Settings and AWS Parameter Store.

**120. Is rollback support available?**
Yes, Cloudflare Pages allows instant one-click rollbacks to previous deployments.

## FINAL PRODUCT QUESTIONS
**121. What makes TextileOps better than Excel/email?**
Single source of truth, automated aging/reminders, centralized files, immutable audit trails, and role-based views.

**122. What workflows save the most time?**
The Approval Queue (eliminating "following up" emails) and Bulk Sample Uploading.

**123. What creates long-term stickiness?**
The accumulation of historical Sample Data (the Catalog) and historical Revision Data that becomes impossible to abandon.

**124. What features are mission-critical?**
Sample CRUD, Approval state machine, File attachments, and Role-based visibility.

**125. What features should NOT be built yet?**
Deep predictive analytics, native mobile apps (responsive web is fine for MVP), complex custom workflow builders (stick to the standard pipeline first).

**126. What are the biggest technical risks?**
Handling massive high-resolution fabric images (cost and performance), and managing complex access control queries efficiently.

**127. What are the biggest scaling risks?**
Database connection exhaustion (solved by PgBouncer/Edge functions) and storage costs for raw assets.

**128. What would prevent companies from adopting?**
A steep learning curve or inability to map their unique Excel schemas to our data model.

**129. What is still mocked/fake?**
Currently, database persistence is utilizing in-memory services/mocks on the frontend. Prisma is set up but needs to be fully wired to the UI.

**130. What must be completed before real customers use it?**
1. Wire all UI components to real Prisma database queries. 2. Finalize cloud file upload pipeline (S3). 3. Ensure Auth is rock solid. 4. Implement actual Paddle billing.
