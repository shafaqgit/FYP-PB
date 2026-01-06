# Programmers' Battle - Admin Dashboard

A modern, powerful admin dashboard for managing the Programmers' Battle platform. Built with React, React Router, and Bootstrap 5.

## Features

- 🔐 **Secure Authentication** - JWT-based admin authentication
- 📊 **Dashboard Overview** - Real-time statistics and metrics
- ❓ **Question Management** - Full CRUD operations for questions
- 📚 **Topic Management** - Create and manage question topics
- 🏷️ **Category Management** - Organize questions by categories
- ⚡ **Difficulty Management** - Set difficulty levels for questions
- 👥 **User Management** - View and manage platform users
- 📤 **Bulk Upload** - Upload multiple questions via file upload
- 🎨 **Modern UI** - Beautiful, responsive design with smooth animations
- 🔒 **Protected Routes** - Secure access to admin features

## Tech Stack

- **React 18** - Modern React with hooks
- **React Router 6** - Client-side routing
- **React Bootstrap 5** - UI components
- **Axios** - HTTP client for API calls
- **Context API** - State management for authentication

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Admin backend server running (default: http://localhost:2000)

### Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:2000/api
```

3. Start the development server:

```bash
npm start
```

The app will open at [http://localhost:4000](http://localhost:4000)

### Building for Production

```bash
npm run build
```

This creates an optimized production build in the `build` folder.

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout/         # Layout components (Sidebar, Header)
│   └── ProtectedRoute.js
├── contexts/           # React contexts
│   └── AuthContext.js  # Authentication context
├── pages/              # Page components
│   ├── Login.js
│   ├── Dashboard.js
│   ├── Questions.js
│   ├── Topics.js
│   ├── Categories.js
│   ├── Difficulties.js
│   └── Users.js
├── services/           # API services
│   └── api.js          # Axios configuration and API calls
├── App.js              # Main app component with routing
└── index.js            # Entry point
```

## API Integration

The app communicates with the admin backend API. Ensure the backend server is running and accessible at the URL specified in your `.env` file.

### Available Endpoints

- `POST /api/admin/signin` - Admin login
- `GET /api/viewquestion` - Get all questions
- `POST /api/addQuestion` - Add a new question
- `POST /api/Parser` - Upload questions from file
- `GET /api/viewTopic` - Get all topics
- `POST /api/addTopic` - Add a new topic
- `DELETE /api/deleteTopic/:id` - Delete a topic
- `POST /api/addCategory` - Add a new category
- `POST /api/addDifficulty` - Add a new difficulty level
- `GET /api/users` - Get all users

## Features in Detail

### Authentication

- Secure login with JWT tokens
- Automatic token storage and management
- Protected routes that redirect to login if not authenticated
- Session persistence across page refreshes

### Dashboard

- Real-time statistics display
- Quick overview of platform metrics
- Beautiful gradient cards with icons
- Responsive grid layout

### Question Management

- View all questions in a sortable table
- Add new questions with full form validation
- Bulk upload questions from text files
- Display question details including options and correct answers

### Topic Management

- Create new topics
- View all topics
- Delete topics (with cascade deletion of associated questions)
- Confirmation dialogs for destructive actions

### User Management

- View all registered users
- Display user statistics (friends, friend requests)
- User information table with badges

## Styling

The app uses:

- Custom CSS for animations and transitions
- Bootstrap 5 for responsive grid and components
- Gradient backgrounds for modern aesthetics
- Smooth hover effects and transitions
- Custom scrollbar styling

## Security

- JWT token-based authentication
- Protected routes with automatic redirects
- Token stored in localStorage
- Automatic token validation on API calls
- Error handling for unauthorized access

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

The app uses Create React App with the following scripts:

- `npm start` - Start development server (port 4000)
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from CRA (irreversible)

## License

This project is part of the Programmers' Battle platform.

## Author

Developed for Erasmus Mundus application.
