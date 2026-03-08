const mongoose = require("mongoose");

const PatientSchema = new mongoose.Schema(
  {
    patientId: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: {
      type: String,
      required: [true, "Patient name is required"],
      trim: true,
    },
    dateOfBirth: { type: Date, required: true },
    gender: { type: String, enum: ["Male", "Female", "Other"], required: true },
    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"],
      default: "Unknown",
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: { type: String, default: "India" },
    },
    contact: {
      phone: { type: String, required: true },
      email: String,
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
    },
    allergies: [{ type: String }],
    medicalHistory: [
      {
        condition: String,
        diagnosedDate: Date,
        notes: String,
      },
    ],
    insuranceInfo: {
      provider: String,
      policyNumber: String,
      expiryDate: Date,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Admitted", "Discharged"],
      default: "Active",
    },
    admittedAt: { type: Date },
    dischargedAt: { type: Date },
    assignedDoctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    assignedWard: { type: mongoose.Schema.Types.ObjectId, ref: "Ward" },
    assignedBed: String,
    registeredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

// Auto-generate patientId
PatientSchema.pre("save", async function (next) {
  if (!this.patientId) {
    const count = await mongoose.model("Patient").countDocuments();
    this.patientId = `P${String(count + 1).padStart(5, "0")}`;
  }
  next();
});

// Virtual: age
PatientSchema.virtual("age").get(function () {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const dob = new Date(this.dateOfBirth);
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
});

PatientSchema.set("toJSON", { virtuals: true });
PatientSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Patient", PatientSchema);
