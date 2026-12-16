Mctaba
5
CW
Clare Wangechi Kiama
Log out
Dashboard
My Courses
Assignments
Feedback
Code Reviews
Progress
Support
Bookings
Invoices
Interviews
Profile
Week 8: Fullstack Mastery

0/7 lessons
On this page

Learning Objectives
How File Uploads Work
Setting Up the Project
Installing and Configuring Multer
Basic Disk Storage Configuration
Understanding the File Object
File Type Validation
Building Upload Endpoints
Single File Upload
Multiple File Upload
Error Handling for Uploads
Connecting Routes to the Server
Complete Server File
Building the React Upload Form
Local Storage vs Cloud Storage
Problems with Local Disk Storage
Cloud Storage Solutions
Cloudinary Integration
Image Optimization Basics
Server-Side Optimization with Sharp
Complete Profile Picture Feature with Database
Prisma Schema Update
Profile Picture Upload Endpoint
Common Mistakes
Practical Exercise
Key Takeaways
Course overview
1
Lesson 1: File Uploads and Image Handling
16 min read
Lesson 1: File Uploads and Image Handling
Learning Objectives
By the end of this lesson, you will be able to:

Explain how file uploads work over HTTP using multipart form data
Install and configure multer for handling file uploads in Express
Validate file types and enforce size limits to protect your server
Handle single and multiple file uploads
Build a React form that sends files to your backend
Compare local disk storage with cloud storage for uploaded files
Implement a complete profile picture upload feature
How File Uploads Work
Every application eventually needs to handle files. Users want to upload profile pictures, businesses need to attach invoices, and social platforms let people share photos and videos. Up until now, your APIs have only dealt with JSON -- structured text data sent in request bodies. Files are different.

When a browser sends a file to your server, it does not use application/json. It uses a format called multipart/form-data. This encoding breaks the request body into multiple parts, each separated by a boundary string. One part might contain a text field like a username. Another part contains the binary data of an image file. Your server needs specialized middleware to parse this format -- Express's built-in express.json() cannot do it.

That is where multer comes in. Multer is the standard file upload middleware for Express. It parses multipart/form-data requests, extracts the files, and makes them available in your route handlers through req.file (for a single file) or req.files (for multiple files).

Setting Up the Project
Start with a fresh backend project. If you have an existing Express project from previous weeks, you can add file uploads to it. For this lesson, we will build a standalone example.

bash
Copy
mkdir file-upload-demo && cd file-upload-demo
npm init -y
npm install express multer cors dotenv
npm install -D nodemon
Create the basic server.

javascript
Copy
// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.json({ message: 'File upload server is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
Create the uploads directory where files will be stored.

bash
Copy
mkdir uploads
Add the dev script to your package.json.

json
Copy
{
  "scripts": {
    "dev": "nodemon server.js"
  }
}
Installing and Configuring Multer
Multer gives you control over where files are stored, what they are named, how large they can be, and which file types are accepted. Let us configure it step by step.

Basic Disk Storage Configuration
javascript
Copy
// config/upload.js
const multer = require('multer');
const path = require('path');

// Configure where and how files are stored
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Create unique filename: timestamp-randomstring.extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage: storage });

module.exports = upload;
The destination function tells multer where to save the file. The filename function controls what the file is named on disk. We add a timestamp and random number to avoid name collisions -- if two users both upload photo.jpg, they will not overwrite each other.

Understanding the File Object
When multer processes an upload, it adds a file object to the request with these properties:

Property	Description
fieldname	The name of the form field
originalname	The file's original name on the user's computer
encoding	The file's encoding type
mimetype	The file's MIME type (e.g., image/jpeg)
destination	The folder where the file was saved
filename	The name of the file on disk
path	The full path to the uploaded file
size	The file size in bytes
File Type Validation
Accepting any file type is a security risk. If you are building a profile picture feature, you should only accept images. Multer provides a fileFilter function for this.

javascript
Copy
// config/upload.js
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// Only allow image files
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  }
});

