const mongoose = require("mongoose");

const NotificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "Appointment",
        "Prescription",
        "Lab Result",
        "Payment",
        "Admission",
        "Discharge",
        "System",
        "Reminder",
        "Alert",
      ],
      default: "System",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },
    isRead: { type: Boolean, default: false },
    readAt: Date,
    reference: {
      model: String,
      id: mongoose.Schema.Types.ObjectId,
    },
    channel: {
      inApp: { type: Boolean, default: true },
      email: { type: Boolean, default: false },
      sms: { type: Boolean, default: false },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Notification", NotificationSchema);
