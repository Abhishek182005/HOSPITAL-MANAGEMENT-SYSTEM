const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getLabTests,
  getLabTest,
  createLabTest,
  updateLabTest,
  uploadResult,
  assignTechnician,
  deleteLabTest,
} = require("../controllers/labController");

router.use(protect);
router
  .route("/")
  .get(getLabTests)
  .post(authorize("admin", "doctor", "staff"), createLabTest);
router
  .route("/:id")
  .get(getLabTest)
  .put(authorize("admin", "staff"), updateLabTest)
  .delete(authorize("admin"), deleteLabTest);
router.put("/:id/result", authorize("admin", "staff"), uploadResult);
router.put("/:id/assign", authorize("admin", "staff"), assignTechnician);

module.exports = router;
