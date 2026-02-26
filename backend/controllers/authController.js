const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

function createToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );
}

async function signup(req, res, next) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    const existing = await userModel.getUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userModel.createUser({ username, email, passwordHash });
    const token = createToken(user);

    return res.status(201).json({
      user,
      token,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Username is already taken' });
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const existing = await userModel.getUserByEmail(email);
    if (!existing) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const valid = await bcrypt.compare(password, existing.password_hash);
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = {
      id: existing.id,
      username: existing.username,
      email: existing.email,
    };

    const token = createToken(user);

    return res.json({
      user,
      token,
    });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res) {
  return res.json({
    user: {
      id: req.user.id,
      username: req.user.username,
      email: req.user.email,
    },
  });
}

// For JWT-based auth, logout can be handled client-side by discarding the token.
// This endpoint exists mainly for API completeness.
async function logout(req, res) {
  return res.json({ message: 'Logged out' });
}

module.exports = {
  signup,
  login,
  me,
  logout,
};

