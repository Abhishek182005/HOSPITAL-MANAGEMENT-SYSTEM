const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getWards,
  getWard,
  createWard,
  updateWard,
  allocateBed,
  releaseBed,
  getBedAvailability,
} = require("../controllers/wardController");

router.use(protect);
router.get("/availability", getBedAvailability);
router.route("/").get(getWards).post(authorize("admin"), createWard);
router.route("/:id").get(getWard).put(authorize("admin"), updateWard);
router.put(
  "/:wardId/beds/:bedId/allocate",
  authorize("admin", "staff"),
  allocateBed,
);
router.put(
  "/:wardId/beds/:bedId/release",
  authorize("admin", "staff"),
  releaseBed,
);

module.exports = router;
