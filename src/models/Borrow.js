const mongoose = require('mongoose');

const borrowSchema = new mongoose.Schema({
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Please specify a book ID']
  },
  member: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Please specify a member ID']
  },
  borrowDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  dueDate: {
    type: Date,
    default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Default 14 days
    required: true
  },
  returnDate: {
    type: Date
  },
  status: {
    type: String,
    enum: ['Borrowed', 'Returned'],
    default: 'Borrowed',
    required: true
  },
  renewCount: {
    type: Number,
    default: 0,
    min: 0
  }
});

module.exports = mongoose.model('Borrow', borrowSchema);
