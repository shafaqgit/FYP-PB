import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Alert, Card, Row, Col, Badge } from 'react-bootstrap';
import { questionsAPI, topicsAPI, difficultiesAPI, categoriesAPI } from '../services/api';
import './Questions.css';

const Questions = () => {
  const [questions, setQuestions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [difficulties, setDifficulties] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    topic: '',
    difficulty: '',
    category: '',
    questionContent: '',
    options: ['', '', '', ''],
    correctAnswer: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [questionsRes, topicsRes] = await Promise.all([
        questionsAPI.getAll(),
        topicsAPI.getAll(),
      ]);
      
      setQuestions(questionsRes.data?.question || []);
      setTopics(topicsRes.data?.topic || []);
      setLoading(false);
    } catch (error) {
      setError('Failed to load questions');
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await questionsAPI.add(formData);
      setSuccess('Question added successfully!');
      setShowModal(false);
      resetForm();
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to add question');
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('myFile', selectedFile);

    try {
      await questionsAPI.uploadFile(formData);
      setSuccess('Questions uploaded successfully!');
      setShowUploadModal(false);
      setSelectedFile(null);
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to upload questions');
    }
  };

  const resetForm = () => {
    setFormData({
      topic: '',
      difficulty: '',
      category: '',
      questionContent: '',
      options: ['', '', '', ''],
      correctAnswer: '',
    });
  };

  return (
    <div className="questions-page">
      <div className="page-header">
        <h2>Questions Management</h2>
        <div>
          <Button
            variant="outline-primary"
            className="me-2"
            onClick={() => setShowUploadModal(true)}
          >
            📤 Upload Questions
          </Button>
          <Button variant="primary" onClick={() => setShowModal(true)}>
            + Add Question
          </Button>
        </div>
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

      <Card className="questions-card">
        <Card.Body>
          {loading ? (
            <div className="text-center py-5">
              <p>Loading questions...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-5">
              <p className="text-muted">No questions found. Add your first question!</p>
            </div>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Question</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th>Category</th>
                  <th>Options</th>
                  <th>Correct Answer</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((question, index) => (
                  <tr key={question._id}>
                    <td>{index + 1}</td>
                    <td className="question-text">{question.questionContent}</td>
                    <td>
                      <Badge bg="info">{question.topic?.tName || 'N/A'}</Badge>
                    </td>
                    <td>
                      <Badge bg="warning">{question.difficulty?.dName || 'N/A'}</Badge>
                    </td>
                    <td>
                      <Badge bg="success">{question.category?.cName || 'N/A'}</Badge>
                    </td>
                    <td>
                      <small>{question.options?.length || 0} options</small>
                    </td>
                    <td>
                      <Badge bg="primary">{question.correctAnswer}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Add Question Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New Question</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Topic</Form.Label>
                  <Form.Select
                    name="topic"
                    value={formData.topic}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select topic</option>
                    {topics.map((topic) => (
                      <option key={topic._id} value={topic.tName}>
                        {topic.tName}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Difficulty</Form.Label>
                  <Form.Control
                    type="text"
                    name="difficulty"
                    value={formData.difficulty}
                    onChange={handleInputChange}
                    placeholder="e.g., easy, medium, hard"
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Category</Form.Label>
              <Form.Control
                type="text"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                placeholder="e.g., programming, algorithms"
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Question Content</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                name="questionContent"
                value={formData.questionContent}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
            <Form.Label>Options</Form.Label>
            {formData.options.map((option, index) => (
              <Form.Group key={index} className="mb-2">
                <Form.Control
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  required
                />
              </Form.Group>
            ))}
            <Form.Group className="mb-3">
              <Form.Label>Correct Answer</Form.Label>
              <Form.Control
                type="text"
                name="correctAnswer"
                value={formData.correctAnswer}
                onChange={handleInputChange}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Add Question
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Upload Modal */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Upload Questions from File</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleFileUpload}>
          <Modal.Body>
            <Form.Group>
              <Form.Label>Select File</Form.Label>
              <Form.Control
                type="file"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                required
              />
              <Form.Text className="text-muted">
                Upload a text file with questions in the specified format.
              </Form.Text>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowUploadModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={!selectedFile}>
              Upload
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Questions;

