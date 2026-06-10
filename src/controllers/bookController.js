const Book = require('../models/Book');
const { AppError } = require('../middlewares/errorMiddleware');

// @desc    Get all books or search books
// @route   GET /api/books
// @access  Private (All Users)
exports.getAllBooks = async (req, res, next) => {
  try {
    const { title, author, genre, isbn } = req.query;
    
    // Build query object
    const queryObj = {};
    
    if (title) {
      queryObj.title = { $regex: title, $options: 'i' };
    }
    if (author) {
      queryObj.author = { $regex: author, $options: 'i' };
    }
    if (genre) {
      queryObj.genre = { $regex: genre, $options: 'i' };
    }
    if (isbn) {
      queryObj.isbn = isbn;
    }

    const books = await Book.find(queryObj);

    res.status(200).json({
      status: 'success',
      results: books.length,
      data: {
        books
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a new book
// @route   POST /api/catalog
// @access  Private (Librarian, Admin)
exports.createBook = async (req, res, next) => {
  try {
    const { title, author, isbn, genre, totalCopies } = req.body;

    if (!title || !author || !isbn) {
      return next(new AppError('Title, author, and ISBN are required.', 400));
    }

    // Check if ISBN already exists
    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return next(new AppError('A book with this ISBN already exists.', 400));
    }

    const newBook = await Book.create({
      title,
      author,
      isbn,
      genre,
      totalCopies: totalCopies || 1,
      availableCopies: totalCopies || 1
    });

    res.status(201).json({
      status: 'success',
      data: {
        book: newBook
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update book details
// @route   PATCH /api/catalog/:id
// @access  Private (Librarian, Admin)
exports.updateBook = async (req, res, next) => {
  try {
    const { title, author, isbn, genre, totalCopies, availableCopies } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) {
      return next(new AppError('No book found with that ID.', 404));
    }

    // Check if new ISBN is unique
    if (isbn && isbn !== book.isbn) {
      const existingBook = await Book.findOne({ isbn });
      if (existingBook) {
        return next(new AppError('A book with this ISBN already exists.', 400));
      }
      book.isbn = isbn;
    }

    if (title) book.title = title;
    if (author) book.author = author;
    if (genre) book.genre = genre;
    
    if (totalCopies !== undefined) {
      // Adjust availableCopies if totalCopies changes
      const difference = totalCopies - book.totalCopies;
      book.totalCopies = totalCopies;
      book.availableCopies = Math.max(0, book.availableCopies + difference);
    }

    if (availableCopies !== undefined) {
      if (availableCopies > book.totalCopies) {
        return next(new AppError('Available copies cannot exceed total copies.', 400));
      }
      book.availableCopies = availableCopies;
    }

    await book.save();

    res.status(200).json({
      status: 'success',
      data: {
        book
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a book
// @route   DELETE /api/catalog/:id
// @access  Private (Admin only)
exports.deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return next(new AppError('No book found with that ID.', 404));
    }

    res.status(200).json({
      status: 'success',
      message: 'Book successfully deleted'
    });
  } catch (error) {
    next(error);
  }
};
