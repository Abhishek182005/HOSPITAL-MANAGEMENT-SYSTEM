const Staff = require("../models/Staff");

// @route   GET /api/staff
exports.getAllStaff = async (req, res, next) => {
  try {
    const { search, role, department, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { staffId: { $regex: search, $options: "i" } },
      ];
    }
    if (role) query.role = role;
    if (department) query.department = { $regex: department, $options: "i" };

    const total = await Staff.countDocuments(query);
    const staff = await Staff.find(query)
      .populate("user", "email")
      .sort("name")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: staff.length,
      total,
      pages: Math.ceil(total / limit),
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/staff/:id
exports.getStaffMember = async (req, res, next) => {
  try {
    const staff = await Staff.findById(req.params.id).populate(
      "user",
      "email isActive",
    );
    if (!staff)
      return res
        .status(404)
        .json({ success: false, message: "Staff member not found." });
    res.json({ success: true, data: staff });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/staff
exports.createStaff = async (req, res, next) => {
  try {
    const staff = await Staff.create(req.body);
    res.status(201).json({ success: true, data: staff });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/staff/:id
exports.updateStaff = async (req, res, next) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!staff)
      return res
        .status(404)
        .json({ success: false, message: "Staff member not found." });
    res.json({ success: true, data: staff });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/staff/:id
exports.deleteStaff = async (req, res, next) => {
  try {
    await Staff.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: "Staff member deactivated." });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/staff/:id/attendance
exports.markAttendance = async (req, res, next) => {
  try {
    const { date, checkIn, checkOut, status } = req.body;
    const staff = await Staff.findById(req.params.id);
    if (!staff)
      return res
        .status(404)
        .json({ success: false, message: "Staff member not found." });

    staff.attendance.push({ date, checkIn, checkOut, status });
    await staff.save();
    res.json({ success: true, data: staff });
  } catch (error) {
    next(error);
  }
};
