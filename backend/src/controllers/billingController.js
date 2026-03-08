const Bill = require("../models/Bill");

// @route   GET /api/billing
exports.getBills = async (req, res, next) => {
  try {
    const { paymentStatus, patientId, page = 1, limit = 10 } = req.query;
    const query = {};
    if (paymentStatus) query.paymentStatus = paymentStatus;
    if (patientId) query.patient = patientId;

    const total = await Bill.countDocuments(query);
    const bills = await Bill.find(query)
      .populate("patient", "name patientId")
      .populate("doctor", "name specialization")
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: bills.length,
      total,
      pages: Math.ceil(total / limit),
      data: bills,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/billing/:id
exports.getBill = async (req, res, next) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate("patient", "name patientId address contact")
      .populate("doctor", "name specialization")
      .populate("appointment");
    if (!bill)
      return res
        .status(404)
        .json({ success: false, message: "Bill not found." });
    res.json({ success: true, data: bill });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/billing
exports.createBill = async (req, res, next) => {
  try {
    const { items, discount = 0, taxRate = 0 } = req.body;

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount - discount;

    const bill = await Bill.create({
      ...req.body,
      subtotal,
      taxAmount,
      totalAmount,
      generatedBy: req.user.id,
    });
    res.status(201).json({ success: true, data: bill });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/billing/:id
exports.updateBill = async (req, res, next) => {
  try {
    const bill = await Bill.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!bill)
      return res
        .status(404)
        .json({ success: false, message: "Bill not found." });
    res.json({ success: true, data: bill });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/billing/:id/pay
exports.recordPayment = async (req, res, next) => {
  try {
    const { paidAmount, paymentMethod } = req.body;
    const bill = await Bill.findById(req.params.id);
    if (!bill)
      return res
        .status(404)
        .json({ success: false, message: "Bill not found." });

    bill.paidAmount += paidAmount;
    bill.paymentMethod = paymentMethod;
    bill.dueAmount = bill.totalAmount - bill.paidAmount;

    if (bill.dueAmount <= 0) {
      bill.paymentStatus = "Paid";
      bill.paidAt = new Date();
    } else if (bill.paidAmount > 0) {
      bill.paymentStatus = "Partial";
    }

    await bill.save();
    res.json({ success: true, data: bill });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/billing/:id
exports.deleteBill = async (req, res, next) => {
  try {
    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: "Cancelled" },
      { new: true },
    );
    if (!bill)
      return res
        .status(404)
        .json({ success: false, message: "Bill not found." });
    res.json({ success: true, message: "Bill cancelled." });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/billing/revenue
exports.getRevenueStats = async (req, res, next) => {
  try {
    const totalRevenue = await Bill.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$paidAmount" } } },
    ]);

    const pendingRevenue = await Bill.aggregate([
      { $match: { paymentStatus: { $in: ["Pending", "Partial"] } } },
      { $group: { _id: null, total: { $sum: "$dueAmount" } } },
    ]);

    const monthlyRevenue = await Bill.aggregate([
      { $match: { paymentStatus: "Paid" } },
      {
        $group: {
          _id: { month: { $month: "$paidAt" }, year: { $year: "$paidAt" } },
          revenue: { $sum: "$paidAmount" },
        },
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } },
      { $limit: 12 },
    ]);

    res.json({
      success: true,
      data: {
        totalRevenue: totalRevenue[0]?.total || 0,
        pendingRevenue: pendingRevenue[0]?.total || 0,
        monthlyRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};
