


// subscribe-server.js (Updated)
const express = require('express');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// File paths
const pendingSubscribersFile = path.join(__dirname, 'pending-subscribers.json');
const confirmedSubscribersFile = path.join(__dirname, 'confirmed-subscribers.json');

// Nodemailer configuration
const transporter = nodemailer.createTransport({
   service: 'gmail',
   auth: {
       user: process.env.GMAIL_EMAIL,
       pass: process.env.GMAIL_APP_PASSWORD
   }
});

// Helper functions
async function readPendingSubscribers() {
   try {
       const data = await fs.readFile(pendingSubscribersFile, 'utf-8');
       return JSON.parse(data);
   } catch (error) {
       return [];
   }
}

async function writePendingSubscribers(subscribers) {
   await fs.writeFile(pendingSubscribersFile, JSON.stringify(subscribers, null, 2));
}

async function readConfirmedSubscribers() {
   try {
       const data = await fs.readFile(confirmedSubscribersFile, 'utf-8');
       return JSON.parse(data);
   } catch (error) {
       return [];
   }
}

async function writeConfirmedSubscribers(subscribers) {
   await fs.writeFile(confirmedSubscribersFile, JSON.stringify(subscribers, null, 2));
}

// Generate confirmation token
function generateToken(email) {
   return crypto.randomBytes(32).toString('hex');
}

// Send confirmation email
async function sendConfirmationEmail(email, token) {
   const confirmationUrl = `${process.env.BASE_URL}/confirm?email=${encodeURIComponent(email)}&token=${token}`;
   
   const mailOptions = {
       from: `"Dreamz Touch Tutorial" <${process.env.GMAIL_EMAIL}>`,
       to: email,
       subject: 'Please Confirm Your Subscription',
       html: `
           <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
               <h2>📧 Dreamz Touch Tutorial</h2>
               <h3>Please Confirm Subscription</h3>
               <p>Thank you for subscribing to Dreamz Touch Tutorial! Please confirm your email address by clicking the link below:</p>
               <p><a href="${confirmationUrl}" style="display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px;">Yes, subscribe me to this list.</a></p>
               <p>If you received this email by mistake, simply delete it. You won't be subscribed if you don't click the confirmation link above.</p>
               <p>For questions about this list, please contact:</p>
               <p><strong>sonoojtp@gmail.com</strong></p>
               <hr>
               <p style="font-size: 12px; color: #666;">Dreamz Touch Tutorial - Your Learning Partner</p>
           </div>
       `
   };
   
   return await transporter.sendMail(mailOptions);
}

// POST /subscribe - Store pending subscriber and send confirmation email
app.post('/subscribe', async (req, res) => {
   const { email } = req.body;
   
   // Validation
   if (!email || !email.includes('@')) {
       return res.status(400).json({ error: 'Valid email is required' });
   }
   
   try {
       // Check if already confirmed
       const confirmedSubscribers = await readConfirmedSubscribers();
       if (confirmedSubscribers.includes(email)) {
           return res.status(400).json({ error: 'Email already subscribed' });
       }
       
       // Check if already pending
       const pendingSubscribers = await readPendingSubscribers();
       const existingPending = pendingSubscribers.find(s => s.email === email);
       if (existingPending) {
           return res.status(400).json({ error: 'Confirmation email already sent. Please check your inbox.' });
       }
       
       // Generate token and store pending subscriber
       const token = generateToken(email);
       pendingSubscribers.push({ email, token, createdAt: new Date().toISOString() });
       await writePendingSubscribers(pendingSubscribers);
       
       // Send confirmation email
       await sendConfirmationEmail(email, token);
       
       res.status(200).json({ 
           message: 'Confirmation email sent! Please check your inbox and click the link to confirm.'
       });
       
   } catch (error) {
       console.error('Subscription error:', error);
       res.status(500).json({ error: 'Failed to send confirmation email. Please try again.' });
   }
});

// GET /confirm - Verify email and complete subscription
app.get('/confirm', async (req, res) => {
   const { email, token } = req.query;
   
   if (!email || !token) {
       return res.status(400).send('Invalid confirmation link');
   }
   
   try {
       const pendingSubscribers = await readPendingSubscribers();
       const pendingIndex = pendingSubscribers.findIndex(s => s.email === email && s.token === token);
       
       if (pendingIndex === -1) {
           return res.status(400).send('Invalid or expired confirmation link');
       }
       
       // Remove from pending and add to confirmed
       pendingSubscribers.splice(pendingIndex, 1);
       await writePendingSubscribers(pendingSubscribers);
       
       const confirmedSubscribers = await readConfirmedSubscribers();
       if (!confirmedSubscribers.includes(email)) {
           confirmedSubscribers.push(email);
           await writeConfirmedSubscribers(confirmedSubscribers);
       }
       
       // Return success HTML page
       res.send(`
           <!DOCTYPE html>
           <html>
           <head>
               <title>Subscription Confirmed</title>
               <style>
                   body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                   .container { max-width: 500px; margin: 0 auto; background: #f9f9f9; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                   h2 { color: #4CAF50; }
                   .btn { display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
               </style>
           </head>
           <body>
               <div class="container">
                   <h2>✅ Subscription Confirmed!</h2>
                   <p>Thank you for confirming your subscription to Dreamz Touch Tutorial.</p>
                   <p>You will now receive updates about new tutorials and courses.</p>
                   <a href="http://localhost:3000/" class="btn">Return to Website</a>
               </div>
           </body>
           </html>
       `);
       
   } catch (error) {
       console.error('Confirmation error:', error);
       res.status(500).send('Internal server error');
   }
});

// GET /subscribers - List confirmed subscribers (for testing)
app.get('/subscribers', async (req, res) => {
   const subscribers = await readConfirmedSubscribers();
   res.json(subscribers);
});

app.listen(PORT, () => {
   console.log(`Server running at http://localhost:${PORT}`);
});