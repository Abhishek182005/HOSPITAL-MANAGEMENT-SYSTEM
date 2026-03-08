const mongoose = require("mongoose");

const StaffSchema = new mongoose.Schema(
  {
    staffId: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: [
        "Nurse",
        "Lab Technician",
        "Receptionist",
        "Pharmacist",
        "Admin",
        "Security",
        "Housekeeping",
        "Other",
      ],
      required: true,
    },
    department: { type: String, required: true },
    qualification: [String],
    experience: { type: Number, default: 0 },
    contact: {
      phone: { type: String, required: true },
      email: String,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
    },
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
    },
    dateOfJoining: { type: Date, default: Date.now },
    salary: {
      basic: { type: Number, default: 0 },
      allowances: { type: Number, default: 0 },
      deductions: { type: Number, default: 0 },
    },
    attendance: [
      {
        date: Date,
        checkIn: String,
        checkOut: String,
        status: {
          type: String,
          enum: ["Present", "Absent", "Half Day", "Leave"],
          default: "Present",
        },
      },
    ],
    leaveBalance: { type: Number, default: 12 },
    isActive: { type: Boolean, default: true },
    shift: {
      type: String,
      enum: ["Morning", "Evening", "Night", "Rotating"],
      default: "Morning",
    },
  },
  { timestamps: true },
);

StaffSchema.pre("save", async function (next) {
  if (!this.staffId) {
    const count = await mongoose.model("Staff").countDocuments();
    this.staffId = `STF${String(count + 1).padStart(5, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Staff", StaffSchema);
