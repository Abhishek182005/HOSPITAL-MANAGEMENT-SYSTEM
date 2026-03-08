const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const Notification = require("../models/Notification");

// @route   GET /api/appointments
exports.getAppointments = async (req, res, next) => {
  try {
    const {
      status,
      doctorId,
      patientId,
      date,
      page = 1,
      limit = 10,
    } = req.query;
    const query = {};

    if (status) query.status = status;
    if (doctorId) query.doctor = doctorId;
    if (patientId) query.patient = patientId;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate("patient", "name patientId contact")
      .populate("doctor", "name specialization department")
      .sort({ appointmentDate: -1, appointmentTime: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: appointments.length,
      total,
      pages: Math.ceil(total / limit),
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/appointments/:id
exports.getAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate(
        "patient",
        "name patientId dateOfBirth gender contact bloodGroup",
      )
      .populate("doctor", "name specialization department consultationFee");
    if (!appointment)
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found." });
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/appointments
exports.createAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.create({
      ...req.body,
      bookedBy: req.user.id,
    });
    res.status(201).json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/appointments/:id
exports.updateAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!appointment)
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found." });
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/appointments/:id/cancel
exports.cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      {
        status: "Cancelled",
        cancelledBy: req.user.id,
        cancellationReason: req.body.reason || "",
      },
      { new: true },
    );
    if (!appointment)
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found." });
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/appointments/:id/status
exports.updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!appointment)
      return res
        .status(404)
        .json({ success: false, message: "Appointment not found." });
    res.json({ success: true, data: appointment });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/appointments/today
exports.getTodayAppointments = async (req, res, next) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const appointments = await Appointment.find({
      appointmentDate: { $gte: startOfDay, $lte: endOfDay },
    })
      .populate("patient", "name patientId")
      .populate("doctor", "name specialization")
      .sort("appointmentTime");

    res.json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/appointments/stats
exports.getAppointmentStats = async (req, res, next) => {
  try {
    const stats = await Appointment.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayCount = await Appointment.countDocuments({
      appointmentDate: { $gte: today },
    });
    const totalCount = await Appointment.countDocuments();

    res.json({
      success: true,
      data: { breakdown: stats, todayCount, totalCount },
    });
  } catch (error) {
    next(error);
  }
};
