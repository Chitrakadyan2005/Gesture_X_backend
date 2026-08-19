# GestureX Backend 🧠⚙️

Backend API for **GestureX**, a gesture-controlled digital whiteboard that allows users to create, save, and manage digital artwork through a touch-free interaction system.

The backend connects the React frontend with **Firebase Authentication, JWT authentication, PostgreSQL/Neon, Prisma ORM, and Cloudinary** to provide secure authentication, persistent storage, and a personal gallery for every user.

---

## ✨ Features

### 🔐 Authentication

GestureX uses Google authentication through Firebase and converts the verified Firebase identity into an application-level JWT session.

The authentication flow is:

```text
Google Sign-In
      ↓
Firebase Authentication
      ↓
Firebase ID Token
      ↓
POST /api/auth/google
      ↓
Firebase Admin verifies token
      ↓
Find / Create User
      ↓
Backend generates JWT
      ↓
JWT returned to frontend
      ↓
Authenticated GestureX session

```

### 👤 User Management

The backend supports both Google-based authentication and traditional email/password authentication.

Users can:

Sign up using their name, email, and password
Log in using their credentials
Sign in through Google
Maintain a persistent account for saved drawings

Passwords are securely hashed using bcryptjs before being stored in the database.

### 🎨 Drawing & Image Management

GestureX allows users to save artwork created on the gesture-controlled whiteboard.

When a drawing is saved:
```text
Whiteboard Canvas
      ↓
PNG Image
      ↓
POST /api/images/upload
      ↓
JWT Verification
      ↓
Cloudinary Upload
      ↓
Image URL
      ↓
Prisma Database Entry
      ↓
Neon PostgreSQL
      ↓
Personal Gallery
```
The backend stores the image information and associates it with the authenticated user.

### ☁️ Cloud Image Storage

GestureX uses Cloudinary to store uploaded artwork.

Instead of keeping drawings only on the user's local machine, the backend uploads them to cloud storage and stores the resulting image information in PostgreSQL.

This allows drawings to remain available across sessions.

### 🖼️ Personal Gallery

Every authenticated user has their own gallery.

The backend provides APIs to:

Retrieve saved drawings
Delete drawings
Associate drawings with the correct user

This ensures that a user's gallery is tied to their authenticated account.

### 🛡️ JWT Protected APIs

Private endpoints require a backend-generated JWT.

Requests use:
```text
Authorization: Bearer <JWT>
```
The authentication middleware:
```text
Request
   ↓
Read Authorization Header
   ↓
Extract JWT
   ↓
Verify JWT
   ↓
Extract User ID
   ↓
Allow Protected Request
```
Requests with missing or invalid tokens are rejected by the backend.

### 🏗️ Backend Architecture

GestureX follows a modular Express.js architecture.

```text
Frontend
    ↓
Express Routes
    ↓
Authentication Middleware
    ↓
Controllers
    ↓
Prisma / Firebase / Cloudinary
    ↓
PostgreSQL / Neon
```
Each layer has a specific responsibility, keeping the backend organized and easier to maintain.

### 🛠️ Tech Stack
Backend
Node.js
Express.js
JavaScript
ES Modules
Authentication
Firebase Admin SDK
JSON Web Tokens (JWT)
bcryptjs
Database
PostgreSQL
Neon
Prisma ORM
Storage & Uploads
Cloudinary
Multer
Development
Nodemon
dotenv

### 📁 Project Structure
```text
backend/
│
├── config/
│   ├── cloudinary.js
│   ├── firebaseAdmin.js
│   └── prisma.js
│
├── controllers/
│   ├── authController.js
│   └── imageController.js
│
├── middleware/
│   ├── authMiddleware.js
│   └── upload.js
│
├── prisma/
│   └── schema.prisma
│
├── routes/
│   ├── authRoutes.js
│   └── imageRoutes.js
│
├── .env
├── .gitignore
├── package.json
├── package-lock.json
└── server.js
```

### 📂 Folder Overview
config/

Contains configuration and initialization for the application's external services and database.

prisma.js

Initializes the Prisma client used to communicate with PostgreSQL.

firebaseAdmin.js

Initializes Firebase Admin SDK and verifies Firebase authentication tokens received from the frontend.

cloudinary.js

Configures Cloudinary for image uploads and cloud storage.

controllers/

Contains the main application logic.

authController.js

Responsible for:

Signup
Login
Google login
Password hashing
Firebase token verification
User lookup
User creation
Backend JWT generation
imageController.js

Responsible for:

Uploading drawings
Retrieving saved drawings
Deleting drawings
Associating images with authenticated users
middleware/
authMiddleware.js

Protects private API endpoints by validating the JWT and identifying the authenticated user.

upload.js

Handles multipart/form-data requests used for image uploads.

prisma/

Contains the Prisma database schema used to define the PostgreSQL data model.

routes/
authRoutes.js

Defines authentication endpoints such as:
```text
POST /api/auth/signup
POST /api/auth/login
POST /api/auth/google
```
imageRoutes.js

Defines protected image and gallery endpoints.

server.js

The main entry point of the backend.

It is responsible for:

Loading environment variables
Creating the Express application
Registering middleware
Registering API routes
Connecting to the database
Starting the server

###🔌 API Overview
Authentication
Google Login
```text
POST /api/auth/google
```
Request:
```text
{
  "token": "FIREBASE_ID_TOKEN"
}
```
The backend verifies the Firebase ID token and returns an application-level JWT.

