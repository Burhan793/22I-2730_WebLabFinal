const express = require('express');
const borrowController = require('../controllers/borrowController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// All borrowing routes require authentication
router.use(protect);

// Overdue route (Librarian and Admin only)
// Note: Placed above root GET route to prevent conflict
router.get('/overdue', restrictTo('Librarian', 'Admin'), borrowController.getOverdueBorrows);

// Root routes: POST (borrow book) and GET (borrow history)
router.route('/')
  .post(restrictTo('Member'), borrowController.borrowBook)
  .get(restrictTo('Member', 'Librarian'), borrowController.getBorrowHistory);

// Action routes: return and renew
router.patch('/:id/return', restrictTo('Member', 'Librarian'), borrowController.returnBook);
router.patch('/:id/renew', restrictTo('Member'), borrowController.renewBook);

module.exports = router;
