import { Request, Response } from "express";
import mongoose from "mongoose";
import Notification from "../models/Notification";

interface NotificationRequest extends Request {
  studentId?: string;
  recruiterId?: string;
}

const getRecipient = (req: NotificationRequest) => {
  if (req.studentId) {
    return {
      recipientId: req.studentId,
      recipientRole: "student" as const,
    };
  }

  if (req.recruiterId) {
    return {
      recipientId: req.recruiterId,
      recipientRole: "recruiter" as const,
    };
  }

  return null;
};

// GET /api/notifications
export const getNotifications = async (
  req: NotificationRequest,
  res: Response,
) => {
  try {
    const recipient = getRecipient(req);

    if (!recipient) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(recipient).sort({ createdAt: -1 }).limit(50),

      Notification.countDocuments({
        ...recipient,
        isRead: false,
      }),
    ]);

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
};

// GET /api/notifications/unread-count
export const getUnreadNotificationCount = async (
  req: NotificationRequest,
  res: Response,
) => {
  try {
    const recipient = getRecipient(req);

    if (!recipient) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const unreadCount = await Notification.countDocuments({
      ...recipient,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    console.error("Unread notification count error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch unread notification count",
    });
  }
};

// PATCH /api/notifications/:id/read
export const markNotificationAsRead = async (
  req: NotificationRequest,
  res: Response,
) => {
  try {
    const recipient = getRecipient(req);
    const id = String(req.params.id);

    if (!recipient) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: id,
        ...recipient,
      },
      {
        $set: { isRead: true },
      },
      { new: true },
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
};

// PATCH /api/notifications/read-all
export const markAllNotificationsAsRead = async (
  req: NotificationRequest,
  res: Response,
) => {
  try {
    const recipient = getRecipient(req);

    if (!recipient) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const result = await Notification.updateMany(
      {
        ...recipient,
        isRead: false,
      },
      {
        $set: { isRead: true },
      },
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Mark all notifications as read error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update notifications",
    });
  }
};
