const express = require('express');
const authController = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);

// Protected routes
router.use(protect);
router.route('/profile')
  .get(authController.getProfile)
  .patch(authController.updateProfile);

module.exports = router;
