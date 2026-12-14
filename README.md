# Task Management System

A simple and user-friendly Task Management System developed to create, manage, update, and delete tasks.

## Technologies Used
- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Postman

## Features
- User Registration and Login
- Secure JWT Authentication
- Create New Tasks
- View All Tasks
- Update Existing Tasks
- Delete Tasks
- Set Task Priority
- Track Task Status

## Project Structure

```text
TaskManagementSystem/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── frontend/
├── public/
├── documentation/
├── .gitignore
├── package.json
└── server.js
```

## Installation and Setup

1. Clone the repository.
2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/task_management
JWT_SECRET=your_new_secret
```

4. Start MongoDB.
5. Start the application:

```bash
npm start
```

## API Testing

API endpoints can be tested using Postman.

## Author

Lavanya M

Computer Science and Engineering Student

## Conclusion

This project helps users manage their daily tasks efficiently through a simple interface and secure backend API.
