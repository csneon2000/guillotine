const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve static files from the React app in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
}

// Sleeper API base URL
const SLEEPER_API_BASE = 'https://api.sleeper.app/v1';

// Get league information
app.get('/api/league/:leagueId', async (req, res) => {
  try {
    const { leagueId } = req.params;
    const response = await axios.get(`${SLEEPER_API_BASE}/league/${leagueId}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching league:', error.message);
    res.status(500).json({ error: 'Failed to fetch league data' });
  }
});

// Get all users in the league
app.get('/api/league/:leagueId/users', async (req, res) => {
  try {
    const { leagueId } = req.params;
    const response = await axios.get(`${SLEEPER_API_BASE}/league/${leagueId}/users`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching users:', error.message);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get rosters for the league
app.get('/api/league/:leagueId/rosters', async (req, res) => {
  try {
    const { leagueId } = req.params;
    const response = await axios.get(`${SLEEPER_API_BASE}/league/${leagueId}/rosters`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching rosters:', error.message);
    res.status(500).json({ error: 'Failed to fetch rosters' });
  }
});

// Get matchups for a specific week
app.get('/api/league/:leagueId/matchups/:week', async (req, res) => {
  try {
    const { leagueId, week } = req.params;
    const response = await axios.get(`${SLEEPER_API_BASE}/league/${leagueId}/matchups/${week}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching matchups:', error.message);
    res.status(500).json({ error: 'Failed to fetch matchups' });
  }
});

// Get all team scores for current week (or specified week)
app.get('/api/league/:leagueId/scores', async (req, res) => {
  try {
    const { leagueId } = req.params;
    const week = req.query.week || '1';
    
    // Fetch all necessary data in parallel
    const [leagueRes, usersRes, rostersRes, matchupsRes] = await Promise.all([
      axios.get(`${SLEEPER_API_BASE}/league/${leagueId}`),
      axios.get(`${SLEEPER_API_BASE}/league/${leagueId}/users`),
      axios.get(`${SLEEPER_API_BASE}/league/${leagueId}/rosters`),
      axios.get(`${SLEEPER_API_BASE}/league/${leagueId}/matchups/${week}`)
    ]);

    const league = leagueRes.data;
    const users = usersRes.data;
    const rosters = rostersRes.data;
    const matchups = matchupsRes.data;

    // Create a map of user_id to user info
    const userMap = {};
    users.forEach(user => {
      userMap[user.user_id] = user;
    });

    // Create a map of roster_id to roster info
    const rosterMap = {};
    rosters.forEach(roster => {
      rosterMap[roster.roster_id] = roster;
    });

    // Combine data to get team scores
    const teamScores = matchups.map(matchup => {
      const roster = rosterMap[matchup.roster_id];
      const user = userMap[roster?.owner_id];
      
      return {
        rosterId: matchup.roster_id,
        teamName: user?.display_name || user?.username || `Team ${matchup.roster_id}`,
        avatar: user?.avatar || null,
        score: matchup.points || 0,
        matchupId: matchup.matchup_id,
        starters: matchup.starters || [],
        players: matchup.players || []
      };
    });

    // Sort by score (descending) for guillotine league display
    teamScores.sort((a, b) => b.score - a.score);

    res.json({
      league: {
        name: league.name,
        season: league.season,
        week: parseInt(week),
        totalTeams: teamScores.length
      },
      teams: teamScores
    });
  } catch (error) {
    console.error('Error fetching team scores:', error.message);
    res.status(500).json({ error: 'Failed to fetch team scores', details: error.message });
  }
});

// Serve React app in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  if (process.env.NODE_ENV === 'production') {
    console.log('Serving production build');
  }
});

