# Glorious Todo

A solo-first, web-based task manager built with Next.js and Supabase.

## Features

- ✨ Magic-link email authentication
- 📝 Full CRUD task management (inbox)
- 📁 Project-based task organization (backlog)
- 📅 Due date support with visual badges
- 🎯 "Today" view for due/overdue tasks
- ✏️ Expandable inline task editing
- ⚡ Instant save (no save buttons)
- 🔀 Smart task routing (Inbox → Backlog)
- ✅ Completed tasks archive with pagination
- 📄 Load more (10 tasks per page)
- 🔄 Real-time sync across tabs
- 📱 Responsive grid layout
- 🔐 Secure authentication with Supabase
- 🛡️ Row-level security (RLS)

## Tech Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend/DB**: Supabase (PostgreSQL)
- **Authentication**: Supabase Magic Links
- **Hosting**: Vercel (coming soon)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- A Supabase account and project

### Setup

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd glorious-todo
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env.local
   ```

4. Edit `.env.local` and add your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://nlfayvhemuiournrqtvd.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-actual-anon-key-here
   ```

   **Important**: You need to replace `your-actual-anon-key-here` with your actual Supabase anonymous key. You can find this in your Supabase project dashboard under Settings > API.

5. Set up the database:
   - In your Supabase dashboard, go to SQL Editor
   - Copy and paste the SQL from `supabase-migration.sql`
   - Run the migration to create the `todos` table and RLS policies
   - **For Phase 3**: Also run the SQL from `supabase-phase3-migration.sql` to add project support
   - **For Stage 2**: Also run the SQL from `supabase-due-dates-migration.sql` to add due date support
   - **For Completed Tasks**: Also run the SQL from `supabase-updated-at-migration.sql` to add updated_at column and triggers

6. Run the development server:
   ```bash
   npm run dev
   ```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Usage

1. Navigate to the app - you'll be redirected to the login page
2. Enter your email address and click "Send Magic Link"
3. Check your email and click the magic link
4. You'll be redirected to the Inbox page
5. **Quick Capture**: Add tasks quickly in the Inbox (simple title-only input)
6. **Organization**: Click on Inbox tasks to add projects/due dates → moves to Backlog
7. **Planning**: Use Today page for tasks with projects and due dates (full form)
8. Navigate between Inbox, Today, and Backlog using the navigation bar
9. Click on any task to expand it and edit project/due date inline
10. View the Backlog as a clean list with project and due date badges
11. Check the Today page for tasks due today or overdue
12. Click the checkbox to mark tasks as done (moves to Completed section in Backlog)
13. View completed tasks at the bottom of the Backlog page
14. Use "Load More" to see additional completed tasks (10 per page)
15. Edit projects and due dates with instant saving (no save button needed)
16. Click outside a task or on another task to collapse it
17. Changes sync in real-time across browser tabs

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── backlog/        # Backlog page with project groups
│   ├── today/          # Today page with due/overdue tasks
│   ├── login/          # Login page
│   ├── layout.tsx      # Root layout with AuthProvider
│   ├── page.tsx        # Protected Inbox page with CRUD
│   └── globals.css     # Global styles
├── components/         # Reusable UI components
│   ├── AddTaskForm.tsx # Full form with project & date selection (Today page)
│   ├── SimpleAddTaskForm.tsx # Simple title-only form (Inbox page)
│   ├── ExpandableTaskItem.tsx # Expandable task with inline editing
│   ├── Navigation.tsx  # App navigation bar (Inbox|Today|Backlog)
│   ├── BacklogTaskItem.tsx # (Legacy) List-style task item with badges
│   └── TaskItem.tsx    # (Legacy) Individual task with optional due date badges
├── contexts/           # React contexts
│   └── AuthContext.tsx # Supabase auth state management
├── hooks/              # Custom React hooks
│   └── useTasks.ts     # Task CRUD, backlog, today, and project hooks
└── lib/               # Utility libraries
    └── supabase.ts    # Supabase client configuration
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key | Yes |

## Roadmap

- [x] Task CRUD operations ✨ **COMPLETED**
- [x] Projects and backlog organization ✨ **COMPLETED**
- [x] Due dates and Today view ✨ **COMPLETED**
- [ ] Task reminders and notifications
- [ ] Drag-and-drop functionality
- [ ] Advanced project features (descriptions, colors)
- [ ] Telegram integration
- [ ] AI-powered features
- [ ] Dark mode
- [ ] Mobile app

## Contributing

This is currently a solo project, but contributions are welcome!

## License

MIT
