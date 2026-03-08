const EMR = require("../models/EMR");

// @route   GET /api/emr
exports.getEMRs = async (req, res, next) => {
  try {
    const { patientId, doctorId, page = 1, limit = 10 } = req.query;
    const query = {};
    if (patientId) query.patient = patientId;
    if (doctorId) query.doctor = doctorId;

    const total = await EMR.countDocuments(query);
    const records = await EMR.find(query)
      .populate("patient", "name patientId")
      .populate("doctor", "name specialization")
      .sort("-visitDate")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: records.length,
      total,
      pages: Math.ceil(total / limit),
      data: records,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/emr/:id
exports.getEMR = async (req, res, next) => {
  try {
    const record = await EMR.findById(req.params.id)
      .populate(
        "patient",
        "name patientId dateOfBirth gender bloodGroup allergies",
      )
      .populate("doctor", "name specialization department")
      .populate("prescriptions.medicine", "name category")
      .populate("labTests");
    if (!record)
      return res
        .status(404)
        .json({ success: false, message: "EMR record not found." });
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/emr
exports.createEMR = async (req, res, next) => {
  try {
    const record = await EMR.create(req.body);
    res.status(201).json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/emr/:id
exports.updateEMR = async (req, res, next) => {
  try {
    const record = await EMR.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!record)
      return res
        .status(404)
        .json({ success: false, message: "EMR record not found." });
    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/emr/:id
exports.deleteEMR = async (req, res, next) => {
  try {
    await EMR.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "EMR record deleted." });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/emr/patient/:patientId
exports.getPatientHistory = async (req, res, next) => {
  try {
    const records = await EMR.find({ patient: req.params.patientId })
      .populate("doctor", "name specialization")
      .sort("-visitDate");
    res.json({ success: true, count: records.length, data: records });
  } catch (error) {
    next(error);
  }
};
