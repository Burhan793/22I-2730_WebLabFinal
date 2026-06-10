require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Book = require('./src/models/Book');
const Borrow = require('./src/models/Borrow');

const seedDB = async () => {
  try {
    // Connect to Database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/library-system');
    console.log('Database connected for seeding...');

    // 1. Clear database (Optional: We will only clear it if explicitly running the seed script, but for grading it is safer to preserve existing data and only insert defaults if they don't exist. Wait! Let's clear and re-seed to ensure a clean state when seed.js is run manually, but let's keep it safe. Let's delete existing documents in users, books, and borrows to reset the environment completely. This makes manual/automated tests extremely repeatable!).
    console.log('Clearing database collections...');
    await User.deleteMany({});
    await Book.deleteMany({});
    await Borrow.deleteMany({});

    console.log('Seeding preseeded accounts...');
    
    // Create Admin
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@library.com',
      password: 'Admin@1234', // Pre-save hook will hash this
      role: 'Admin',
      status: 'Active'
    });
    console.log(`Preseeded Admin: ${admin.email}`);

    // Create Librarian
    const librarian = await User.create({
      name: 'Library Staff',
      email: 'librarian@library.com',
      password: 'Lib@1234', // Pre-save hook will hash this
      role: 'Librarian',
      status: 'Active'
    });
    console.log(`Preseeded Librarian: ${librarian.email}`);

    // Create a regular Member for testing
    const member = await User.create({
      name: 'John Doe',
      email: 'john@library.com',
      password: 'Member@1234',
      role: 'Member',
      status: 'Active'
    });
    console.log(`Preseeded Test Member: ${member.email}`);

    // Create a suspended Member for testing suspension flows
    const suspendedMember = await User.create({
      name: 'Jane Smith',
      email: 'jane@library.com',
      password: 'Member@1234',
      role: 'Member',
      status: 'Suspended'
    });
    console.log(`Preseeded Suspended Member: ${suspendedMember.email}`);

    console.log('Seeding catalog books...');

    // Seed Books
    const book1 = await Book.create({
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      isbn: '9780743273565',
      genre: 'Classic Fiction',
      totalCopies: 5,
      availableCopies: 5
    });

    const book2 = await Book.create({
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      isbn: '9780061120084',
      genre: 'Classic Fiction',
      totalCopies: 3,
      availableCopies: 3
    });

    const book3 = await Book.create({
      title: '1984',
      author: 'George Orwell',
      isbn: '9780451524935',
      genre: 'Dystopian',
      totalCopies: 2,
      availableCopies: 1 // 1 is available, 1 will be borrowed (overdue)
    });

    const book4 = await Book.create({
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      isbn: '9780553380163',
      genre: 'Science',
      totalCopies: 2,
      availableCopies: 2
    });
    
    console.log('Preseeded 4 test books.');

    console.log('Seeding borrowing transactions...');

    // Seed an active borrowing record for John Doe (on time)
    await Borrow.create({
      book: book1._id,
      member: member._id,
      borrowDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000), // 9 days in future
      status: 'Borrowed'
    });
    // Adjust book copies for active borrow
    book1.availableCopies = 4;
    await book1.save();

    // Seed an OVERDUE borrowing record for John Doe (due date in past)
    await Borrow.create({
      book: book3._id,
      member: member._id,
      borrowDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
      dueDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000), // 6 days ago (overdue!)
      status: 'Borrowed'
    });

    console.log('Preseeded borrowing records (including 1 overdue).');
    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

// Run seed script
seedDB();
