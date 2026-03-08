const Patient = require("../models/Patient");

// @route   GET /api/patients
exports.getPatients = async (req, res, next) => {
  try {
    const { search, status, bloodGroup, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { patientId: { $regex: search, $options: "i" } },
        { "contact.phone": { $regex: search, $options: "i" } },
      ];
    }
    if (status) query.status = status;
    if (bloodGroup) query.bloodGroup = bloodGroup;

    const total = await Patient.countDocuments(query);
    const patients = await Patient.find(query)
      .populate("assignedDoctor", "name specialization")
      .populate("assignedWard", "name type")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: patients.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: Number(page),
      data: patients,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/patients/:id
exports.getPatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate("assignedDoctor", "name specialization department")
      .populate("assignedWard", "name type floor");

    if (!patient)
      return res
        .status(404)
        .json({ success: false, message: "Patient not found." });
    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/patients
exports.createPatient = async (req, res, next) => {
  try {
    const patient = await Patient.create({
      ...req.body,
      registeredBy: req.user.id,
    });
    res.status(201).json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/patients/:id
exports.updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!patient)
      return res
        .status(404)
        .json({ success: false, message: "Patient not found." });
    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/patients/:id
exports.deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient)
      return res
        .status(404)
        .json({ success: false, message: "Patient not found." });
    res.json({ success: true, message: "Patient deleted successfully." });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/patients/:id/admit
exports.admitPatient = async (req, res, next) => {
  try {
    const { wardId, bedNumber, assignedDoctor } = req.body;
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      {
        status: "Admitted",
        admittedAt: new Date(),
        assignedWard: wardId,
        assignedBed: bedNumber,
        assignedDoctor,
      },
      { new: true },
    );
    if (!patient)
      return res
        .status(404)
        .json({ success: false, message: "Patient not found." });
    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/patients/:id/discharge
exports.dischargePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      {
        status: "Discharged",
        dischargedAt: new Date(),
        assignedWard: null,
        assignedBed: null,
      },
      { new: true },
    );
    if (!patient)
      return res
        .status(404)
        .json({ success: false, message: "Patient not found." });
    res.json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/patients/stats
exports.getPatientStats = async (req, res, next) => {
  try {
    const total = await Patient.countDocuments();
    const admitted = await Patient.countDocuments({ status: "Admitted" });
    const discharged = await Patient.countDocuments({ status: "Discharged" });
    const active = await Patient.countDocuments({ status: "Active" });

    const bloodGroupStats = await Patient.aggregate([
      { $group: { _id: "$bloodGroup", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      data: { total, admitted, discharged, active, bloodGroupStats },
    });
  } catch (error) {
    next(error);
  }
};
