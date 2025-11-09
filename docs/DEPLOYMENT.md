# Deployment Guide

This guide covers deploying the Ice Rink Management Platform to production.

## Architecture Overview

**Frontend**: Deployed to Vercel (or Netlify)
**Backend**: Deployed to Railway (or Render)
**Database**: Supabase (production project)

## Prerequisites

- GitHub repository with your code
- Vercel account
- Railway account (or Render)
- Production Supabase project

## Step 1: Create Production Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Choose a production-appropriate name (e.g., "ice-rink-prod")
3. Select a region close to your users
4. Use a strong database password and save it securely
5. Wait for project creation to complete

### Run Migrations

1. Go to SQL Editor in your production Supabase project
2. Run the migrations in order:
   - `001_initial_schema.sql`
   - `002_row_level_security.sql`
3. Create your production users in Authentication
4. Optionally run seed.sql with production data

### Configure Authentication

1. Go to **Authentication** → **Settings**
2. Set **Site URL** to your production frontend URL
3. Add **Redirect URLs** for your production domain
4. Configure email templates as needed

## Step 2: Deploy Backend to Railway

### 2.1 Connect GitHub Repository

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository
5. Select the `backend` directory as root

### 2.2 Configure Environment Variables

Add the following environment variables in Railway:

```env
NODE_ENV=production
PORT=3001

SUPABASE_URL=https://your-production-project.supabase.co
SUPABASE_SERVICE_KEY=your-production-service-key
SUPABASE_ANON_KEY=your-production-anon-key

CORS_ORIGIN=https://your-frontend-domain.vercel.app

JWT_SECRET=your-secure-random-secret
```

### 2.3 Configure Build Settings

- **Root Directory**: `backend`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`

### 2.4 Deploy

Railway will automatically deploy when you push to your main branch.

Note your backend URL (something like `https://your-app.railway.app`)

## Step 3: Deploy Frontend to Vercel

### 3.1 Connect GitHub Repository

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select the repository

### 3.2 Configure Project Settings

- **Framework Preset**: Vite
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

### 3.3 Configure Environment Variables

Add the following environment variables in Vercel:

```env
VITE_SUPABASE_URL=https://your-production-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-production-anon-key
VITE_API_URL=https://your-backend.railway.app
VITE_ENV=production
```

### 3.4 Deploy

Click "Deploy" and wait for the build to complete.

## Step 4: Update CORS in Backend

After deploying frontend, update the backend's CORS_ORIGIN:

1. Go to Railway dashboard
2. Navigate to your backend service
3. Update `CORS_ORIGIN` to your Vercel URL: `https://your-app.vercel.app`
4. Redeploy the backend

## Step 5: Configure Custom Domain (Optional)

### Frontend (Vercel)

1. Go to your project settings in Vercel
2. Navigate to "Domains"
3. Add your custom domain (e.g., `app.yourdomain.com`)
4. Follow Vercel's instructions to configure DNS

### Backend (Railway)

1. Go to your backend service in Railway
2. Navigate to "Settings" → "Domains"
3. Add custom domain (e.g., `api.yourdomain.com`)
4. Configure DNS as instructed

After adding custom domains, update:
- Backend `CORS_ORIGIN` to your frontend custom domain
- Frontend `VITE_API_URL` to your backend custom domain

## Step 6: Set Up Monitoring

### Application Monitoring

Consider adding:
- **Sentry** for error tracking
- **LogRocket** for session replay
- **Vercel Analytics** for frontend metrics
- **Railway logs** for backend monitoring

### Database Monitoring

Supabase provides built-in monitoring:
1. Go to Supabase dashboard
2. Check **Database** → **Replication** for health
3. Review **Logs** for queries and errors
4. Set up **Webhooks** for critical events

## Step 7: Configure Backups

### Database Backups

Supabase Pro includes automatic daily backups. For free tier:

1. Set up a cron job to export data
2. Use Supabase CLI or API to create backups
3. Store backups in secure cloud storage

### Application Backups

- GitHub contains your codebase
- Environment variables should be documented securely
- Consider using a password manager for secrets

## Step 8: Security Checklist

Before going live, verify:

- [ ] All environment variables are set correctly
- [ ] No sensitive data in Git repository
- [ ] CORS is properly configured
- [ ] Row-level security policies are active
- [ ] HTTPS is enabled on all endpoints
- [ ] Supabase service key is only in backend
- [ ] API rate limiting is configured
- [ ] Database backup strategy is in place
- [ ] Error logging is configured
- [ ] User authentication is working
- [ ] Password reset flow works

## Alternative Deployment Options

### Backend Alternatives

**Render**:
- Similar to Railway
- Good free tier
- Easy deployment from Git

**Fly.io**:
- Global edge deployment
- Good for low latency
- Docker-based

**DigitalOcean App Platform**:
- Simple pricing
- Good performance
- Easy scaling

### Frontend Alternatives

**Netlify**:
- Similar to Vercel
- Good CI/CD
- Great for static sites

**Cloudflare Pages**:
- Free tier available
- Excellent global CDN
- Fast builds

## Continuous Deployment

Both Vercel and Railway support automatic deployments:

1. Push to `main` branch triggers production deploy
2. Create a `staging` branch for pre-production testing
3. Use pull request previews for testing changes
4. Set up branch protection rules in GitHub

## Scaling Considerations

### Database Scaling (Supabase)

- **Free tier**: Up to 500MB database
- **Pro tier**: Up to 8GB, auto-scaling available
- Monitor usage in Supabase dashboard
- Optimize queries with proper indexes
- Use connection pooling for better performance

### Backend Scaling (Railway)

- Start with smallest instance
- Monitor CPU and memory usage
- Scale vertically (bigger instance) first
- Scale horizontally (multiple instances) if needed
- Add Redis for caching if required

### Frontend Scaling (Vercel)

- Vercel handles scaling automatically
- CDN ensures global performance
- Monitor bandwidth usage
- Optimize assets (images, fonts)
- Use code splitting for faster loads

## Monitoring Performance

### Key Metrics to Track

1. **Frontend**:
   - Page load time
   - Time to interactive
   - Core Web Vitals
   - Error rates

2. **Backend**:
   - API response time
   - Error rates
   - CPU/Memory usage
   - Database query performance

3. **Database**:
   - Query performance
   - Connection pool usage
   - Storage usage
   - Active connections

## Troubleshooting Production Issues

### Frontend Issues

**White screen / Loading forever**:
- Check browser console for errors
- Verify environment variables
- Check API connectivity

**Authentication not working**:
- Verify Supabase URL and keys
- Check redirect URLs in Supabase
- Ensure cookies are enabled

### Backend Issues

**500 errors**:
- Check Railway logs
- Verify environment variables
- Check Supabase connection

**CORS errors**:
- Update CORS_ORIGIN in backend
- Verify frontend domain is correct
- Check request headers

### Database Issues

**Slow queries**:
- Review query plans in Supabase
- Add indexes where needed
- Optimize RLS policies

**Connection errors**:
- Check connection limits
- Verify service key
- Review firewall settings

## Support Resources

- **Vercel Docs**: https://vercel.com/docs
- **Railway Docs**: https://docs.railway.app
- **Supabase Docs**: https://supabase.com/docs
- **GitHub Issues**: Report bugs and ask questions

## Post-Deployment

After successful deployment:

1. Test all critical features in production
2. Set up monitoring and alerts
3. Document any production-specific configurations
4. Train staff on using the production system
5. Plan for regular updates and maintenance
6. Monitor usage and gather feedback
7. Create a maintenance schedule

Congratulations on deploying your Ice Rink Management Platform! 🎉
