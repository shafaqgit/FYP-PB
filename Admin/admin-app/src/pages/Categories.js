import React, { useState } from 'react';
import { Button, Modal, Form, Alert, Card } from 'react-bootstrap';
import { categoriesAPI } from '../services/api';
import './Categories.css';

const Categories = () => {
  const [showModal, setShowModal] = useState(false);
  const [categoryName, setCategoryName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!categoryName.trim()) {
      setError('Category name is required');
      return;
    }

    try {
      await categoriesAPI.add({ cName: categoryName });
      setSuccess('Category added successfully!');
      setShowModal(false);
      setCategoryName('');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to add category');
    }
  };

  return (
    <div className="categories-page">
      <div className="page-header">
        <h2>Categories Management</h2>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          + Add Category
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

      <Card className="categories-card">
        <Card.Body>
          <p className="text-muted">
            Add new categories to organize your questions. Categories help in better
            classification and filtering of questions.
          </p>
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Category</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Form.Group>
              <Form.Label>Category Name</Form.Label>
              <Form.Control
                type="text"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Enter category name (e.g., programming, algorithms)"
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Category
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Categories;

