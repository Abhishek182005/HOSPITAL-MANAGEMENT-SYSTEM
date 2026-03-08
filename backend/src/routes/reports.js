const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getDashboardStats,
  getAppointmentReport,
  getRevenueReport,
  getPatientReport,
} = require("../controllers/reportController");

router.use(protect, authorize("admin", "doctor"));
router.get("/dashboard", getDashboardStats);
router.get("/appointments", getAppointmentReport);
router.get("/revenue", authorize("admin"), getRevenueReport);
router.get("/patients", getPatientReport);

module.exports = router;
