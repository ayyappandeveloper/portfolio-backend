const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const rateLimit = require('express-rate-limit');

// Strict rate limit for contact form: 5 per hour
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: 'Too many messages sent. Please try again in an hour.' },
});

// Simple input validator
function validateContact({ name, email, message }) {
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return 'Name must be at least 2 characters.';
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'A valid email address is required.';
  }
  if (!message || typeof message !== 'string' || message.trim().length < 10) {
    return 'Message must be at least 10 characters.';
  }
  if (message.trim().length > 2000) {
    return 'Message must be under 2000 characters.';
  }
  return null;
}

// POST /api/contact
router.post('/', contactLimiter, async (req, res) => {
  const { name, email, message } = req.body;

  // Validate
  const validationError = validateContact({ name, email, message });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  // Log in development if email creds not set
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('\n📧 [Contact Form Submission]');
    console.log(`   From:    ${name} <${email}>`);
    console.log(`   Message: ${message.trim()}\n`);
    return res.json({ success: true, message: 'Message received (email not configured — logged to console).' });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      replyTo: email,
      subject: `[Portfolio] New message from ${name}`,
      html: `
        <div style="font-family: sans-serif; max-width: 560px; color: #1a1916;">
          <h2 style="font-size: 20px; margin-bottom: 8px;">New portfolio message</h2>
          <hr style="border: none; border-top: 1px solid #e8e6e0; margin: 16px 0;" />
          <table style="width:100%; font-size:14px;">
            <tr>
              <td style="color:#6b6860; padding: 6px 0; width:80px;">Name</td>
              <td style="font-weight:500;">${name}</td>
            </tr>
            <tr>
              <td style="color:#6b6860; padding: 6px 0;">Email</td>
              <td><a href="mailto:${email}" style="color:#1a6b4a;">${email}</a></td>
            </tr>
          </table>
          <hr style="border: none; border-top: 1px solid #e8e6e0; margin: 16px 0;" />
          <p style="font-size:14px; color:#6b6860; margin-bottom:8px;">Message</p>
          <p style="font-size:15px; line-height:1.7; white-space:pre-wrap;">${message.trim()}</p>
        </div>
      `,
    });

    res.json({ success: true, message: 'Your message has been sent!' });
  } catch (err) {
    console.error('[Contact] Email error:', err.message);
    res.status(500).json({ error: 'Failed to send message. Please try again.' });
  }
});

module.exports = router;
