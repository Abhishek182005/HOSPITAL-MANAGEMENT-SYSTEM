const Notification = require("../models/Notification");

// @route   GET /api/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const { isRead, page = 1, limit = 20 } = req.query;
    const query = { recipient: req.user.id };
    if (isRead !== undefined) query.isRead = isRead === "true";

    const total = await Notification.countDocuments(query);
    const notifications = await Notification.find(query)
      .sort("-createdAt")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const unreadCount = await Notification.countDocuments({
      recipient: req.user.id,
      isRead: false,
    });

    res.json({
      success: true,
      count: notifications.length,
      total,
      unreadCount,
      data: notifications,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/notifications/:id/read
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.user.id },
      { isRead: true, readAt: new Date() },
      { new: true },
    );
    if (!notification)
      return res
        .status(404)
        .json({ success: false, message: "Notification not found." });
    res.json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/notifications/read-all
exports.markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user.id, isRead: false },
      { isRead: true, readAt: new Date() },
    );
    res.json({ success: true, message: "All notifications marked as read." });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/notifications/:id
exports.deleteNotification = async (req, res, next) => {
  try {
    await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user.id,
    });
    res.json({ success: true, message: "Notification deleted." });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/notifications  (admin only — send system notification)
exports.createNotification = async (req, res, next) => {
  try {
    const notification = await Notification.create(req.body);
    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
};
