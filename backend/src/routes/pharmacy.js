const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getMedicines,
  getMedicine,
  createMedicine,
  updateMedicine,
  updateStock,
  deleteMedicine,
  getStockAlerts,
} = require("../controllers/pharmacyController");

router.use(protect);
router.get("/alerts", getStockAlerts);
router
  .route("/")
  .get(getMedicines)
  .post(authorize("admin", "staff"), createMedicine);
router
  .route("/:id")
  .get(getMedicine)
  .put(authorize("admin", "staff"), updateMedicine)
  .delete(authorize("admin"), deleteMedicine);
router.put("/:id/stock", authorize("admin", "staff"), updateStock);

module.exports = router;
