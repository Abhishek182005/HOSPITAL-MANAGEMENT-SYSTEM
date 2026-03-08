const mongoose = require("mongoose");

const DoctorSchema = new mongoose.Schema(
  {
    doctorId: { type: String, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true },
    specialization: { type: String, required: true },
    qualification: [{ type: String }],
    experience: { type: Number, default: 0 }, // years
    licenseNumber: { type: String },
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
    schedule: [
      {
        day: {
          type: String,
          enum: [
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
            "Sunday",
          ],
        },
        startTime: String, // "09:00"
        endTime: String, // "17:00"
        isAvailable: { type: Boolean, default: true },
      },
    ],
    consultationFee: { type: Number, default: 0 },
    availabilityStatus: {
      type: String,
      enum: ["Available", "Busy", "On Leave", "Off Duty"],
      default: "Available",
    },
    assignedPatients: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
    ],
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalReviews: { type: Number, default: 0 },
    bio: { type: String },
    avatar: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

DoctorSchema.pre("save", async function (next) {
  if (!this.doctorId) {
    const count = await mongoose.model("Doctor").countDocuments();
    this.doctorId = `D${String(count + 1).padStart(4, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Doctor", DoctorSchema);
