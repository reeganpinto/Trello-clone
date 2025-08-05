# KanbanFlow

A collaborative project management tool built with Angular and Node.js, inspired by Trello.

## 🚀 Features

- **Visual Kanban Boards**: Organize projects with intuitive drag-and-drop boards
- **Real-time Collaboration**: See changes instantly as your team works together
- **Task Management**: Create, assign, and track tasks with detailed cards
- **User Authentication**: Secure JWT-based authentication system
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile

## 🏗️ Architecture

- **Frontend**: Angular SPA with real-time updates
- **Backend**: Node.js/Express.js REST API with Socket.IO
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT tokens for secure, stateless auth

## 📁 Project Structure

```
KanbanFlow/
├── backend/          # Node.js/Express.js API server
├── frontend/         # Angular SPA application
├── shared/           # Shared TypeScript interfaces
├── docs/             # Project documentation
└── README.md         # This file
```

## 🛠️ Development Setup

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB (local or Atlas)
- Angular CLI (`npm install -g @angular/cli`)

### Quick Start

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd KanbanFlow
   ```

2. **Backend Setup**

   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Configure your MongoDB connection in .env
   npm run dev
   ```

3. **Frontend Setup**

   ```bash
   cd frontend
   npm install
   ng serve
   ```

4. **Access the Application**
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:3000

## 📖 Documentation

- [API Documentation](./docs/api.md)
- [Database Schema](./docs/database.md)
- [Deployment Guide](./docs/deployment.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.
