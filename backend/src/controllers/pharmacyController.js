const Medicine = require("../models/Medicine");

// @route   GET /api/pharmacy
exports.getMedicines = async (req, res, next) => {
  try {
    const { search, category, stockStatus, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { genericName: { $regex: search, $options: "i" } },
        { medicineId: { $regex: search, $options: "i" } },
      ];
    }
    if (category) query.category = category;

    let medicines = await Medicine.find(query).sort("name");

    // Filter by stock status (virtual field)
    if (stockStatus === "Low Stock")
      medicines = medicines.filter(
        (m) => m.quantity > 0 && m.quantity <= m.reorderLevel,
      );
    else if (stockStatus === "Out of Stock")
      medicines = medicines.filter((m) => m.quantity === 0);
    else if (stockStatus === "In Stock")
      medicines = medicines.filter((m) => m.quantity > m.reorderLevel);

    const total = medicines.length;
    const paginatedMedicines = medicines.slice(
      (page - 1) * limit,
      page * limit,
    );

    res.json({
      success: true,
      count: paginatedMedicines.length,
      total,
      pages: Math.ceil(total / limit),
      data: paginatedMedicines,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/pharmacy/:id
exports.getMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine)
      return res
        .status(404)
        .json({ success: false, message: "Medicine not found." });
    res.json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/pharmacy
exports.createMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/pharmacy/:id
exports.updateMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!medicine)
      return res
        .status(404)
        .json({ success: false, message: "Medicine not found." });
    res.json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/pharmacy/:id/stock
exports.updateStock = async (req, res, next) => {
  try {
    const { quantity, operation } = req.body; // operation: 'add' | 'subtract' | 'set'
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine)
      return res
        .status(404)
        .json({ success: false, message: "Medicine not found." });

    if (operation === "add") medicine.quantity += quantity;
    else if (operation === "subtract") {
      if (medicine.quantity < quantity) {
        return res
          .status(400)
          .json({ success: false, message: "Insufficient stock." });
      }
      medicine.quantity -= quantity;
    } else {
      medicine.quantity = quantity;
    }

    await medicine.save();
    res.json({ success: true, data: medicine });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/pharmacy/:id
exports.deleteMedicine = async (req, res, next) => {
  try {
    await Medicine.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: "Medicine removed from inventory." });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/pharmacy/alerts
exports.getStockAlerts = async (req, res, next) => {
  try {
    const medicines = await Medicine.find({ isActive: true });
    const lowStock = medicines.filter(
      (m) => m.quantity > 0 && m.quantity <= m.reorderLevel,
    );
    const outOfStock = medicines.filter((m) => m.quantity === 0);
    const today = new Date();
    const thirtyDays = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiringSoon = medicines.filter(
      (m) =>
        new Date(m.expiryDate) <= thirtyDays && new Date(m.expiryDate) >= today,
    );
    const expired = medicines.filter((m) => new Date(m.expiryDate) < today);

    res.json({
      success: true,
      data: { lowStock, outOfStock, expiringSoon, expired },
    });
  } catch (error) {
    next(error);
  }
};
