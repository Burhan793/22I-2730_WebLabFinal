const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a book title'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'Please provide an author'],
    trim: true
  },
  isbn: {
    type: String,
    required: [true, 'Please provide an ISBN'],
    unique: true,
    trim: true
  },
  genre: {
    type: String,
    trim: true,
    default: 'General'
  },
  availableCopies: {
    type: Number,
    required: [true, 'Please specify available copies'],
    min: [0, 'Available copies cannot be negative'],
    default: 1
  },
  totalCopies: {
    type: Number,
    required: [true, 'Please specify total copies'],
    min: [1, 'Total copies must be at least 1'],
    default: 1
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Set available copies to total copies before saving new book, if not specified
bookSchema.pre('validate', function(next) {
  if (this.isNew && this.availableCopies === undefined) {
    this.availableCopies = this.totalCopies;
  }
  if (this.availableCopies > this.totalCopies) {
    this.availableCopies = this.totalCopies;
  }
  next();
});

module.exports = mongoose.model('Book', bookSchema);