module.exports = upload;
The limits object sets the maximum file size. Here we allow up to 5 MB. For a Kenyan user on a mobile connection, keeping file sizes reasonable is important -- a 50 MB upload on a 3G connection in Kisumu will time out. Five megabytes is generous enough for high-quality photos while keeping uploads manageable.

Building Upload Endpoints
Single File Upload
javascript
Copy
// routes/upload.js
const express = require('express');
const router = express.Router();
const upload = require('../config/upload');

// Single file upload
router.post('/avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

  res.json({
    message: 'Avatar uploaded successfully',
    file: {
      originalName: req.file.originalname,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
      url: fileUrl,
    }
  });
});

module.exports = router;
The upload.single('avatar') middleware tells multer to expect exactly one file in a field named avatar. If the request includes a file in that field, multer saves it and populates req.file. If no file is sent, req.file will be undefined.

Multiple File Upload
Sometimes you need to accept several files at once -- a real estate listing with multiple property photos, for example.

javascript
Copy
// routes/upload.js (continued)

// Multiple file upload (up to 5 images)
router.post('/gallery', upload.array('photos', 5), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const files = req.files.map(file => ({
    originalName: file.originalname,
    filename: file.filename,
    size: file.size,
    url: `${req.protocol}://${req.get('host')}/uploads/${file.filename}`,
  }));

  res.json({
    message: `${files.length} file(s) uploaded successfully`,
    files: files,
  });
});
The upload.array('photos', 5) middleware accepts up to 5 files in the photos field. The files are available in req.files as an array.

Error Handling for Uploads
Multer errors -- like exceeding the file size limit -- need to be caught and returned as proper error responses.

javascript
Copy
// server.js - Add this after your routes
const multer = require('multer');

// Multer error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large. Maximum size is 5 MB.'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: 'Too many files or unexpected field name.'
      });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({ error: err.message });
  }

  next(err);
});
Connecting Routes to the Server
javascript
Copy
// server.js - Add this before the error handler
const uploadRoutes = require('./routes/upload');
app.use('/api/upload', uploadRoutes);
Complete Server File
Here is the full server with everything connected.

javascript
Copy
// server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.json({ message: 'File upload server is running' });
});

// Routes
const uploadRoutes = require('./routes/upload');
app.use('/api/upload', uploadRoutes);

// Multer error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File too large. Maximum size is 5 MB.'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: 'Too many files or unexpected field name.'
      });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({ error: err.message });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
Test it with curl:

bash
Copy
# Upload a single image
curl -X POST http://localhost:5000/api/upload/avatar \
  -F "avatar=@/path/to/your/photo.jpg"

# Upload multiple images
curl -X POST http://localhost:5000/api/upload/gallery \
  -F "photos=@photo1.jpg" \
  -F "photos=@photo2.jpg"
Expected response for a single upload:

json
Copy
{
  "message": "Avatar uploaded successfully",
  "file": {
    "originalName": "photo.jpg",
    "filename": "avatar-1698234567890-123456789.jpg",
    "size": 245678,
    "mimetype": "image/jpeg",
    "url": "http://localhost:5000/uploads/avatar-1698234567890-123456789.jpg"
  }
}
Building the React Upload Form
Now let us build the frontend. In your React project, create a component that lets users select a file and upload it.

jsx
Copy
// src/components/AvatarUpload.jsx
import { useState } from 'react';

const API_URL = 'http://localhost:5000';

