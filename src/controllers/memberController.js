const User = require('../models/User');
const { AppError } = require('../middlewares/errorMiddleware');

// @desc    View all members
// @route   GET /api/members
// @access  Private (Librarian, Admin)
exports.getAllMembers = async (req, res, next) => {
  try {
    // Return only users with the 'Member' role
    const members = await User.find({ role: 'Member' });

    res.status(200).json({
      status: 'success',
      results: members.length,
      data: {
        members
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Suspend or activate a member
// @route   PATCH /api/members/:id/status
// @access  Private (Admin only)
exports.updateMemberStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !['Active', 'Suspended'].includes(status)) {
      return next(new AppError('Please provide a valid status: Active or Suspended.', 400));
    }

    const member = await User.findById(req.params.id);

    if (!member) {
      return next(new AppError('No member found with that ID.', 404));
    }

    if (member.role !== 'Member') {
      return next(new AppError('Only accounts with the Member role can be suspended or activated.', 400));
    }

    member.status = status;
    await member.save();

    // Hide password before response
    member.password = undefined;

    res.status(200).json({
      status: 'success',
      message: `Member account has been successfully ${status.toLowerCase()}d.`,
      data: {
        member
      }
    });
  } catch (error) {
    next(error);
  }
};
