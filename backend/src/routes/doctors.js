const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorSchedule,
  updateAvailability,
  getDepartments,
} = require("../controllers/doctorController");

router.use(protect);
router.get("/departments", getDepartments);
router.route("/").get(getDoctors).post(authorize("admin"), createDoctor);
router
  .route("/:id")
  .get(getDoctor)
  .put(authorize("admin", "doctor"), updateDoctor)
  .delete(authorize("admin"), deleteDoctor);
router.get("/:id/schedule", getDoctorSchedule);
router.put(
  "/:id/availability",
  authorize("admin", "doctor"),
  updateAvailability,
);

module.exports = router;
