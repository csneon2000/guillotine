import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Helper function to calculate current NFL week based on date
function calculateCurrentNFLWeek() {
  const now = new Date();
  const currentYear = now.getFullYear();
  
  // NFL season typically starts first Thursday in September
  // Find the first Thursday of September
  const septemberFirst = new Date(currentYear, 8, 1); // Month is 0-indexed, so 8 = September
  const dayOfWeek = septemberFirst.getDay(); // 0 = Sunday, 4 = Thursday
  const daysUntilThursday = (4 - dayOfWeek + 7) % 7;
  const seasonStart = new Date(currentYear, 8, 1 + daysUntilThursday);
  
  // If we're before September, use previous year's season
  if (now < seasonStart) {
    const prevYear = currentYear - 1;
    const prevSeptFirst = new Date(prevYear, 8, 1);
    const prevDayOfWeek = prevSeptFirst.getDay();
    const prevDaysUntilThursday = (4 - prevDayOfWeek + 7) % 7;
    const prevSeasonStart = new Date(prevYear, 8, 1 + prevDaysUntilThursday);
    const weeksSinceStart = Math.floor((now - prevSeasonStart) / (7 * 24 * 60 * 60 * 1000)) + 1;
    return Math.min(Math.max(weeksSinceStart, 1), 18);
  }
  
  // Calculate weeks since season start
  const weeksSinceStart = Math.floor((now - seasonStart) / (7 * 24 * 60 * 60 * 1000)) + 1;
  
  // NFL regular season is 18 weeks, but we'll cap it
  return Math.min(Math.max(weeksSinceStart, 1), 18);
}

function App() {
  const leagueId = '1262276722460479488'; // Permanent league ID
  const [week, setWeek] = useState('1');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState('30'); // seconds
  const [lastRefresh, setLastRefresh] = useState(null);

  const [initialLoad, setInitialLoad] = useState(true);

  // Fetch current week from league on mount
  useEffect(() => {
    const fetchCurrentWeek = async () => {
      try {
        const response = await axios.get(`/api/league/${leagueId}`);
        const league = response.data;
        
        // Sleeper API returns the current week in different fields depending on the league state
        // Try to get the current week from the league data
        let currentWeek = league.settings?.leg || 
                         league.settings?.start_week || 
                         league.current_week ||
                         league.week;
        
        // If we have a valid week, use it
        if (currentWeek && currentWeek > 0) {
          setWeek(currentWeek.toString());
        } else {
          // Fall back to calculating based on current date
          const calculatedWeek = calculateCurrentNFLWeek();
          setWeek(calculatedWeek.toString());
        }
      } catch (err) {
        // If we can't fetch, default to calculating based on current date
        const currentWeek = calculateCurrentNFLWeek();
        setWeek(currentWeek.toString());
      } finally {
        setInitialLoad(false);
      }
    };
    fetchCurrentWeek();
  }, [leagueId]);

  // Auto-fetch scores when week is set from initial load
  useEffect(() => {
    if (!initialLoad && week && !data) {
      fetchScores();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLoad, week]);

  // Auto-refresh effect
  useEffect(() => {
    if (!autoRefresh || !leagueId.trim()) {
      return;
    }

    const interval = setInterval(() => {
      fetchScores(true); // Silent refresh
    }, parseInt(refreshInterval) * 1000);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRefresh, refreshInterval, leagueId, week]);

  const fetchScores = async (silent = false, weekToFetch = null) => {
    const weekToUse = weekToFetch || week;
    
    if (!silent) {
      setLoading(true);
    }
    setError(null);

    try {
      const response = await axios.get(`/api/league/${leagueId}/scores?week=${weekToUse}`);
      setData(response.data);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch league data.');
      setData(null);
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  };

  const handleWeekChange = (e) => {
    const newWeek = e.target.value;
    setWeek(newWeek);
    // Auto-fetch scores when week changes, using the new week value
    fetchScores(false, newWeek);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchScores();
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>⚔️ Guillotine League Scores</h1>
          <p className="subtitle">Track your Sleeper.com guillotine league</p>
        </header>

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="week">Week:</label>
            <select
              id="week"
              value={week}
              onChange={handleWeekChange}
              className="input"
              disabled={loading}
            >
              {Array.from({ length: 18 }, (_, i) => i + 1).map((weekNum) => (
                <option key={weekNum} value={weekNum.toString()}>
                  Week {weekNum}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" disabled={loading} className="button">
            {loading ? 'Loading...' : 'Refresh'}
          </button>
        </form>

        {data && (
          <div className="refresh-controls">
            <div className="refresh-toggle">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                />
                <span>Auto-refresh</span>
              </label>
              {autoRefresh && (
                <select
                  value={refreshInterval}
                  onChange={(e) => setRefreshInterval(e.target.value)}
                  className="interval-select"
                >
                  <option value="30">Every 30 seconds</option>
                  <option value="60">Every 1 minute</option>
                  <option value="120">Every 2 minutes</option>
                  <option value="300">Every 5 minutes</option>
                  <option value="600">Every 10 minutes</option>
                </select>
              )}
            </div>
            {lastRefresh && (
              <div className="last-refresh">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </div>
            )}
          </div>
        )}

        {error && (
          <div className="error">
            {error}
          </div>
        )}

        {data && (() => {
          // Filter out teams with 0.00 points
          const filteredTeams = data.teams.filter(team => team.score > 0);
          const lastIndex = filteredTeams.length - 1;
          
          return (
            <div className="scores-container">
              <div className="league-info">
                <h2>{data.league.name}</h2>
                <p>Season {data.league.season} • Week {data.league.week} • {filteredTeams.length} Teams</p>
              </div>

              <div className="teams-list">
                {filteredTeams.map((team, index) => (
                  <div key={team.rosterId} className={`team-item ${index === lastIndex ? 'eliminated' : ''}`}>
                    <div className="team-rank">#{index + 1}</div>
                    <div className="team-header">
                      <div className="team-info">
                        <h3 className="team-name">{team.teamName}</h3>
                        {index === lastIndex && (
                          <span className="eliminated-badge">⚠️ Lowest Score</span>
                        )}
                      </div>
                    </div>
                    <div className="team-score">
                      <span className="score-value">{team.score.toFixed(2)}</span>
                      <span className="score-label">points</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {!data && !loading && !error && (
          <div className="instructions">
            <h3>How to use:</h3>
            <ol>
              <li>Select the week you want to view</li>
              <li>Click "Get Scores" to see all team scores</li>
            </ol>
            <p className="note">
              Teams are sorted by score (highest to lowest). The team with the lowest score is highlighted.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

