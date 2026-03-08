const LabTest = require("../models/LabTest");

// @route   GET /api/lab
exports.getLabTests = async (req, res, next) => {
  try {
    const { status, patientId, testCategory, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (patientId) query.patient = patientId;
    if (testCategory) query.testCategory = testCategory;

    const total = await LabTest.countDocuments(query);
    const tests = await LabTest.find(query)
      .populate("patient", "name patientId")
      .populate("doctor", "name specialization")
      .populate("technicianAssigned", "name role")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: tests.length,
      total,
      pages: Math.ceil(total / limit),
      data: tests,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/lab/:id
exports.getLabTest = async (req, res, next) => {
  try {
    const test = await LabTest.findById(req.params.id)
      .populate("patient", "name patientId dateOfBirth gender")
      .populate("doctor", "name specialization")
      .populate("technicianAssigned", "name staffId");
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Lab test not found." });
    res.json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/lab
exports.createLabTest = async (req, res, next) => {
  try {
    const test = await LabTest.create({ ...req.body, orderedBy: req.user.id });
    res.status(201).json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/lab/:id
exports.updateLabTest = async (req, res, next) => {
  try {
    const test = await LabTest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Lab test not found." });
    res.json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/lab/:id/result
exports.uploadResult = async (req, res, next) => {
  try {
    const { result } = req.body;
    const test = await LabTest.findByIdAndUpdate(
      req.params.id,
      { result, status: "Completed", completedAt: new Date() },
      { new: true },
    );
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Lab test not found." });
    res.json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/lab/:id/assign
exports.assignTechnician = async (req, res, next) => {
  try {
    const test = await LabTest.findByIdAndUpdate(
      req.params.id,
      {
        technicianAssigned: req.body.technicianId,
        status: "Sample Collected",
        sampleCollectedAt: new Date(),
      },
      { new: true },
    );
    if (!test)
      return res
        .status(404)
        .json({ success: false, message: "Lab test not found." });
    res.json({ success: true, data: test });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/lab/:id
exports.deleteLabTest = async (req, res, next) => {
  try {
    await LabTest.findByIdAndUpdate(req.params.id, { status: "Cancelled" });
    res.json({ success: true, message: "Lab test cancelled." });
  } catch (error) {
    next(error);
  }
};
