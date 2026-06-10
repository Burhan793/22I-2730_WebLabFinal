const express = require('express');
const bookController = require('../controllers/bookController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Route to get/search books. Requires login.
router.get('/', protect, bookController.getAllBooks);

module.exports = router;
