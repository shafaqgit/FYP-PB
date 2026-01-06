import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert, Card, Badge } from 'react-bootstrap';
import { topicsAPI } from '../services/api';
import './Topics.css';

const Topics = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [topicName, setTopicName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      const response = await topicsAPI.getAll();
      setTopics(response.data?.topic || []);
      setLoading(false);
    } catch (error) {
      setError('Failed to load topics');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!topicName.trim()) {
      setError('Topic name is required');
      return;
    }

    try {
      await topicsAPI.add({ tName: topicName });
      setSuccess('Topic added successfully!');
      setShowModal(false);
      setTopicName('');
      fetchTopics();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to add topic');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this topic? This will also delete all associated questions.')) {
      return;
    }

    try {
      await topicsAPI.delete(id);
      setSuccess('Topic deleted successfully!');
      fetchTopics();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to delete topic');
    }
  };

  return (
    <div className="topics-page">
      <div className="page-header">
        <h2>Topics Management</h2>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          + Add Topic
        </Button>
      </div>

      {error && (
        <Alert variant="danger" dismissible onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert variant="success" dismissible onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Card className="topics-card">
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <p>Loading topics...</p>
            </div>
          ) : topics.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No topics found. Add your first topic!</p>
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Topic Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((topic, index) => (
                  <tr key={topic._id}>
                    <td>{index + 1}</td>
                    <td>
                      <Badge bg="info" className="topic-badge">
                        {topic.tName}
                      </Badge>
                    </td>
                    <td>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(topic._id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Topic</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group>
              <Form.Label>Topic Name</Form.Label>
              <Form.Control
                type="text"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="Enter topic name"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Topic
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Topics;

