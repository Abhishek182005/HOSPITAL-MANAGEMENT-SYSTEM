const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  createNotification,
} = require("../controllers/notificationController");

router.use(protect);
router
  .route("/")
  .get(getNotifications)
  .post(authorize("admin"), createNotification);
router.put("/read-all", markAllAsRead);
router.route("/:id/read").put(markAsRead);
router.route("/:id").delete(deleteNotification);

module.exports = router;
