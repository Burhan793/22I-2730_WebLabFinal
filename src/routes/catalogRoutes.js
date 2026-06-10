const express = require('express');
const bookController = require('../controllers/bookController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// All catalog routes are protected
router.use(protect);

// Post new book - Librarian and Admin
router.post('/', restrictTo('Librarian', 'Admin'), bookController.createBook);

// Update/Delete book by ID - role restrictions handled individually
router.route('/:id')
  .patch(restrictTo('Librarian', 'Admin'), bookController.updateBook)
  .delete(restrictTo('Admin'), bookController.deleteBook);

module.exports = router;
