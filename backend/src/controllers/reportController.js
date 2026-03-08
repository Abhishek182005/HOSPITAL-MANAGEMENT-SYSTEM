const Patient = require("../models/Patient");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const Bill = require("../models/Bill");
const Medicine = require("../models/Medicine");
const LabTest = require("../models/LabTest");
const Staff = require("../models/Staff");
const Ward = require("../models/Ward");

// @route   GET /api/reports/dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalStaff,
      todayAppointments,
      pendingBills,
      lowStockMedicines,
      pendingLabTests,
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments({ isActive: true }),
      Staff.countDocuments({ isActive: true }),
      Appointment.countDocuments({
        appointmentDate: {
          $gte: new Date(new Date().setHours(0, 0, 0, 0)),
          $lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      }),
      Bill.countDocuments({ paymentStatus: { $in: ["Pending", "Partial"] } }),
      Medicine.countDocuments({
        isActive: true,
        $expr: { $lte: ["$quantity", "$reorderLevel"] },
      }),
      LabTest.countDocuments({
        status: { $in: ["Ordered", "Sample Collected", "Processing"] },
      }),
    ]);

    const admittedPatients = await Patient.countDocuments({
      status: "Admitted",
    });

    const revenueResult = await Bill.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$paidAmount" } } },
    ]);

    const wards = await Ward.find({ isActive: true });
    let totalBeds = 0,
      availableBeds = 0;
    wards.forEach((w) => {
      totalBeds += w.totalBeds;
      availableBeds += w.availableBeds;
    });

    res.json({
      success: true,
      data: {
        totalPatients,
        admittedPatients,
        totalDoctors,
        totalStaff,
        todayAppointments,
        pendingBills,
        lowStockMedicines,
        pendingLabTests,
        totalRevenue: revenueResult[0]?.total || 0,
        totalBeds,
        availableBeds,
        occupiedBeds: totalBeds - availableBeds,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/reports/appointments
exports.getAppointmentReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const match = {};
    if (startDate && endDate) {
      match.appointmentDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const byStatus = await Appointment.aggregate([
      { $match: match },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const byDoctor = await Appointment.aggregate([
      { $match: match },
      { $group: { _id: "$doctor", count: { $sum: 1 } } },
      {
        $lookup: {
          from: "doctors",
          localField: "_id",
          foreignField: "_id",
          as: "doctor",
        },
      },
      { $unwind: "$doctor" },
      {
        $project: {
          doctorName: "$doctor.name",
          specialization: "$doctor.specialization",
          count: 1,
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    const daily = await Appointment.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$appointmentDate" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({ success: true, data: { byStatus, byDoctor, daily } });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/reports/revenue
exports.getRevenueReport = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const monthly = await Bill.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
          paidAt: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$paidAt" },
          revenue: { $sum: "$paidAmount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const byCategory = await Bill.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.category",
          total: { $sum: "$items.totalPrice" },
        },
      },
      { $sort: { total: -1 } },
    ]);

    res.json({ success: true, data: { monthly, byCategory } });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/reports/patients
exports.getPatientReport = async (req, res, next) => {
  try {
    const byGender = await Patient.aggregate([
      { $group: { _id: "$gender", count: { $sum: 1 } } },
    ]);
    const byBloodGroup = await Patient.aggregate([
      { $group: { _id: "$bloodGroup", count: { $sum: 1 } } },
    ]);
    const byStatus = await Patient.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const monthlyRegistrations = await Patient.aggregate([
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      data: { byGender, byBloodGroup, byStatus, monthlyRegistrations },
    });
  } catch (error) {
    next(error);
  }
};
