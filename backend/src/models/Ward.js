const mongoose = require("mongoose");

const BedSchema = new mongoose.Schema({
  bedNumber: { type: String, required: true },
  type: {
    type: String,
    enum: ["General", "Semi-Private", "Private", "ICU", "HDU", "NICU"],
    default: "General",
  },
  status: {
    type: String,
    enum: ["Available", "Occupied", "Under Maintenance", "Reserved"],
    default: "Available",
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    default: null,
  },
  admittedAt: Date,
  features: [String],
});

const WardSchema = new mongoose.Schema(
  {
    wardId: { type: String, unique: true },
    name: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "General",
        "ICU",
        "Pediatric",
        "Maternity",
        "Surgical",
        "Orthopedic",
        "Cardiac",
        "Oncology",
        "Emergency",
        "Other",
      ],
      required: true,
    },
    floor: { type: Number, required: true },
    totalBeds: { type: Number, required: true },
    beds: [BedSchema],
    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    headNurse: { type: mongoose.Schema.Types.ObjectId, ref: "Staff" },
    description: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

// Virtual: available beds count
WardSchema.virtual("availableBeds").get(function () {
  return this.beds.filter((b) => b.status === "Available").length;
});

WardSchema.virtual("occupiedBeds").get(function () {
  return this.beds.filter((b) => b.status === "Occupied").length;
});

WardSchema.set("toJSON", { virtuals: true });

WardSchema.pre("save", async function (next) {
  if (!this.wardId) {
    const count = await mongoose.model("Ward").countDocuments();
    this.wardId = `WRD${String(count + 1).padStart(3, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Ward", WardSchema);
