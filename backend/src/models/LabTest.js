const mongoose = require("mongoose");

const LabTestSchema = new mongoose.Schema(
  {
    testId: { type: String, unique: true },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
    },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    testType: { type: String, required: true },
    testCategory: {
      type: String,
      enum: [
        "Blood Test",
        "Urine Test",
        "X-Ray",
        "MRI",
        "CT Scan",
        "Ultrasound",
        "ECG",
        "Biopsy",
        "Pathology",
        "Other",
      ],
      required: true,
    },
    description: String,
    urgency: {
      type: String,
      enum: ["Routine", "Urgent", "Emergency"],
      default: "Routine",
    },
    status: {
      type: String,
      enum: [
        "Ordered",
        "Sample Collected",
        "Processing",
        "Completed",
        "Cancelled",
      ],
      default: "Ordered",
    },
    technicianAssigned: { type: mongoose.Schema.Types.ObjectId, ref: "Staff" },
    sampleCollectedAt: Date,
    result: {
      findings: String,
      values: [
        {
          parameter: String,
          value: String,
          unit: String,
          normalRange: String,
          isAbnormal: { type: Boolean, default: false },
        },
      ],
      conclusion: String,
      reportUrl: String,
    },
    completedAt: Date,
    cost: { type: Number, default: 0 },
    notes: String,
    orderedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

LabTestSchema.pre("save", async function (next) {
  if (!this.testId) {
    const count = await mongoose.model("LabTest").countDocuments();
    this.testId = `LAB${String(count + 1).padStart(6, "0")}`;
  }
  next();
});

module.exports = mongoose.model("LabTest", LabTestSchema);
