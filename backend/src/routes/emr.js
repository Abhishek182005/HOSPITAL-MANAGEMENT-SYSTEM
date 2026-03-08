const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getEMRs,
  getEMR,
  createEMR,
  updateEMR,
  deleteEMR,
  getPatientHistory,
} = require("../controllers/emrController");

router.use(protect);
router.route("/").get(getEMRs).post(authorize("admin", "doctor"), createEMR);
router
  .route("/:id")
  .get(getEMR)
  .put(authorize("admin", "doctor"), updateEMR)
  .delete(authorize("admin"), deleteEMR);
router.get("/patient/:patientId", getPatientHistory);

module.exports = router;
