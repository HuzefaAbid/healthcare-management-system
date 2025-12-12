# Deployment Guide

## Prerequisites
- GitHub account
- Vercel account
- MongoDB Atlas configured
- All services tested locally

## Part 1: Deploy Backend Services to Railway

Railway is recommended for Node.js backend services as it supports long-running processes better than Vercel for API services.

### 1. Sign Up for Railway

1. Go to https://railway.app
2. Sign up with GitHub
3. Authorize Railway to access your repositories

### 2. Deploy Auth Service

1. Click "New Project" → "Deploy from GitHub repo"
2. Select your repository
3. Click "Add Variables" and add:
   ```
   PORT=5001
   MONGODB_URI=your-mongodb-connection-string-for-auth
   JWT_SECRET=your-jwt-secret-key
   JWT_EXPIRE=7d
   NODE_ENV=production
   FRONTEND_URL=https://your-app.vercel.app
   ```
4. Set "Root Directory" to `services/auth-service`
5. Set "Start Command" to `npm start`
6. Click "Deploy"
7. Copy the deployed URL (e.g., `https://auth-service-production.up.railway.app`)

### 3. Deploy Appointment Service

1. Create another new project
2. Add variables:
   ```
   PORT=5002
   MONGODB_URI=your-mongodb-connection-string-for-appointments
   JWT_SECRET=your-jwt-secret-key
   NODE_ENV=production
   FRONTEND_URL=https://your-app.vercel.app
   AUTH_SERVICE_URL=https://auth-service-production.up.railway.app
   NOTIFICATION_SERVICE_URL=https://notification-service-production.up.railway.app
   ```
3. Set "Root Directory" to `services/appointment-service`
4. Set "Start Command" to `npm start`
5. Deploy and copy URL

### 4. Deploy Notification Service

1. Create another new project
2. Add variables:
   ```
   PORT=5003
   MONGODB_URI=your-mongodb-connection-string-for-notifications
   NODE_ENV=production
   ```
3. Set "Root Directory" to `services/notification-service`
4. Set "Start Command" to `npm start`
5. Deploy and copy URL

## Part 2: Deploy Frontend to Vercel

### Method 1: Via Vercel Dashboard (Recommended)

1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Configure project:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

4. Add Environment Variables:
   ```
   AUTH_SERVICE_URL=https://auth-service-production.up.railway.app
   APPOINTMENT_SERVICE_URL=https://appointment-service-production.up.railway.app
   NOTIFICATION_SERVICE_URL=https://notification-service-production.up.railway.app
   ```

5. Click "Deploy"
6. Wait for deployment to complete
7. Copy your frontend URL (e.g., `https://healthcare-app.vercel.app`)

### Method 2: Via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to project root
cd "d:\Web Lab Final"

# Login to Vercel
vercel login

# Deploy
vercel --prod

# Add environment variables via CLI
vercel env add AUTH_SERVICE_URL
vercel env add APPOINTMENT_SERVICE_URL
vercel env add NOTIFICATION_SERVICE_URL
```

## Part 3: Update Service URLs

After all deployments, update the `FRONTEND_URL` in Railway services:

1. Go to each Railway project
2. Update `FRONTEND_URL` to your Vercel URL
3. Redeploy each service

## Part 4: Test Deployment

1. Visit your Vercel URL
2. Register a new doctor account
3. Open incognito mode
4. Register a patient account
5. Book an appointment
6. Switch to doctor account and approve
7. Check if notifications are created

### Health Check URLs

Test if services are running:
- Auth: `https://auth-service-production.up.railway.app/health`
- Appointments: `https://appointment-service-production.up.railway.app/health`
- Notifications: `https://notification-service-production.up.railway.app/health`

## Alternative: Deploy All to Vercel

If you prefer using only Vercel:

### Create vercel.json for Each Service

**Auth Service** (`services/auth-service/vercel.json`):
```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/server.js"
    }
  ]
}
```

Repeat for other services and deploy each separately.

## Environment Variables Checklist

### Backend Services
- [x] MongoDB connection strings (3 different databases)
- [x] JWT_SECRET (same across auth and appointment services)
- [x] Service URLs (after deployment)
- [x] FRONTEND_URL
- [x] NODE_ENV=production

### Frontend
- [x] AUTH_SERVICE_URL
- [x] APPOINTMENT_SERVICE_URL
- [x] NOTIFICATION_SERVICE_URL

## Post-Deployment

### 1. Update CORS Settings

Make sure CORS allows your production frontend URL in all backend services.

### 2. Enable HTTPS

All services should use HTTPS in production. Railway and Vercel provide this automatically.

### 3. Monitor Logs

- Railway: Check logs in dashboard
- Vercel: Check function logs in dashboard

### 4. Set Up Custom Domain (Optional)

**Vercel:**
1. Go to project settings
2. Click "Domains"
3. Add your custom domain

**Railway:**
1. Go to service settings
2. Click "Settings" → "Domains"
3. Add custom domain

## Troubleshooting

**"Failed to fetch"**
- Check if backend services are running
- Verify environment variables
- Check CORS settings

**"Authentication failed"**
- Ensure JWT_SECRET matches across services
- Check cookie settings (secure: true in production)

**"Cannot connect to MongoDB"**
- Verify connection strings
- Check MongoDB Atlas network access

**"Service unavailable"**
- Check Railway/Vercel logs
- Ensure services have restarted after env variable changes

## Cost Considerations

**Free Tier Limits:**
- Railway: 500 hours/month execution time (sufficient for 3 small services)
- Vercel: Unlimited bandwidth for personal projects
- MongoDB Atlas: 512MB storage (M0 free tier)

For production at scale, consider:
- Railway Pro ($5/month per project)
- Vercel Pro ($20/month)
- MongoDB Atlas M10 ($57/month)

## Security Checklist

- [x] All environment variables are set in deployment platforms
- [x] No secrets in source code
- [x] HTTPS enabled on all services
- [x] CORS restricted to your domain
- [x] MongoDB network access properly configured
- [x] Strong JWT secret (min 32 characters)
- [x] HttpOnly cookies enabled
- [x] Rate limiting considered (add if needed)

---

**Congratulations!** Your Smart Healthcare Appointment System is now deployed! 🎉
