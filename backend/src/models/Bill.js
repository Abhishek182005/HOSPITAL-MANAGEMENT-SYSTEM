const mongoose = require("mongoose");

const BillItemSchema = new mongoose.Schema({
  description: { type: String, required: true },
  category: {
    type: String,
    enum: [
      "Consultation",
      "Treatment",
      "Medicine",
      "Lab Test",
      "Room Charge",
      "Surgery",
      "Other",
    ],
    required: true,
  },
  quantity: { type: Number, default: 1 },
  unitPrice: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
});

const BillSchema = new mongoose.Schema(
  {
    billId: { type: String, unique: true },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    items: [BillItemSchema],
    subtotal: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 }, // percentage
    taxAmount: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    paidAmount: { type: Number, default: 0 },
    dueAmount: { type: Number, default: 0 },
    paymentMethod: {
      type: String,
      enum: ["Cash", "Card", "Online", "Insurance", "UPI", "Cheque"],
    },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Partial", "Paid", "Overdue", "Cancelled"],
      default: "Pending",
    },
    insuranceClaim: {
      provider: String,
      policyNumber: String,
      claimAmount: Number,
      claimStatus: {
        type: String,
        enum: ["Not Claimed", "Pending", "Approved", "Rejected"],
        default: "Not Claimed",
      },
    },
    notes: String,
    dueDate: Date,
    paidAt: Date,
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

BillSchema.pre("save", async function (next) {
  if (!this.billId) {
    const count = await mongoose.model("Bill").countDocuments();
    this.billId = `BILL${String(count + 1).padStart(6, "0")}`;
  }
  this.dueAmount = this.totalAmount - this.paidAmount;
  next();
});

module.exports = mongoose.model("Bill", BillSchema);
