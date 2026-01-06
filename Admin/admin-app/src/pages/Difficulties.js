import React, { useState } from 'react';
import { Button, Modal, Form, Alert, Card } from 'react-bootstrap';
import { difficultiesAPI } from '../services/api';
import './Difficulties.css';

const Difficulties = () => {
  const [showModal, setShowModal] = useState(false);
  const [difficultyName, setDifficultyName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!difficultyName.trim()) {
      setError('Difficulty name is required');
      return;
    }

    try {
      await difficultiesAPI.add({ dName: difficultyName });
      setSuccess('Difficulty level added successfully!');
      setShowModal(false);
      setDifficultyName('');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to add difficulty');
    }
  };

  return (
    <div className="difficulties-page">
      <div className="page-header">
        <h2>Difficulties Management</h2>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          + Add Difficulty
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

      <Card className="difficulties-card">
        <Card.Body>
          <p className="text-muted">
            Add difficulty levels for questions (e.g., easy, medium, hard). This helps
            in categorizing questions based on their complexity.
          </p>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Difficulty Level</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group>
              <Form.Label>Difficulty Name</Form.Label>
              <Form.Control
                type="text"
                value={difficultyName}
                onChange={(e) => setDifficultyName(e.target.value)}
                placeholder="Enter difficulty level (e.g., easy, medium, hard)"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Difficulty
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Difficulties;

