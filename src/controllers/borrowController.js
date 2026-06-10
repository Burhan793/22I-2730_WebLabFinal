const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const User = require('../models/User');
const { AppError } = require('../middlewares/errorMiddleware');

// @desc    Borrow a book
// @route   POST /api/borrow
// @access  Private (Member only)
exports.borrowBook = async (req, res, next) => {
  try {
    const { bookId } = req.body;

    if (!bookId) {
      return next(new AppError('Please provide a book ID.', 400));
    }

    // Find the book
    const book = await Book.findById(bookId);
    if (!book) {
      return next(new AppError('No book found with that ID.', 404));
    }

    // Check availability
    if (book.availableCopies <= 0) {
      return next(new AppError('This book is currently not available for borrowing.', 400));
    }

    // Check if user already borrowed this book and hasn't returned it
    const activeBorrow = await Borrow.findOne({
      book: bookId,
      member: req.user.id,
      status: 'Borrowed'
    });

    if (activeBorrow) {
      return next(new AppError('You have already borrowed this book and not returned it yet.', 400));
    }

    // Create borrow record
    const borrow = await Borrow.create({
      book: bookId,
      member: req.user.id
    });

    // Decrement available copies
    book.availableCopies -= 1;
    await book.save();

    // Populate book and member data
    await borrow.populate([
      { path: 'book', select: 'title author isbn' },
      { path: 'member', select: 'name email' }
    ]);

    res.status(201).json({
      status: 'success',
      data: {
        borrow
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    View borrowing history
// @route   GET /api/borrow
// @access  Private (Member: own, Librarian: all)
exports.getBorrowHistory = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'Member') {
      // Member can only view their own borrowings
      query.member = req.user.id;
    } else if (req.user.role === 'Librarian') {
      // Librarian can view all borrowings
      query = {};
    } else {
      // Admin doesn't have borrow history view access based on matrix (Member=Yes, Librarian=Yes, Admin=No)
      return next(new AppError('Forbidden: Admins do not have access to borrowing history.', 403));
    }

    const borrows = await Borrow.find(query)
      .populate('book', 'title author isbn')
      .populate('member', 'name email status')
      .sort('-borrowDate');

    res.status(200).json({
      status: 'success',
      results: borrows.length,
      data: {
        borrows
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Return a borrowed book
// @route   PATCH /api/borrow/:id/return
// @access  Private (Member, Librarian)
exports.returnBook = async (req, res, next) => {
  try {
    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return next(new AppError('No borrow record found with that ID.', 404));
    }

    // Check permissions: Librarian can return any; Member can only return their own
    if (req.user.role === 'Member' && borrow.member.toString() !== req.user.id) {
      return next(new AppError('Forbidden: You can only return books you borrowed.', 403));
    }

    // If Admin attempts, block it (Admin=No in matrix)
    if (req.user.role === 'Admin') {
      return next(new AppError('Forbidden: Admins cannot return borrowed books.', 403));
    }

    if (borrow.status === 'Returned') {
      return next(new AppError('This book has already been returned.', 400));
    }

    // Update borrow record
    borrow.status = 'Returned';
    borrow.returnDate = new Date();
    await borrow.save();

    // Increment available copies in Book
    const book = await Book.findById(borrow.book);
    if (book) {
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
      await book.save();
    }

    res.status(200).json({
      status: 'success',
      message: 'Book returned successfully',
      data: {
        borrow
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Renew borrowing period
// @route   PATCH /api/borrow/:id/renew
// @access  Private (Member only)
exports.renewBook = async (req, res, next) => {
  try {
    const borrow = await Borrow.findById(req.params.id);

    if (!borrow) {
      return next(new AppError('No borrow record found with that ID.', 404));
    }

    // Only Member who borrowed it can renew
    if (borrow.member.toString() !== req.user.id) {
      return next(new AppError('Forbidden: You can only renew books you borrowed.', 403));
    }

    if (req.user.role !== 'Member') {
      return next(new AppError('Forbidden: Only members can renew books.', 403));
    }

    if (borrow.status === 'Returned') {
      return next(new AppError('Cannot renew a book that has already been returned.', 400));
    }

    // Update due date: extend by 14 days from the current due date (or from today)
    const currentDueDate = new Date(borrow.dueDate);
    borrow.dueDate = new Date(currentDueDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    borrow.renewCount += 1;

    await borrow.save();

    res.status(200).json({
      status: 'success',
      message: 'Borrowing period extended by 14 days',
      data: {
        borrow
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    View all overdue borrowings
// @route   GET /api/borrow/overdue
// @access  Private (Librarian, Admin)
exports.getOverdueBorrows = async (req, res, next) => {
  try {
    const now = new Date();
    
    // Find active borrows where due date is in the past
    const overdueBorrows = await Borrow.find({
      status: 'Borrowed',
      dueDate: { $lt: now }
    })
      .populate('book', 'title author isbn')
      .populate('member', 'name email status')
      .sort('dueDate');

    res.status(200).json({
      status: 'success',
      results: overdueBorrows.length,
      data: {
        overdue: overdueBorrows
      }
    });
  } catch (error) {
    next(error);
  }
};
