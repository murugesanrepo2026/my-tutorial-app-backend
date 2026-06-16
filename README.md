# My Tutorial App Backend

Backend API for the Tutorial App built with Node.js, Express.js, and MongoDB.

## Features

- User Authentication
- Career Management
- Resume Upload
- Email Notifications
- MongoDB Database Integration

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Nodemailer

## Installation

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/my-tutorial-app-backend.git
cd my-tutorial-app-backend
```

### Install Dependencies

```bash
npm install
```

### Configure Environment Variables

Create a `.env` file:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

### Run Application

```bash
npm start
```

or

```bash
npm run dev
```

## API Endpoints

### Authentication

- POST /api/auth/register
- POST /api/auth/login

### Careers

- GET /api/careers
- POST /api/careers

## Project Structure

```
models/
routes/
middleware/
utils/
uploads/
server.js
```

## Author

Murugesan
