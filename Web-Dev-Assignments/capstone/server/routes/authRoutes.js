const express = require('express');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const uploadResume = require('../middleware/upload');
const handleValidationErrors = require('../middleware/validate');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

/**
 * Format user object for client responses (excludes password).
 */
const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  headline: user.headline,
  bio: user.bio,
  skills: user.skills,
  experienceYears: user.experienceYears,
  location: user.location,
  portfolioUrl: user.portfolioUrl,
  defaultResumeUrl: user.defaultResumeUrl,
  savedJobs: user.savedJobs,
  companyName: user.companyName,
  companyWebsite: user.companyWebsite,
  companyDescription: user.companyDescription,
});

// @route   POST /api/auth/register
// @desc    Register a new Job Seeker or Recruiter
// @access  Public
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Full name is required'),
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['seeker', 'recruiter']).withMessage('Invalid role selected'),
    handleValidationErrors,
  ],
  async (req, res, next) => {
    try {
      const { name, email, password, role, companyName, location } = req.body;

      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({ message: 'An account with this email already exists.' });
      }

      if (role === 'recruiter' && (!companyName || !companyName.trim())) {
        return res.status(400).json({ message: 'Company name is required for recruiters.' });
      }

      const user = await User.create({
        name,
        email,
        password,
        role: role || 'seeker',
        companyName: role === 'recruiter' ? companyName.trim() : '',
        location: location || '',
      });

      res.status(201).json({
        user: formatUserResponse(user),
        token: generateToken(user._id),
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   POST /api/auth/login
// @desc    Authenticate user & return JWT
// @access  Public
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidationErrors,
  ],
  async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const user = await User.findOne({ email }).select('+password');

      if (!user || !(await user.matchPassword(password))) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      res.json({
        user: formatUserResponse(user),
        token: generateToken(user._id),
      });
    } catch (error) {
      next(error);
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current logged-in user profile
// @access  Private
router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('savedJobs');
    res.json({ user: formatUserResponse(user) });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/auth/profile
// @desc    Update user profile (skills, bio, company info, optional default resume)
// @access  Private
router.put('/profile', protect, uploadResume.single('resume'), async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const {
      name,
      headline,
      bio,
      skills,
      experienceYears,
      location,
      portfolioUrl,
      companyName,
      companyWebsite,
      companyDescription,
    } = req.body;

    if (name !== undefined && name.trim()) user.name = name.trim();
    if (headline !== undefined) user.headline = headline.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (location !== undefined) user.location = location.trim();
    if (portfolioUrl !== undefined) user.portfolioUrl = portfolioUrl.trim();
    if (experienceYears !== undefined) user.experienceYears = Number(experienceYears) || 0;

    if (skills !== undefined) {
      user.skills = Array.isArray(skills)
        ? skills.map((s) => s.trim()).filter(Boolean)
        : String(skills)
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);
    }

    if (user.role === 'recruiter') {
      if (companyName !== undefined) user.companyName = companyName.trim();
      if (companyWebsite !== undefined) user.companyWebsite = companyWebsite.trim();
      if (companyDescription !== undefined) user.companyDescription = companyDescription.trim();
    }

    if (req.file) {
      user.defaultResumeUrl = `/uploads/${req.file.filename}`;
    }

    await user.save();
    res.json({ message: 'Profile updated successfully.', user: formatUserResponse(user) });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
