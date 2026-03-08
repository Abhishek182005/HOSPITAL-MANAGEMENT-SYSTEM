const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getBills,
  getBill,
  createBill,
  updateBill,
  recordPayment,
  deleteBill,
  getRevenueStats,
} = require("../controllers/billingController");

router.use(protect);
router.get("/revenue", authorize("admin"), getRevenueStats);
router.route("/").get(getBills).post(authorize("admin", "staff"), createBill);
router
  .route("/:id")
  .get(getBill)
  .put(authorize("admin", "staff"), updateBill)
  .delete(authorize("admin"), deleteBill);
router.put("/:id/pay", authorize("admin", "staff"), recordPayment);

module.exports = router;
