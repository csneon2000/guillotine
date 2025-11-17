# Guillotine League Scores

A web application to display team scores for a guillotine league from Sleeper.com.

## Features

- 📊 View team scores for any week in your Sleeper league
- ⚔️ Highlight the lowest scoring team (guillotine elimination)
- 🎨 Modern, responsive UI
- 💾 Remembers your league ID for convenience

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone this repository
2. Install dependencies for both server and client:

```bash
npm run install-all
```

### Running the Application

Start both the server and client in development mode:

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- React frontend on `http://localhost:3000`

### Finding Your League ID

Your Sleeper league ID can be found in:
- Your league's URL: `https://sleeper.app/leagues/LEAGUE_ID`
- Your league settings page on Sleeper.com

## How It Works

1. Enter your Sleeper league ID
2. Select the week you want to view
3. Click "Get Scores" to see all team scores sorted from highest to lowest
4. The team with the lowest score is highlighted (guillotine elimination)

## API Endpoints

The backend provides the following endpoints:

- `GET /api/league/:leagueId` - Get league information
- `GET /api/league/:leagueId/users` - Get all users in the league
- `GET /api/league/:leagueId/rosters` - Get all rosters
- `GET /api/league/:leagueId/matchups/:week` - Get matchups for a specific week
- `GET /api/league/:leagueId/scores?week=X` - Get formatted team scores for a week

## Technology Stack

- **Frontend**: React
- **Backend**: Node.js with Express
- **API**: Sleeper.com Public API

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed hosting instructions.

**Quick Deploy Options:**
- **Heroku** (Recommended): `heroku create && git push heroku main`
- **Railway**: Connect GitHub repo and auto-deploy
- **Render**: Connect GitHub repo and auto-deploy

The app is configured to serve both frontend and backend from a single server in production.

## License

MIT

