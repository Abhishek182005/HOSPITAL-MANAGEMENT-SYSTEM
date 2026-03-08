const mongoose = require("mongoose");

const MedicineSchema = new mongoose.Schema(
  {
    medicineId: { type: String, unique: true },
    name: { type: String, required: true, trim: true },
    genericName: { type: String },
    manufacturer: { type: String, required: true },
    category: {
      type: String,
      enum: [
        "Tablet",
        "Capsule",
        "Syrup",
        "Injection",
        "Cream",
        "Ointment",
        "Drops",
        "Inhaler",
        "Other",
      ],
      required: true,
    },
    description: String,
    quantity: { type: Number, required: true, default: 0 },
    unit: {
      type: String,
      enum: ["Tablets", "Capsules", "ml", "mg", "Units", "Strips"],
      default: "Tablets",
    },
    price: { type: Number, required: true },
    mrp: { type: Number },
    expiryDate: { type: Date, required: true },
    batchNumber: { type: String },
    reorderLevel: { type: Number, default: 10 },
    location: String, // shelf/rack location
    requiresPrescription: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    supplier: {
      name: String,
      contact: String,
      email: String,
    },
  },
  { timestamps: true },
);

// Virtual for stock status
MedicineSchema.virtual("stockStatus").get(function () {
  if (this.quantity === 0) return "Out of Stock";
  if (this.quantity <= this.reorderLevel) return "Low Stock";
  return "In Stock";
});

// Virtual for expiry status
MedicineSchema.virtual("expiryStatus").get(function () {
  const today = new Date();
  const expiryDate = new Date(this.expiryDate);
  const daysUntilExpiry = Math.ceil(
    (expiryDate - today) / (1000 * 60 * 60 * 24),
  );
  if (daysUntilExpiry < 0) return "Expired";
  if (daysUntilExpiry <= 30) return "Expiring Soon";
  return "Valid";
});

MedicineSchema.set("toJSON", { virtuals: true });

MedicineSchema.pre("save", async function (next) {
  if (!this.medicineId) {
    const count = await mongoose.model("Medicine").countDocuments();
    this.medicineId = `MED${String(count + 1).padStart(5, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Medicine", MedicineSchema);
