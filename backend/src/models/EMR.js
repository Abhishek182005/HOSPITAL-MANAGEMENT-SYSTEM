const mongoose = require("mongoose");

const EMRSchema = new mongoose.Schema(
  {
    emrId: { type: String, unique: true },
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
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: "Appointment" },
    visitDate: { type: Date, default: Date.now },
    chiefComplaint: { type: String, required: true },
    symptoms: [{ type: String }],
    vitalSigns: {
      temperature: String, // °C / °F
      bloodPressure: String, // e.g., "120/80"
      heartRate: Number, // bpm
      respiratoryRate: Number, // breaths/min
      oxygenSaturation: Number, // %
      weight: Number, // kg
      height: Number, // cm
      bmi: Number,
    },
    diagnosis: [
      {
        condition: String,
        icdCode: String,
        type: {
          type: String,
          enum: ["Primary", "Secondary", "Differential"],
          default: "Primary",
        },
        notes: String,
      },
    ],
    prescriptions: [
      {
        medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine" },
        medicineName: String,
        dosage: String,
        frequency: String,
        duration: String,
        instructions: String,
      },
    ],
    labTests: [{ type: mongoose.Schema.Types.ObjectId, ref: "LabTest" }],
    treatmentPlan: { type: String },
    doctorNotes: { type: String },
    followUpDate: Date,
    attachments: [
      {
        name: String,
        url: String,
        type: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    isConfidential: { type: Boolean, default: false },
  },
  { timestamps: true },
);

EMRSchema.pre("save", async function (next) {
  if (!this.emrId) {
    const count = await mongoose.model("EMR").countDocuments();
    this.emrId = `EMR${String(count + 1).padStart(7, "0")}`;
  }
  next();
});

module.exports = mongoose.model("EMR", EMRSchema);
