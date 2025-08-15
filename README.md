# Social Media App Backend

This is the backend for a MERN stack social media application. It is built with Node.js, Express, and MongoDB and handles user authentication, data storage, and API endpoints.

## Features

- User registration and login with JWT authentication
- Secure password handling with bcrypt
- Image uploads to Cloudinary
- Mongoose for MongoDB object modeling

## Getting Started

### Prerequisites

- Node.js (v18.x or later)
- npm
- MongoDB

### Installation

1. Clone the repository:
   ```sh
   git clone <your-repository-url>
   ```
2. Navigate to the backend directory:
   ```sh
   cd social/backend
   ```
3. Install the dependencies:
   ```sh
   npm install
   ```

### Configuration

Create a `.env` file in the root of the `backend` directory and add the following environment variables. Replace the placeholder values with your actual credentials.

```env
PORT=8000
MONGODB_URI=your_mongodb_connection_string
CORS_ORIGIN=*

ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Running the Application

To run the server in development mode with hot-reloading, use the following command:

```sh
npm run dev
```

The server will start on the port specified in your `.env` file (e.g., `http://localhost:8000`).

## Project Structure

```
src/
├── app.js            # Express app configuration
├── constants.js      # Project-wide constants
├── controllers/      # Route handlers
├── db/               # Database connection logic
├── index.js          # Application entry point
├── middlewares/      # Custom middlewares (auth, multer)
├── models/           # Mongoose models
├── routes/           # API routes
└── utils/            # Utility functions
```

## API Routes

All routes are prefixed with `/api/v1/users`.

| Method | Endpoint      | Description                  | Protected |
|--------|---------------|------------------------------|-----------|
| POST   | `/register`   | Register a new user          | No        |
| POST   | `/login`      | Log in an existing user      | No        |
| POST   | `/logout`     | Log out the current user     | Yes       |
| GET    | `/protected`  | A sample protected route     | Yes       |
| GET    | `/:username`  | Get user details by username | Yes       |

## Dependencies

- **express**: Web framework for Node.js
- **mongoose**: MongoDB object modeling tool
- **jsonwebtoken**: For generating JSON Web Tokens
- **bcryptjs**: For password hashing
- **cookie-parser**: Parse cookie header
- **cors**: Enable Cross-Origin Resource Sharing
- **dotenv**: Load environment variables from a `.env` file
- **multer**: Middleware for handling `multipart/form-data` (file uploads)
- **cloudinary**: For cloud-based image and video management
- **validator**: For data validation

## Dev Dependencies

- **prettier**: Code formatter
- **nodemon**: Monitor for any changes in your source and automatically restart your server
