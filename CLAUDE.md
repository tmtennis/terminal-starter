# Terminal Starter

Bloomberg terminal-style real-time analysis dashboard. Generic starter template — clone and build any data-driven dashboard on top.

## Quick Start

```bash
cd ~/terminal-starter

# Frontend (terminal 1)
npm install
npm run dev    # localhost:3000, proxies /api/py → :8000

# Backend (terminal 2)
pip install -r requirements.txt
cd src && uvicorn app:app --reload --port 8000
```

## Architecture

```
Next.js 16 (React 19, TypeScript) → FastAPI (Python) → Postgres
localhost:3000                       localhost:8000
```

- **Frontend**: Next.js 16 + React 19 + Tailwind 4 + SWR + Radix UI + Recharts
- **Backend**: FastAPI + psycopg2 connection pool
- **Auth**: Clerk (protects /dashboard/*)
- **DB**: Postgres (Neon/Supabase compatible)
- **Deploy**: Vercel (hybrid Next.js + Python runtime, 30s timeout)

## Pages

| Route | Purpose |
|-------|---------|
| `/dashboard` | Main view: resizable split panels with example data |
| `/settings` | Display preferences |

## API Endpoints (all `/api/py/`)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/health` | GET | Health check |
| `/items` | GET | List items |
| `/items` | POST | Create item |
| `/items/{id}` | DELETE | Delete item |

## Project Structure

### Frontend
| File | Purpose |
|------|---------|
| `app/dashboard/page.tsx` | Main dashboard with resizable panels |
| `app/settings/page.tsx` | User settings page |
| `app/globals.css` | Theme system (dark/light, CSS vars) |
| `components/shared/Panel.tsx` | Reusable collapsible panel component |
| `components/shared/CommandPalette.tsx` | Cmd+K command palette |
| `components/dashboard/ExampleCard.tsx` | Example metric card |
| `components/layout/Header.tsx` | Header (branding, clock, theme toggle, auth) |
| `lib/api.ts` | Typed fetch wrappers + SSE stream consumer |
| `lib/types.ts` | TypeScript interfaces |
| `lib/utils.ts` | cn() + formatting helpers |
| `lib/settings.ts` | localStorage settings persistence |
| `lib/useMediaQuery.ts` | Responsive breakpoint hook |

### Backend
| File | Purpose |
|------|---------|
| `src/app.py` | FastAPI app + middleware + router mounting |
| `src/db.py` | Postgres pool + CRUD helpers |
| `src/routes/health.py` | GET /health |
| `src/routes/items.py` | Example CRUD router |

### Config
| File | Purpose |
|------|---------|
| `next.config.ts` | Rewrites /api/py/* → localhost:8000 |
| `vercel.json` | Python runtime, 30s timeout |
| `middleware.ts` | Clerk auth on /dashboard/* |
| `.env.local` | Clerk keys, Postgres URL |

## Theme System

The theme uses CSS custom properties that swap between light/dark modes. All colors are available as Tailwind classes:

- `text-ink`, `text-ink-secondary`, `text-ink-muted`, `text-ink-faint`
- `bg-panel`, `bg-panel-alt`, `bg-panel-hover`
- `border-stroke`, `border-stroke-light`
- `text-green`, `bg-green-dim` (accent)
- `text-red`, `bg-red-dim` (error/negative)
- `text-amber`, `bg-amber-dim` (warning)
- `text-blue`, `bg-blue-dim` (info)

## Key Patterns

### Panel Component
```tsx
<Panel title="My Section" collapsed={isCollapsed} onToggle={toggle} trailing={<RefreshButton />}>
  <YourContent />
</Panel>
```

### API Fetch with SWR
```tsx
const { data, isLoading } = useSWR("items", fetchItems, { refreshInterval: 30000 });
```

### SSE Streaming
```tsx
import { consumeSSEStream } from "@/lib/api";
const res = await fetch("/api/py/stream", { method: "POST", body: JSON.stringify(params) });
await consumeSSEStream(res, (text) => setText(prev => prev + text));
```

## Database Schema

### `items` table (example)
```sql
CREATE TABLE items (
    id         SERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    name       TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'pending'
);
```

## Dependencies

**Python**: fastapi, uvicorn, psycopg2-binary
**Node**: next 16, react 19, swr, recharts, @clerk/nextjs, @radix-ui/*, tailwindcss 4, cmdk, framer-motion, lucide-react, sonner

## Customization Guide

1. **Add a new page**: Create `app/your-page/page.tsx`, add to CommandPalette
2. **Add an API route**: Create `src/routes/your_route.py`, mount in `src/app.py`
3. **Add a DB table**: Add schema in `db.py`, create CRUD functions
4. **Customize branding**: Edit Header.tsx logo text, globals.css accent colors
5. **Add a panel**: Use `<Panel>` component in your dashboard page
6. **Remove auth**: Delete middleware.ts, remove ClerkProvider from layout.tsx
