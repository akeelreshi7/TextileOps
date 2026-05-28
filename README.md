# 🧵 TextileOps — Enterprise Textile Manufacturing SaaS

TextileOps is a modern, production-grade Multi-Tenant Software-as-a-Service (SaaS) platform built for textile manufacturers, brands, coordinators, and clients. It streamlines fabric sampling, approval pipelines, revision tracking, vendor management, task allocation, and real-time document storage.

---

## 🏗️ Production Architecture & Stack

TextileOps is designed for scalability, absolute data isolation, and high performance.

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend & Backend** | [Next.js 16 (App Router)](https://nextjs.org/) | Combined application layer optimized for SSR/Server Actions and edge execution |
| **Database ORM** | [Prisma](https://www.prisma.io/) | Database modeling, schema migrations, and type-safe query building |
| **Database** | [Supabase PostgreSQL](https://supabase.com/) | Relational database with connection pooling and scale resilience |
| **Authentication** | [NextAuth.js (Auth.js v5)](https://authjs.dev/) | Session management with JWT strategy and Prisma adapter |
| **Primary Storage** | [Cloudflare R2](https://www.cloudflare.com/developer-platform/r2/) | Cost-effective, S3-compatible cloud object storage for fabric photos, revisions, and spec sheets |
| **Payments & Billing** | [Paddle](https://paddle.com/) | Global payment processing, billing portals, and recurring subscription cycles |
| **Email Deliverability** | [Resend](https://resend.com/) | Transactional email notification triggers and custom templates |
| **Styling & UI** | [Tailwind CSS v4](https://tailwindcss.com/) + [Framer Motion](https://www.framer.com/motion/) | Modern utility-first CSS styling and fluid user interface micro-animations |
| **Hosting & CDN** | [Vercel](https://vercel.com/) | Main deployment target coupled with Cloudflare CDN/DNS |

---

## 🔒 Security & Data Isolation

1. **Logical Multi-Tenancy**: All primary operational tables reference a `companyId` constraint. Queries strictly filter records based on the user's active tenant to guarantee total tenant isolation.
2. **Role-Based Access Control (RBAC)**: Supports roles (`admin`, `coordinator`, `sales`, `production`, `qa`, `client`). Enforced at the middleware level and in API routes.
3. **Password Security**: Passwords are hashed using `bcryptjs` prior to storage.
4. **Presigned Cloud Uploads**: Files uploaded to Cloudflare R2 are kept private. Users access them via secure, short-lived presigned URLs generated server-side.
5. **Immutable Audit Logs**: Changes in critical records (such as approvals) trigger log inserts in an `AuditLog` table which restricts updates/deletes at the database level.

---

## 📁 Key File Structure

- [package.json](file:///c:/Users/AKEEL%20ASHRAF/OneDrive/Desktop/TextileOS/package.json) — Scripts, project dependencies, and environment definitions.
- [prisma/schema.prisma](file:///c:/Users/AKEEL%20ASHRAF/OneDrive/Desktop/TextileOS/prisma/schema.prisma) — Database schema definition housing models for tenants, users, samples, approvals, tasks, and audit logs.
- [src/app/actions/auth.ts](file:///c:/Users/AKEEL%20ASHRAF/OneDrive/Desktop/TextileOS/src/app/actions/auth.ts) — Server actions for handling user registration, tenant linkage, and validation.
- [src/lib/r2.ts](file:///c:/Users/AKEEL%20ASHRAF/OneDrive/Desktop/TextileOS/src/lib/r2.ts) — Core setup for the S3-compatible Cloudflare R2 client using `@aws-sdk/client-s3`.
- [src/server/storage/r2.ts](file:///c:/Users/AKEEL%20ASHRAF/OneDrive/Desktop/TextileOS/src/server/storage/r2.ts) — Helper routines for creating secure presigned URLs for upload, download, and deletion.

---

## 🚀 Getting Started Locally

### 1. Prerequisites
Ensure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v20+ recommended)
* [npm](https://www.npmjs.com/) or another package manager
* Access to a Supabase Postgres instance or local PostgreSQL db
* A Cloudflare R2 bucket

### 2. Installation
Clone the repository and install all dependencies:
```bash
git clone https://github.com/akeelreshi7/TextileOps.git
cd TextileOS
npm install
```

### 3. Environment Variables
Create a `.env.local` file in the root directory. Copy the required variables (do **not** check this file into Git):

```env
# Database Connections
# For production/poolers: Database connection URL (typically port 6543)
DATABASE_URL="postgresql://..."
# Direct database URL for running migrations (typically port 5432)
DIRECT_URL="postgresql://..."

# NextAuth Configuration
NEXTAUTH_SECRET="your-nextauth-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Cloudflare R2 Configuration
R2_ACCESS_KEY_ID="your-r2-access-key-id"
R2_SECRET_ACCESS_KEY="your-r2-secret-access-key"
R2_BUCKET_NAME="your-r2-bucket-name"
R2_ENDPOINT="https://<account-id>.r2.cloudflarestorage.com"
R2_PUBLIC_URL="https://<subdomain>.cloudfront.net"

# Third-party Integrations
PADDLE_API_KEY="your-paddle-api-key"
RESEND_API_KEY="your-resend-api-key"
```

### 4. Database Setup & Migrations
Before running the application, make sure your database schema is up-to-date and seeded with initial demo data.

> [!NOTE]
> On Windows machines, PowerShell security policies might block standard `npx` commands. As a workaround, you can run CLI binaries directly using `node` paths:

* **Validate Schema**:
  ```bash
  node ./node_modules/prisma/build/index.js validate
  ```
* **Push/Deploy Migrations**:
  ```bash
  node ./node_modules/prisma/build/index.js migrate dev
  ```
* **Seed Database**:
  ```bash
  npm run seed
  ```

### 5. Running the Application
To launch the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🛠️ Build and Deployment

### Production Build
To test the build locally before deploying:
```bash
npm run build
```
This script will trigger Prisma schema generation (`prisma generate`) and build the static Next.js pages.

### Deployment Targets
* **Frontend**: Deploy on [Vercel](https://vercel.com/). Ensure your environment variables are added in the Vercel Dashboard project settings.
* **Database**: Set up on [Supabase](https://supabase.com/). Point the environment connection variables in Vercel to your Supabase instance.
* **Asset Storage**: Set up on [Cloudflare R2](https://www.cloudflare.com/developer-platform/r2/) and attach bucket policies correctly.