Signup
```text
POST /api/auth/signup
```
Request:
```text
{
  "name": "User Name",
  "email": "user@example.com",
  "password": "password"
}
```
Login
```text
POST /api/auth/login
```
Authenticates the user using email and password and returns a backend JWT.

Protected endpoint.
Passwords are hashed before being stored.

Requires:
```text
Authorization: Bearer <JWT>
```
Accepts a multipart/form-data image upload.

Get Gallery
```text
GET /api/images
```
Protected endpoint.

Returns drawings belonging to the authenticated user.

Delete Drawing
```text
DELETE /api/images/:id
```
Protected endpoint.

Used to delete a selected drawing from the user's gallery.

###🗄️ Database

GestureX uses PostgreSQL hosted on Neon with Prisma ORM.

The core relationship is:
```text
User
 │
 └───< Image
         ├── image URL
         ├── image type
         ├── user ownership
         └── creation timestamp
```
This allows each saved drawing to remain associated with its owner.

### 🔄 Complete Save Flow
```text
User creates artwork
        ↓
Gesture-controlled save
        ↓
Frontend exports PNG
        ↓
POST /api/images/upload
        ↓
  JWT Authentication
        ↓
  Upload Middleware
        ↓
    Cloudinary
        ↓
      Prisma
        ↓
    Neon PostgreSQL
        ↓
      Gallery
```

### 🗑️ Delete Flow
```text
User opens Gallery
        ↓
Selects drawing
        ↓
DELETE /api/images/:id
        ↓
JWT Verification
        ↓
Ownership Validation
        ↓
Delete Operation
        ↓
Gallery Updated
```

#### 🔑 Environment Variables

Create a .env file in the backend root:
```text
PORT=5000
NODE_ENV=development


DATABASE_URL="your-neon-postgresql-connection-string"


JWT_SECRET="your-jwt-secret"


FIREBASE_PROJECT_ID="your-project-id"
FIREBASE_CLIENT_EMAIL="your-firebase-client-email"
FIREBASE_PRIVATE_KEY="your-firebase-private-key"


CLOUDINARY_CLOUD_NAME="your-cloudinary-cloud-name"
CLOUDINARY_API_KEY="your-cloudinary-api-key"
CLOUDINARY_API_SECRET="your-cloudinary-api-secret"
```
Never commit .env to GitHub.

Use .env.example with placeholder values when sharing the project.

### 🚀 Getting Started
1. Clone the repository
```text
git clone <your-backend-repository-url>
cd backend
```
2. Install dependencies
```text
npm install
```
3. Configure environment variables

Create a .env file and add the required Neon, JWT, Firebase Admin, and Cloudinary credentials.

4. Generate Prisma Client
```text
npx prisma generate
```
5. Sync the database
```text
npx prisma db push
```
6. Start the development server
```text
npm run dev
```
The backend runs on:
```text
http://localhost:5000
```
unless another port is configured.

### 🧪 Development Workflow

During development, Nodemon automatically restarts the server whenever backend files change.
```text
npm run dev
```
The typical request lifecycle is:
```text
React Frontend
      ↓
Axios Request
      ↓
Express Router
      ↓
Authentication Middleware
      ↓
Controller
      ↓
Database / Cloud Service
      ↓
JSON Response
```

### 🔒 Security

GestureX uses multiple layers of security.

Password Hashing

Passwords are hashed using bcryptjs before being stored.

Firebase Token Verification

Firebase ID tokens are verified server-side using Firebase Admin.

JWT Authorization

The backend generates its own JWT after successful authentication and uses it to protect private application APIs.

User Ownership

Image operations are associated with the authenticated user so that gallery data remains account-specific.

Environment Secrets

Database credentials, JWT secrets, Firebase Admin credentials, and Cloudinary credentials are stored in environment variables instead of source code.

### ☁️ External Services
Firebase

Used for Google authentication and server-side identity verification.

Neon

Provides the hosted PostgreSQL database.

Cloudinary

Provides cloud storage for saved whiteboard drawings.

### 🎯 Design Goals

The backend was built around three main goals.

Secure Authentication

Use Firebase for identity verification while maintaining application-level JWT authorization.

Persistent User Data

Store drawings remotely and associate them with authenticated users.

Modular Architecture

Keep routes, middleware, controllers, database access, and external services separated.

### 🚧 Future Improvements

Possible future improvements include:

Refresh token rotation
Request validation
API rate limiting
Centralized error handling
Structured logging
Image size and MIME validation
Gallery pagination
Soft deletion
Cloudinary cleanup for deleted assets
Swagger/OpenAPI documentation
Automated API tests
Production health checks
🔗 Frontend Integration

The backend is consumed by the GestureX React frontend through REST APIs.
```text
GestureX Frontend
       ↓
      Axios
       ↓
GestureX Backend
       ↓
Firebase / Prisma / Cloudinary
```
The frontend communicates with the backend through the VITE_API_URL environment variable.

### 💡 Why GestureX?

The backend turns GestureX from a browser-only drawing experience into a complete multi-user application.

Instead of storing drawings only locally:
```text
Local Drawing
     ↓
Authenticated API
     ↓
Cloud Storage
     ↓
Database
     ↓
Personal Gallery
```
This creates a complete workflow from:
```text
authentication → creation → persistence → retrieval → deletion
```

### ⭐ Project Highlights
🔐 Firebase Google Authentication
🔑 JWT-based protected APIs
🧠 Gesture-controlled application backend
🗄️ Prisma + PostgreSQL + Neon
☁️ Cloudinary image storage
🎨 Whiteboard image persistence
👤 User-specific galleries
🛡️ Protected REST APIs
🧩 Modular Express architecture
🚀 Cloud-ready backend
