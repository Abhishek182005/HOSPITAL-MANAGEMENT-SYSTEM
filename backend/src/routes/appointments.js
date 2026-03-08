const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  updateStatus,
  getTodayAppointments,
  getAppointmentStats,
} = require("../controllers/appointmentController");

router.use(protect);
router.get("/today", getTodayAppointments);
router.get("/stats", getAppointmentStats);
router.route("/").get(getAppointments).post(createAppointment);
router.route("/:id").get(getAppointment).put(updateAppointment);
router.put("/:id/cancel", cancelAppointment);
router.put("/:id/status", authorize("admin", "doctor", "staff"), updateStatus);

module.exports = router;
