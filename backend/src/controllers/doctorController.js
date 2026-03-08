const Doctor = require("../models/Doctor");

// @route   GET /api/doctors
exports.getDoctors = async (req, res, next) => {
  try {
    const {
      search,
      department,
      specialization,
      availabilityStatus,
      page = 1,
      limit = 10,
    } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { doctorId: { $regex: search, $options: "i" } },
        { specialization: { $regex: search, $options: "i" } },
      ];
    }
    if (department) query.department = { $regex: department, $options: "i" };
    if (specialization)
      query.specialization = { $regex: specialization, $options: "i" };
    if (availabilityStatus) query.availabilityStatus = availabilityStatus;
    query.isActive = true;

    const total = await Doctor.countDocuments(query);
    const doctors = await Doctor.find(query)
      .populate("user", "email")
      .sort("name")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: doctors.length,
      total,
      pages: Math.ceil(total / limit),
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/doctors/:id
exports.getDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate("user", "email")
      .populate("assignedPatients", "name patientId");
    if (!doctor)
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found." });
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/doctors
exports.createDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.create(req.body);
    res.status(201).json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/doctors/:id
exports.updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!doctor)
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found." });
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/doctors/:id
exports.deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!doctor)
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found." });
    res.json({ success: true, message: "Doctor deactivated successfully." });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/doctors/:id/schedule
exports.getDoctorSchedule = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id).select(
      "name schedule availabilityStatus",
    );
    if (!doctor)
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found." });
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/doctors/:id/availability
exports.updateAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { availabilityStatus: req.body.availabilityStatus },
      { new: true },
    );
    if (!doctor)
      return res
        .status(404)
        .json({ success: false, message: "Doctor not found." });
    res.json({ success: true, data: doctor });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/doctors/departments
exports.getDepartments = async (req, res, next) => {
  try {
    const departments = await Doctor.distinct("department");
    res.json({ success: true, data: departments });
  } catch (error) {
    next(error);
  }
};
