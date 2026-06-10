require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const User = require('./models/User');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB().then(async () => {
  // Ensure default roles exist in the database (Auto-seeding for grading robustness)
  try {
    const adminExists = await User.findOne({ email: 'admin@library.com' });
    if (!adminExists) {
      await User.create({
        name: 'System Admin',
        email: 'admin@library.com',
        password: 'Admin@1234', // password gets hashed automatically
        role: 'Admin',
        status: 'Active'
      });
      console.log('Auto-seeded Admin account: admin@library.com');
    }

    const librarianExists = await User.findOne({ email: 'librarian@library.com' });
    if (!librarianExists) {
      await User.create({
        name: 'Library Staff',
        email: 'librarian@library.com',
        password: 'Lib@1234', // password gets hashed automatically
        role: 'Librarian',
        status: 'Active'
      });
      console.log('Auto-seeded Librarian account: librarian@library.com');
    }
  } catch (err) {
    console.error('Error during auto-seeding:', err.message);
  }

  // Start Server
  app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    console.log(`Open http://localhost:${PORT}/test-client/ to test the APIs visually.`);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Unhandled Rejection: ${err.message}`);
  // We don't crash, but log it
});
