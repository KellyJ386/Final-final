# Ice Rink Management Platform - Complete Setup Guide

This guide will walk you through setting up the Ice Rink Management Platform from scratch.

## Prerequisites

- Node.js 20 or higher
- npm or yarn
- Git
- A Supabase account (free tier available)
- A code editor (VS Code recommended)

## Step 1: Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd Final-final

# Install dependencies for all packages
npm install
```

## Step 2: Set Up Supabase

### 2.1 Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in the project details:
   - **Name**: Ice Rink Management (or your preferred name)
   - **Database Password**: Choose a strong password
   - **Region**: Select closest to your users
4. Click "Create new project" and wait for setup to complete

### 2.2 Run Database Migrations

1. In your Supabase project dashboard, go to the **SQL Editor**
2. Copy the contents of `supabase/migrations/001_initial_schema.sql`
3. Paste into the SQL Editor and click "Run"
4. Repeat for `supabase/migrations/002_row_level_security.sql`

### 2.3 Create Demo Users

1. Go to **Authentication** → **Users** in Supabase dashboard
2. Click "Add user" → "Create new user"
3. Create the following users:

   **Admin User:**
   - Email: `demo@icerink.com`
   - Password: `demo123`
   - Auto Confirm User: Yes
   - Copy the User UID

   **Ice Technician:**
   - Email: `tech@icerink.com`
   - Password: `demo123`
   - Auto Confirm User: Yes
   - Copy the User UID

   **Operations Manager:**
   - Email: `manager@icerink.com`
   - Password: `demo123`
   - Auto Confirm User: Yes
   - Copy the User UID

### 2.4 Load Seed Data

1. Open `supabase/seed.sql`
2. Replace the user IDs in the INSERT statements with the UIDs you copied
3. Go to SQL Editor in Supabase dashboard
4. Paste the modified seed.sql and run it

### 2.5 Get API Credentials

1. Go to **Settings** → **API** in your Supabase dashboard
2. Copy the following values:
   - **Project URL** (something like `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`) - keep this secret!

## Step 3: Configure Environment Variables

### 3.1 Frontend Configuration

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Create `.env.local` file:
   ```bash
   cp .env.example .env.local
   ```

3. Edit `.env.local` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   VITE_API_URL=http://localhost:3001
   VITE_ENV=development
   ```

### 3.2 Backend Configuration

1. Navigate to the backend directory:
   ```bash
   cd ../backend
   ```

2. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

3. Edit `.env` and add your Supabase credentials:
   ```env
   PORT=3001
   NODE_ENV=development

   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_KEY=your-service-role-key-here
   SUPABASE_ANON_KEY=your-anon-key-here

   CORS_ORIGIN=http://localhost:5173

   JWT_SECRET=your-random-secret-key-here
   ```

## Step 4: Build Shared Package

The shared types package must be built before running the app:

```bash
cd ../shared
npm run build
cd ..
```

## Step 5: Start Development Servers

### Option A: Start All Services Together (Recommended)

From the root directory:

```bash
npm run dev
```

This will start both frontend and backend concurrently.

### Option B: Start Services Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Step 6: Access the Application

1. Open your browser and go to http://localhost:5173
2. Log in with demo credentials:
   - Email: `demo@icerink.com`
   - Password: `demo123`

## Step 7: Verify Everything Works

### Test Ice Depth Measurement
1. Navigate to **Ice Depth** from the dashboard
2. Click on grid cells to enter depth measurements
3. Add some notes
4. Click "Save All Measurements"
5. Go to "View History" to see your saved measurement

### Test Incident Reporting
1. Navigate to **Incidents** from the dashboard
2. Click "+ Report Incident"
3. Fill out the incident form
4. Submit the report
5. Verify it appears in the incidents list

### Test Checklists
1. Navigate to **Checklists** from the dashboard
2. Click "Start" on one of the pre-loaded templates
3. Check off a few items
4. Add notes to an item
5. Complete the checklist

## Troubleshooting

### "Missing Supabase environment variables"
- Ensure you've created `.env.local` in frontend and `.env` in backend
- Verify the environment variables are correctly named
- Restart the development servers

### Database connection errors
- Check that your Supabase project is active
- Verify the SUPABASE_URL and keys are correct
- Ensure migrations were run successfully

### "User profile not found" error
- Make sure you created users in Supabase Auth
- Verify you ran the seed.sql with correct user UIDs
- Check the `users` table has entries

### Frontend can't connect to backend
- Ensure backend is running on port 3001
- Check VITE_API_URL in frontend .env.local
- Verify CORS_ORIGIN in backend .env

### Build errors in shared package
- Navigate to `shared` directory
- Run `npm run build`
- Check for TypeScript errors

## Next Steps

### Customize for Your Organization

1. **Update Organization Data:**
   - Go to Supabase dashboard → Table Editor → `organizations`
   - Update the demo organization with your facility info

2. **Create Real Users:**
   - Add actual staff members through Supabase Auth
   - Assign appropriate roles

3. **Create Your Checklist Templates:**
   - Navigate to Checklists → Manage Templates
   - Create templates specific to your facility

### Deploy to Production

See the separate [DEPLOYMENT.md](./DEPLOYMENT.md) guide for instructions on deploying to:
- Frontend: Vercel
- Backend: Railway or Render
- Database: Supabase (production project)

## Getting Help

If you encounter issues:

1. Check the [troubleshooting section](#troubleshooting) above
2. Review the [main README](../README.md) for additional information
3. Check Supabase logs in the dashboard
4. Review browser console for errors
5. Check backend terminal for error logs

## Development Tips

### Hot Reloading
Both frontend and backend support hot reloading. Changes to code will automatically restart the servers.

### Database Changes
If you modify the database schema:
1. Create a new migration file in `supabase/migrations/`
2. Run it in Supabase SQL Editor
3. Update shared types if needed
4. Rebuild shared package: `cd shared && npm run build`

### Testing Different Roles
Log out and log in with different demo users to test role-based access:
- `demo@icerink.com` - Admin
- `tech@icerink.com` - Ice Technician
- `manager@icerink.com` - Operations Manager

Happy building! 🏒