export default function AvatarUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState(null);
  const [error, setError] = useState(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    setError(null);

    if (!selectedFile) return;

    // Client-side validation
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('File is too large. Maximum size is 5 MB.');
      return;
    }

    setFile(selectedFile);

    // Create preview
    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await fetch(`${API_URL}/api/upload/avatar`, {
        method: 'POST',
        body: formData,
        // Do NOT set Content-Type header -- the browser sets it
        // automatically with the correct boundary for multipart/form-data
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed');
      }

      setUploadedUrl(data.file.url);
      setFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '2rem auto', textAlign: 'center' }}>
      <h2>Upload Profile Picture</h2>

      {/* File input */}
      <div style={{ margin: '1rem 0' }}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          onChange={handleFileSelect}
        />
      </div>

      {/* Preview */}
      {preview && (
        <div style={{ margin: '1rem 0' }}>
          <img
            src={preview}
            alt="Preview"
            style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '50%' }}
          />
        </div>
      )}

      {/* Upload button */}
      {file && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          style={{
            padding: '0.5rem 2rem',
            backgroundColor: uploading ? '#999' : '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: uploading ? 'not-allowed' : 'pointer',
          }}
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      )}

      {/* Error message */}
      {error && (
        <p style={{ color: 'red', marginTop: '1rem' }}>{error}</p>
      )}

      {/* Success */}
      {uploadedUrl && (
        <div style={{ marginTop: '1rem' }}>
          <p style={{ color: 'green' }}>Upload successful!</p>
          <img
            src={uploadedUrl}
            alt="Uploaded avatar"
            style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: '50%' }}
          />
        </div>
      )}
    </div>
  );
}
There is one critical detail here: do not set the Content-Type header manually when uploading files. When you pass a FormData object as the body, the browser automatically sets Content-Type to multipart/form-data with the correct boundary string. If you set it yourself, the boundary will be missing and multer will not be able to parse the request. This is the most common file upload bug beginners encounter.

Local Storage vs Cloud Storage
Storing files on your server's disk works during development, but it has real problems in production.

Problems with Local Disk Storage
Files disappear on redeployment. Platforms like Railway and Render create a fresh container every time you deploy. Your uploaded files are gone.
Scaling breaks. If you run multiple server instances behind a load balancer, a file uploaded to server A is not visible to server B.
Disk space fills up. Your server has limited storage. A few thousand user uploads and you are out of space.
Cloud Storage Solutions
For production applications, store files in a cloud storage service.

Cloudinary is the most popular option for images. It provides image transformation (resize, crop, format conversion), a CDN for fast delivery, and a generous free tier (25,000 images per month). It is widely used across East African tech companies.

Supabase Storage integrates directly with your Supabase project if you are already using it for your database.

Cloudinary Integration
bash
Copy
npm install cloudinary multer-storage-cloudinary
javascript
Copy
// config/cloudinary.js
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'avatars',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    transformation: [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }],
  },
});

const uploadToCloud = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = uploadToCloud;
The Cloudinary integration replaces multer's disk storage with cloud storage. Files are uploaded directly to Cloudinary's servers. The transformation option automatically resizes images to 400x400 pixels and crops to focus on the face -- perfect for profile pictures.

javascript
Copy
// routes/upload.js - Cloud upload endpoint
const uploadToCloud = require('../config/cloudinary');

router.post('/avatar/cloud', uploadToCloud.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  res.json({
    message: 'Avatar uploaded to Cloudinary',
    file: {
      url: req.file.path,          // Cloudinary URL
      publicId: req.file.filename,  // Cloudinary public ID
    }
  });
});
Add your Cloudinary credentials to .env:

bash
Copy
# .env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
Sign up at cloudinary.com. The free tier is more than enough for learning and small projects.

Image Optimization Basics
Serving unoptimized images is one of the easiest ways to make your application slow, especially for users on mobile connections in Kenya. A 4 MB photo taken on a smartphone should not be served as-is to display a 200-pixel thumbnail.

Server-Side Optimization with Sharp
Sharp is the fastest image processing library for Node.js. It can resize, compress, and convert image formats.

bash
Copy
npm install sharp
javascript
Copy
// utils/optimizeImage.js
const sharp = require('sharp');
const path = require('path');

async function optimizeImage(inputPath, outputDir, options = {}) {
  const { width = 800, quality = 80, format = 'webp' } = options;

  const filename = `optimized-${Date.now()}.${format}`;
  const outputPath = path.join(outputDir, filename);

  await sharp(inputPath)
    .resize(width, null, { withoutEnlargement: true })
    .toFormat(format, { quality })
    .toFile(outputPath);

  return { filename, outputPath };
}

