const express = require('express');
const memberController = require('../controllers/memberController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// All member management routes are protected
router.use(protect);

// View all members - Librarian and Admin
router.get('/', restrictTo('Librarian', 'Admin'), memberController.getAllMembers);

// Suspend/Activate member - Admin only
router.patch('/:id/status', restrictTo('Admin'), memberController.updateMemberStatus);

module.exports = router;
