const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  admitPatient,
  dischargePatient,
  getPatientStats,
} = require("../controllers/patientController");

router.use(protect);
router.get("/stats", getPatientStats);
router
  .route("/")
  .get(getPatients)
  .post(authorize("admin", "doctor", "staff"), createPatient);
router
  .route("/:id")
  .get(getPatient)
  .put(authorize("admin", "doctor", "staff"), updatePatient)
  .delete(authorize("admin"), deletePatient);
router.put("/:id/admit", authorize("admin", "staff"), admitPatient);
router.put("/:id/discharge", authorize("admin", "staff"), dischargePatient);

module.exports = router;