module.exports = optimizeImage;
Use it after multer saves the original file:

javascript
Copy
// routes/upload.js
const optimizeImage = require('../utils/optimizeImage');

router.post('/avatar/optimized', upload.single('avatar'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    // Optimize the uploaded image
    const optimized = await optimizeImage(req.file.path, 'uploads/', {
      width: 400,
      quality: 80,
      format: 'webp',
    });

    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${optimized.filename}`;

    res.json({
      message: 'Avatar uploaded and optimized',
      file: {
        original: req.file.originalname,
        optimized: optimized.filename,
        url: fileUrl,
      }
    });
  } catch (err) {
    console.error('Image optimization failed:', err);
    res.status(500).json({ error: 'Failed to optimize image' });
  }
});
WebP format typically reduces file sizes by 30-50% compared to JPEG with no visible quality loss. For your Kenyan users on Safaricom or Airtel data plans, that difference matters.

Complete Profile Picture Feature with Database
Let us tie everything together. In a real application, you would save the uploaded image URL to the user's record in the database.

Prisma Schema Update
prisma
Copy
// prisma/schema.prisma
model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  name      String
  password  String
  avatarUrl String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
Run the migration:

bash
Copy
npx prisma migrate dev --name add-avatar-url
Profile Picture Upload Endpoint
javascript
Copy
// routes/profile.js
const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const { PrismaClient } = require('@prisma/client');
const authenticateToken = require('../middleware/auth');

const prisma = new PrismaClient();

// Upload profile picture (requires authentication)
router.post('/avatar', authenticateToken, upload.single('avatar'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const avatarUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

  try {
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
      }
    });

    res.json({
      message: 'Profile picture updated',
      user: updatedUser,
    });
  } catch (err) {
    console.error('Failed to update avatar:', err);
    res.status(500).json({ error: 'Failed to update profile picture' });
  }
});

// Get current user's profile
router.get('/me', authenticateToken, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      avatarUrl: true,
    }
  });

  res.json({ user });
});

module.exports = router;
Common Mistakes
1. Setting the Content-Type header manually on fetch. When sending FormData, the browser must set the Content-Type header itself to include the multipart boundary. If you set headers: { 'Content-Type': 'multipart/form-data' }, the boundary will be missing and multer will reject the request. Remove the Content-Type header entirely -- the browser handles it.

2. Forgetting to create the uploads directory. Multer's disk storage will throw an error if the destination directory does not exist. Create it before starting your server, or add code that creates it on startup.

3. Not handling the case where no file is sent. If the file field is empty or missing, req.file will be undefined, not null. Always check if (!req.file) before accessing its properties.

4. Storing absolute file system paths in the database. Store the URL or relative path, not /home/user/projects/app/uploads/file.jpg. Absolute paths break when you deploy to a different environment.

5. Accepting all file types. Without a fileFilter, users can upload executable files, scripts, or anything else. Always restrict to the types your application actually needs.

Practical Exercise
Build a gallery upload page that:

Accepts up to 4 images at once
Shows previews of all selected images before uploading
Displays a progress indicator during upload
Shows all uploaded images in a grid after successful upload
Validates that each file is under 2 MB and is a valid image type
The backend should save files to disk and return the URLs. The frontend should display the uploaded images using those URLs.

Key Takeaways
File uploads use multipart/form-data encoding, which requires multer middleware in Express
Always validate file types with a fileFilter and set size limits to protect your server
Do not set the Content-Type header manually when sending FormData from the browser
Local disk storage works for development but fails in production -- use Cloudinary or Supabase Storage for deployed applications
Optimize images with sharp or Cloudinary transformations to reduce bandwidth usage
Store the file URL in your database, not the file itself
Client-side validation improves user experience, but server-side validation is what actually protects your application
Mark as complete
Previous
Project: Secure Notes App
Next
Lesson 2: Pagination and Advanced UI
