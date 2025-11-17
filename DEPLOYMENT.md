# Deployment Guide

This guide covers how to host your Guillotine League Scores app.

## Option 1: Heroku (Easiest - Free Tier Available)

### Prerequisites
- Heroku account (free at heroku.com)
- Heroku CLI installed

### Steps

1. **Install Heroku CLI** (if not already installed)
   ```bash
   # Download from https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create a Heroku app**
   ```bash
   heroku create your-app-name
   ```

4. **Set environment variables** (if needed)
   ```bash
   heroku config:set NODE_ENV=production
   ```

5. **Deploy**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push heroku main
   ```

6. **Open your app**
   ```bash
   heroku open
   ```

Your app will be live at `https://your-app-name.herokuapp.com`

---

## Option 2: Railway (Modern Alternative - Free Tier)

### Steps

1. **Sign up at** [railway.app](https://railway.app)

2. **Create a new project** and connect your GitHub repository

3. **Configure build settings:**
   - Root Directory: `/`
   - Build Command: `npm run install-all && npm run build`
   - Start Command: `npm start`

4. **Set environment variable:**
   - `NODE_ENV=production`

5. **Deploy** - Railway will automatically deploy on push to main branch

---

## Option 3: Render (Free Tier Available)

### Steps

1. **Sign up at** [render.com](https://render.com)

2. **Create a new Web Service** and connect your GitHub repo

3. **Configure:**
   - **Build Command:** `npm run install-all && npm run build`
   - **Start Command:** `npm start`
   - **Environment:** Node

4. **Set environment variable:**
   - `NODE_ENV=production`

5. **Deploy** - Render will build and deploy automatically

---

## Option 4: Vercel (Frontend) + Separate Backend

### Frontend (Vercel)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy frontend**
   ```bash
   cd client
   vercel
   ```

3. **Update API calls** in `client/src/App.js` to point to your backend URL

### Backend (Railway/Render/Heroku)

Deploy the server separately using one of the options above, then update the frontend API URL.

---

## Option 5: Self-Hosted (VPS)

### Using PM2 (Process Manager)

1. **Build the app**
   ```bash
   npm run install-all
   npm run build
   ```

2. **Install PM2**
   ```bash
   npm install -g pm2
   ```

3. **Start the app**
   ```bash
   NODE_ENV=production pm2 start server/index.js --name guillotine-app
   ```

4. **Setup Nginx** (reverse proxy)
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

---

## Environment Variables

Set these in your hosting platform:

- `NODE_ENV=production` (required for production)
- `PORT` (usually auto-set by hosting platform)

---

## Building for Production

Before deploying, make sure to build:

```bash
npm run install-all
npm run build
```

This creates an optimized production build in `client/build/`.

---

## Troubleshooting

### Build fails
- Make sure all dependencies are installed: `npm run install-all`
- Check Node.js version (should be 14+)

### App doesn't load
- Check that `NODE_ENV=production` is set
- Verify the build folder exists: `client/build/`
- Check server logs for errors

### API calls fail
- Ensure CORS is properly configured
- Check that the backend URL is correct in production

---

## Recommended: Heroku or Railway

For easiest deployment, I recommend **Heroku** or **Railway** as they handle most of the configuration automatically and offer free tiers.


