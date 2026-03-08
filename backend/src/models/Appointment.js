const mongoose = require("mongoose");

const AppointmentSchema = new mongoose.Schema(
  {
    appointmentId: { type: String, unique: true },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    appointmentDate: { type: Date, required: true },
    appointmentTime: { type: String, required: true }, // "10:30"
    type: {
      type: String,
      enum: ["Consultation", "Follow-up", "Emergency", "Check-up", "Procedure"],
      default: "Consultation",
    },
    status: {
      type: String,
      enum: [
        "Scheduled",
        "Confirmed",
        "In Progress",
        "Completed",
        "Cancelled",
        "No Show",
      ],
      default: "Scheduled",
    },
    reason: { type: String },
    notes: { type: String },
    diagnosis: { type: String },
    prescription: { type: String },
    followUpDate: { type: Date },
    duration: { type: Number, default: 30 }, // minutes
    fee: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid", "Waived"],
      default: "Pending",
    },
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    cancellationReason: { type: String },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true },
);

AppointmentSchema.pre("save", async function (next) {
  if (!this.appointmentId) {
    const count = await mongoose.model("Appointment").countDocuments();
    this.appointmentId = `APT${String(count + 1).padStart(6, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Appointment", AppointmentSchema);
