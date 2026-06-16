// // server.js
// require('dotenv').config();
// require('dotenv').config({ path: './.env' });
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const fs = require('fs').promises;
// const path = require('path');
// const crypto = require('crypto');
// const nodemailer = require('nodemailer');

// // Import your auth routes
// const authRoutes = require('./routes/auth');

// const Career = require('./models/Career');

// const app = express();
// const PORT = process.env.PORT || 3001;

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // ---------- MongoDB Connection ----------
// mongoose.connect(process.env.MONGO_URI)
//   .then(() => console.log('MongoDB connected'))
//   .catch(err => console.error('MongoDB connection error:', err));



// // Ensure uploads/resumes folder exists
// const uploadDir = path.join(__dirname, 'uploads/resumes');
// if (!fs.existsSync(uploadDir)) {
//   fs.mkdirSync(uploadDir, { recursive: true });
// }

// // Configure multer storage
// const storage = multer.diskStorage({
//   destination: (req, file, cb) => {
//     cb(null, uploadDir);
//   },
//   filename: (req, file, cb) => {
//     const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
//     const ext = path.extname(file.originalname);
//     cb(null, `resume-${uniqueSuffix}${ext}`);
//   }
// });

// const fileFilter = (req, file, cb) => {
//   const allowedTypes = ['.pdf', '.doc', '.docx'];
//   const ext = path.extname(file.originalname).toLowerCase();
//   if (allowedTypes.includes(ext)) {
//     cb(null, true);
//   } else {
//     cb(new Error('Only PDF, DOC, DOCX files are allowed'), false);
//   }
// };

// const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// // POST endpoint
// app.post('/api/careers/apply', upload.single('resume'), async (req, res) => {
//   try {
//     const { name, email, phone, position, experience, message } = req.body;

//     // Validation
//     if (!name || !email || !phone || !position || !experience) {
//       return res.status(400).json({ message: 'All required fields must be filled' });
//     }
//     if (!req.file) {
//       return res.status(400).json({ message: 'Resume file is required' });
//     }

//     // Save to database
//     const application = new Career({
//       name,
//       email,
//       phone,
//       position,
//       experience,
//       message: message || '',
//       resumePath: req.file.path   // absolute path, you can store relative too
//     });

//     await application.save();

//     res.status(201).json({ message: 'Application submitted successfully', data: application });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Server error', error: error.message });
//   }
// });

// // (Optional) Serve uploaded files statically if needed
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));




// // ---------- Subscriber Model ----------
// const subscriberSchema = new mongoose.Schema({
//   email: { type: String, required: true, unique: true, lowercase: true, trim: true },
//   confirmed: { type: Boolean, default: false },
//   confirmationToken: { type: String, required: true },
//   createdAt: { type: Date, default: Date.now },
//   confirmedAt: Date
// });
// const Subscriber = mongoose.model('Subscriber', subscriberSchema);



// // ---------- Auth Routes ----------
// app.use('/api/auth', authRoutes);

// function generateToken(email) {
//   return crypto.randomBytes(32).toString('hex');
// }

// // Nodemailer transporter (reuse your existing config)
// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.GMAIL_EMAIL,
//     pass: process.env.GMAIL_APP_PASSWORD
//   }
// });

// async function sendConfirmationEmail(email, token) {
//   const confirmationUrl = `${process.env.BASE_URL}/confirm?email=${encodeURIComponent(email)}&token=${token}`;
//   const mailOptions = {
//     from: `"Dreamz Touch Tutorial" <${process.env.GMAIL_EMAIL}>`,
//     to: email,
//     subject: 'Please Confirm Your Subscription',
//     html: `<!-- your HTML here -->` // copy the HTML from your subscribe-server.js
//   };
//   return await transporter.sendMail(mailOptions);
// }


// // ---------- Subscription Routes ----------
// app.post('/subscribe', async (req, res) => {
//   const { email } = req.body;
//   if (!email || !email.includes('@')) {
//     return res.status(400).json({ error: 'Valid email is required' });
//   }
//   try {
//     const existing = await Subscriber.findOne({ email });
//     if (existing && existing.confirmed) {
//       return res.status(400).json({ error: 'Email already subscribed' });
//     }
//     if (existing && !existing.confirmed) {
//       await Subscriber.deleteOne({ email });
//     }
//     const token = crypto.randomBytes(32).toString('hex');
//     const subscriber = new Subscriber({ email, confirmationToken: token, confirmed: false });
//     await subscriber.save();
    
