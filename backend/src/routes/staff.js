const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getAllStaff,
  getStaffMember,
  createStaff,
  updateStaff,
  deleteStaff,
  markAttendance,
} = require("../controllers/staffController");

router.use(protect);
router.route("/").get(getAllStaff).post(authorize("admin"), createStaff);
router
  .route("/:id")
  .get(getStaffMember)
  .put(authorize("admin"), updateStaff)
  .delete(authorize("admin"), deleteStaff);
router.post("/:id/attendance", authorize("admin", "staff"), markAttendance);

module.exports = router;
