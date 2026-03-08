const Ward = require("../models/Ward");
const Patient = require("../models/Patient");

// @route   GET /api/wards
exports.getWards = async (req, res, next) => {
  try {
    const { type, isActive = true } = req.query;
    const query = { isActive };
    if (type) query.type = type;

    const wards = await Ward.find(query)
      .populate("assignedDoctor", "name specialization")
      .populate("headNurse", "name role")
      .sort("name");

    res.json({ success: true, count: wards.length, data: wards });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/wards/:id
exports.getWard = async (req, res, next) => {
  try {
    const ward = await Ward.findById(req.params.id)
      .populate("assignedDoctor", "name specialization")
      .populate("headNurse", "name role")
      .populate("beds.patient", "name patientId");
    if (!ward)
      return res
        .status(404)
        .json({ success: false, message: "Ward not found." });
    res.json({ success: true, data: ward });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/wards
exports.createWard = async (req, res, next) => {
  try {
    const {
      name,
      type,
      floor,
      totalBeds,
      bedType,
      assignedDoctor,
      headNurse,
      description,
    } = req.body;

    // Auto-create beds
    const beds = Array.from({ length: totalBeds }, (_, i) => ({
      bedNumber: `${name.substring(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
      type: bedType || "General",
      status: "Available",
    }));

    const ward = await Ward.create({
      name,
      type,
      floor,
      totalBeds,
      beds,
      assignedDoctor,
      headNurse,
      description,
    });
    res.status(201).json({ success: true, data: ward });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/wards/:id
exports.updateWard = async (req, res, next) => {
  try {
    const ward = await Ward.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!ward)
      return res
        .status(404)
        .json({ success: false, message: "Ward not found." });
    res.json({ success: true, data: ward });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/wards/:wardId/beds/:bedId/allocate
exports.allocateBed = async (req, res, next) => {
  try {
    const { patientId } = req.body;
    const ward = await Ward.findById(req.params.wardId);
    if (!ward)
      return res
        .status(404)
        .json({ success: false, message: "Ward not found." });

    const bed = ward.beds.id(req.params.bedId);
    if (!bed)
      return res
        .status(404)
        .json({ success: false, message: "Bed not found." });
    if (bed.status === "Occupied")
      return res
        .status(400)
        .json({ success: false, message: "Bed is already occupied." });

    bed.status = "Occupied";
    bed.patient = patientId;
    bed.admittedAt = new Date();
    await ward.save();

    res.json({ success: true, data: ward });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/wards/:wardId/beds/:bedId/release
exports.releaseBed = async (req, res, next) => {
  try {
    const ward = await Ward.findById(req.params.wardId);
    if (!ward)
      return res
        .status(404)
        .json({ success: false, message: "Ward not found." });

    const bed = ward.beds.id(req.params.bedId);
    if (!bed)
      return res
        .status(404)
        .json({ success: false, message: "Bed not found." });

    bed.status = "Available";
    bed.patient = null;
    bed.admittedAt = null;
    await ward.save();

    res.json({ success: true, data: ward });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/wards/availability
exports.getBedAvailability = async (req, res, next) => {
  try {
    const wards = await Ward.find({ isActive: true });
    const summary = wards.map((w) => ({
      wardId: w._id,
      name: w.name,
      type: w.type,
      totalBeds: w.totalBeds,
      availableBeds: w.availableBeds,
      occupiedBeds: w.occupiedBeds,
    }));
    const totalAvailable = summary.reduce((sum, w) => sum + w.availableBeds, 0);
    const totalOccupied = summary.reduce((sum, w) => sum + w.occupiedBeds, 0);

    res.json({
      success: true,
      data: { summary, totalAvailable, totalOccupied },
    });
  } catch (error) {
    next(error);
  }
};
