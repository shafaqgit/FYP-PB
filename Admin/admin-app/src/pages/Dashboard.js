import React, { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { questionsAPI, topicsAPI, usersAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    questions: 0,
    topics: 0,
    users: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [questionsRes, topicsRes, usersRes] = await Promise.all([
          questionsAPI.getAll(),
          topicsAPI.getAll(),
          usersAPI.getAll(),
        ]);

        setStats({
          questions: questionsRes.data?.question?.length || 0,
          topics: topicsRes.data?.topic?.length || 0,
          users: usersRes.data?.length || 0,
          loading: false,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
        setStats({ ...stats, loading: false });
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Total Questions',
      value: stats.questions,
      icon: '❓',
      bgClass: 'bg-primary',
    },
    {
      title: 'Topics',
      value: stats.topics,
      icon: '📚',
      bgClass: 'bg-success',
    },
    {
      title: 'Total Users',
      value: stats.users,
      icon: '👥',
      bgClass: 'bg-info',
    },
    {
      title: 'Active Sessions',
      value: 'N/A',
      icon: '⚡',
      bgClass: 'bg-warning',
    },
  ];

  return (
    <div className="dashboard">
      <h1 className="dashboard-title">Dashboard Overview</h1>
      <p className="dashboard-subtitle">Welcome to Programmers' Battle Admin Panel</p>

      <Row className="stats-row">
        {statCards.map((card, index) => (
          <Col key={index} md={6} lg={3} className="mb-4">
            <Card className={`stat-card ${card.bgClass} text-white`}>
              <Card.Body>
                <div className="stat-content">
                  <div className="stat-icon">{card.icon}</div>
                  <div className="stat-info">
                    <h3 className="stat-value">{stats.loading ? '...' : card.value}</h3>
                    <p className="stat-title">{card.title}</p>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="mt-4">
        <Col md={12}>
          <Card className="info-card">
            <Card.Body>
              <h5>Quick Actions</h5>
              <p className="text-muted">
                Use the sidebar navigation to manage questions, topics, categories, difficulties, and users.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;

