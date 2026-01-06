import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Badge, Alert } from 'react-bootstrap';
import './Analytics.css';

const Analytics = () => {
  const [analytics, setAnalytics] = useState({
    playerScores: [],
    multiplayerResults: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Note: Analytics endpoints are in Player backend
    // You'll need to configure the Player backend URL
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      // These endpoints are in the Player backend
      // Update the URL to match your Player backend
      const PLAYER_API_URL = process.env.REACT_APP_PLAYER_API_URL || 'http://localhost:3000/api';
      
      const [scoresRes, multiplayerRes] = await Promise.all([
        fetch(`${PLAYER_API_URL}/playerScores`).catch(() => null),
        fetch(`${PLAYER_API_URL}/multiplayerAllResults`).catch(() => null),
      ]);

      const playerScores = scoresRes ? await scoresRes.json() : [];
      const multiplayerResults = multiplayerRes ? await multiplayerRes.json() : [];

      setAnalytics({
        playerScores: playerScores || [],
        multiplayerResults: multiplayerResults || [],
        loading: false,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      setAnalytics({
        ...analytics,
        loading: false,
        error: 'Failed to load analytics. Make sure Player backend is running.',
      });
    }
  };

  return (
    <div className="analytics-page">
      <div className="page-header">
        <h2>Analytics & Reports</h2>
        <p className="text-muted">Game statistics and player performance</p>
      </div>

      {analytics.error && (
        <Alert variant="warning">
          {analytics.error}
          <br />
          <small>Analytics data is fetched from the Player backend. Ensure it's running and accessible.</small>
        </Alert>
      )}

      <Row className="mb-4">
        <Col md={12}>
          <Card className="analytics-card">
            <Card.Header>
              <h5>Player Scores</h5>
            </Card.Header>
            <Card.Body>
              {analytics.loading ? (
                <div className="text-center py-5">
                  <p>Loading analytics...</p>
                </div>
              ) : analytics.playerScores.length === 0 ? (
                <p className="text-muted">No player scores available.</p>
              ) : (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Player Name</th>
                      <th>Total Scores</th>
                      <th>Average Score</th>
                      <th>Highest Score</th>
                      <th>Games Played</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.playerScores.map((player, index) => {
                      const scores = player.scores || [];
                      const total = scores.reduce((sum, score) => sum + (score || 0), 0);
                      const average = scores.length > 0 ? (total / scores.length).toFixed(2) : 0;
                      const highest = scores.length > 0 ? Math.max(...scores) : 0;
                      
                      return (
                        <tr key={player._id || index}>
                          <td>
                            <Badge bg="primary">{player.playerName || 'Unknown'}</Badge>
                          </td>
                          <td>{total}</td>
                          <td>{average}</td>
                          <td>
                            <Badge bg="success">{highest}</Badge>
                          </td>
                          <td>{scores.length}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col md={12}>
          <Card className="analytics-card">
            <Card.Header>
              <h5>Multiplayer Match Results</h5>
            </Card.Header>
            <Card.Body>
              {analytics.loading ? (
                <div className="text-center py-5">
                  <p>Loading multiplayer results...</p>
                </div>
              ) : analytics.multiplayerResults.length === 0 ? (
                <p className="text-muted">No multiplayer results available.</p>
              ) : (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Player ID</th>
                      <th>Games Won</th>
                      <th>Games Lost</th>
                      <th>Total Games</th>
                      <th>Win Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analytics.multiplayerResults.map((result, index) => {
                      const totalGames = result.totalGames || 0;
                      const gamesWon = result.gamesWon || 0;
                      const winRate = totalGames > 0 ? ((gamesWon / totalGames) * 100).toFixed(1) : 0;
                      
                      return (
                        <tr key={result._id || index}>
                          <td>
                            <Badge bg="info">{result._id || 'Unknown'}</Badge>
                          </td>
                          <td>
                            <Badge bg="success">{gamesWon}</Badge>
                          </td>
                          <td>
                            <Badge bg="danger">{result.gamesLost || 0}</Badge>
                          </td>
                          <td>{totalGames}</td>
                          <td>
                            <Badge bg={winRate >= 50 ? 'success' : 'warning'}>
                              {winRate}%
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Analytics;

