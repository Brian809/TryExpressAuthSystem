const express = require('express');
const router = express.Router();
const User = require('../../models/Users.js');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// 生产环境请使用环境变量存储密钥
const jwtSecret = process.env.JWT_SECRET;

// generate hashed password
const hashPassword = async (password) => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

// verify password
const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// parse JSON bodies for this router
router.use(express.json());

// Register a new user

router.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  console.log('Received registration data:', req.body);

  try {
    const hashedPassword = await hashPassword(password);
    const user = await User.create({ username, email, password: hashedPassword });
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (error) {
    res.status(400).json({ message: 'Error registering user', error });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await User.findOne({ where: { username } });
    if (!user) {
      return res.status(401).json({ message: 'Authentication failed' });
    }

    const passwordValid = await verifyPassword(password, user.password);
    if (!passwordValid) {
      return res.status(401).json({ message: 'Authentication failed' });
    }

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, jwtSecret, { expiresIn: '1h' });
    res.json({ message: 'Authentication successful', token, user_info: { id: user.id, username: user.username, email: user.email, role: user.role} });
  } catch (error) {
    res.status(500).json({ message: 'Error during authentication', error });
  }
});

router.get('/profile/byid/:id', async (req, res) => {

  const userId = req.params.id;

  try {
    const user = await User.findByPk(userId, { attributes: { exclude: ['password'] } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user profile', error });
  }
});

router.get('/profile/byusername/:username', async (req, res) => {
  const username = req.params.username;

  try {
    const user = await User.findOne({ where: { username }, attributes: { exclude: ['password'] } });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user profile', error });
  }
});

router.put('/profile/update/:id', async (req, res) => {
  const userId = req.params.id;
  const { email, password } = req.body;

  try {
    // check permission (only admin)
    if (req.auth.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: You do not have permission to update this profile' });
    }
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email) user.email = email;
    if (password) user.password = await hashPassword(password);

    await user.save();
    res.json({ message: 'User profile updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user profile', error });
  }
});

router.patch('/profile/update/self', async (req, res) => {
  const userId = req.auth.id;
  const { email, password } = req.body;


  try {
    // users can update their own profile
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (email) user.email = email;
    if (password) user.password = await hashPassword(password);

    await user.save();
    res.json({ message: 'User profile updated successfully', user });
  } catch (error) {
    res.status(500).json({ message: 'Error updating user profile', error });
  }
});


module.exports = router;