//     // Send email (use your existing transporter)
//     const confirmationUrl = `${process.env.BASE_URL}/confirm?email=${encodeURIComponent(email)}&token=${token}`;
//     await transporter.sendMail({
//       from: `"Dreamz Touch Tutorial" <${process.env.GMAIL_EMAIL}>`,
//       to: email,
//       subject: 'Please Confirm Your Subscription',
//       html: `<a href="${confirmationUrl}">Confirm subscription</a>`
//     });
    
//     res.json({ message: 'Confirmation email sent!' });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// app.get('/confirm', async (req, res) => {
//   const { email, token } = req.query;
//   try {
//     const subscriber = await Subscriber.findOne({ email, confirmationToken: token, confirmed: false });
//     if (!subscriber) return res.status(400).send('Invalid link');
//     subscriber.confirmed = true;
//     subscriber.confirmedAt = new Date();
//     subscriber.confirmationToken = undefined;
//     await subscriber.save();
//     res.send('<h2>Subscription confirmed! You can close this window.</h2>');
//   } catch (error) {
//     res.status(500).send('Server error');
//   }
// });


// app.get('/subscribers', async (req, res) => {
//   try {
//     const subscribers = await Subscriber.find({ confirmed: true }).select('email subscribedAt -_id');
//     res.json(subscribers);
//   } catch (error) {
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// // ---------- Start Server ----------
// app.listen(PORT, () => {
//   console.log(`Server running at http://localhost:${PORT}`);
// });



require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');               // ← Use standard fs for sync methods
const path = require('path');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const multer = require('multer');       // ← Add multer import

// Import your auth routes
const authRoutes = require('./routes/auth');
const Career = require('./models/Career');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------- MongoDB Connection ----------
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// ---------- Ensure uploads/resumes folder exists ----------
const uploadDir = path.join(__dirname, 'uploads/resumes');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// ---------- Multer Configuration ----------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `resume-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['.pdf', '.doc', '.docx'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, DOCX files are allowed'), false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// ---------- Careers Apply Endpoint ----------
app.post('/api/careers/apply', upload.single('resume'), async (req, res) => {
  try {
    const { name, email, phone, position, experience, message } = req.body;

    // Validation
    if (!name || !email || !phone || !position || !experience) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'Resume file is required' });
    }

    // Save to database
    const application = new Career({
      name,
      email,
      phone,
      position,
      experience,
      message: message || '',
      resumePath: req.file.path   // absolute path
    });

    await application.save();

    res.status(201).json({ message: 'Application submitted successfully', data: application });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Serve uploaded files statically (optional)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------- Subscriber Model ----------
const subscriberSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  confirmed: { type: Boolean, default: false },
  confirmationToken: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  confirmedAt: Date
});
const Subscriber = mongoose.model('Subscriber', subscriberSchema);

// ---------- Auth Routes ----------
app.use('/api/auth', authRoutes);

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_EMAIL,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

// ---------- Subscription Routes ----------
app.post('/subscribe', async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required' });
  }
  try {
    let existing = await Subscriber.findOne({ email });
    if (existing && existing.confirmed) {
      return res.status(400).json({ error: 'Email already subscribed' });
    }
    if (existing && !existing.confirmed) {
      await Subscriber.deleteOne({ email });
    }
    const token = crypto.randomBytes(32).toString('hex');
    const subscriber = new Subscriber({ email, confirmationToken: token, confirmed: false });
    await subscriber.save();

    const confirmationUrl = `${process.env.BASE_URL}/confirm?email=${encodeURIComponent(email)}&token=${token}`;
    await transporter.sendMail({
      from: `"Dreamz Touch Tutorial" <${process.env.GMAIL_EMAIL}>`,
      to: email,
      subject: 'Please Confirm Your Subscription',
      html: `<a href="${confirmationUrl}">Confirm subscription</a>`
    });

    res.json({ message: 'Confirmation email sent!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/confirm', async (req, res) => {
  const { email, token } = req.query;
  try {
    const subscriber = await Subscriber.findOne({ email, confirmationToken: token, confirmed: false });
    if (!subscriber) return res.status(400).send('Invalid link');
    subscriber.confirmed = true;
    subscriber.confirmedAt = new Date();
    subscriber.confirmationToken = undefined;
    await subscriber.save();
    res.send('<h2>Subscription confirmed! You can close this window.</h2>');
  } catch (error) {
    res.status(500).send('Server error');
  }
});

app.get('/subscribers', async (req, res) => {
  try {
    const subscribers = await Subscriber.find({ confirmed: true }).select('email subscribedAt -_id');
    res.json(subscribers);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ---------- Start Server ----------
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});