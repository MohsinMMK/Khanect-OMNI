# Khanect Omni Health

**Multi-tenant Hospital Management SaaS Platform**

Khanect Omni Health is a role-based, multi-tenant operating system for hospitals. It segments the hospital experience into four distinct personas to reduce cognitive load and improve operational efficiency.

## Latest Update (February 14, 2026)

- Added runtime color theme system with 5 palettes: `slate`, `warm`, `cool`, `sage`, `rose`.
- Added theme persistence and sync:
  - color theme: `localStorage['app-color-theme']`
  - font size: `localStorage['app-font-size']`
  - compact mode: `localStorage['app-compact-mode']`
- Appearance settings now controls:
  - light/dark/system mode
  - color theme selection
  - display settings (font size and compact mode)
- Continued semantic token cleanup across dashboard, auth, provider, facilities, documents, analytics, and statistics components.
- Current tokenization backlog reduced to a small remaining set of hardcoded color utilities.

## 🚀 Key Features

### 1. Command Center (Admin Persona)

- **Goal**: "See business health in 3 seconds"
- **Features**: Occupancy charts, financial metrics, staff heatmaps, global oversight.
- **Route**: `/super-admin` / `/dashboard`

### 2. Provider (Clinical Persona)

- **Goal**: "Reduce clicks, get to patient context immediately"
- **Features**: Swipeable patient cards, prioritized task streams, smart clinical alerts.
- **Route**: `/provider`

### 3. Fulfillment (Service Persona)

- **Goal**: "Process ticket, move to next"
- **Features**: Kanban boards for Pharmacy/Lab, inventory warnings, high-density queues.
- **Route**: `/fulfillment`

### 4. Taskmaster (Facilities Persona)

- **Goal**: "Job Open → Job Done"
- **Features**: Binary job completion, simple mobile-first UI for housekeeping/maintenance.
- **Route**: `/facilities`

### 5. Analytics Engine

- **Features**: Recharts-based visualization of occupancy, revenue, and efficiency trends.
- **Route**: `/analytics`

---

## 🛠 Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Auth**: Supabase Auth
- **Package Manager**: [Bun](https://bun.sh/)

---

## 🏁 Getting Started

### Prerequisites

- Node.js 18+ or Bun 1.0+
- Supabase Account

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/khanect/omni-health.git
   cd omni-health
   ```

2. **Install dependencies**

   ```bash
   bun install
   ```

3. **Environment Setup**
   Create a `.env.local` file:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run Development Server**
   ```bash
   bun dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Build & Deploy

To create a production build:

```bash
bun run build
```

To run the production build locally:

```bash
bun start
```

## 📄 License

Proprietary software developed by Khanect AI Automation Agency.
