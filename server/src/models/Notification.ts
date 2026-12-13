import mongoose, { Document, Schema } from "mongoose";

export type NotificationRecipientRole = "student" | "recruiter";

export type NotificationType =
  | "APPLICATION_RECEIVED"
  | "APPLICATION_STATUS_UPDATED"
  | "APPLICATION_SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "APPLICATION_SELECTED"
  | "APPLICATION_REJECTED";

export interface INotification extends Document {
  recipientId: mongoose.Types.ObjectId;
  recipientRole: NotificationRecipientRole;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  relatedApplicationId?: mongoose.Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipientId: {
      type: Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    recipientRole: {
      type: String,
      enum: ["student", "recruiter"],
      required: true,
    },
    type: {
      type: String,
      enum: [
        "APPLICATION_RECEIVED",
        "APPLICATION_STATUS_UPDATED",
        "APPLICATION_SHORTLISTED",
        "INTERVIEW_SCHEDULED",
        "APPLICATION_SELECTED",
        "APPLICATION_REJECTED",
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    link: {
      type: String,
    },
    relatedApplicationId: {
      type: Schema.Types.ObjectId,
      ref: "Application",
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

notificationSchema.index({
  recipientId: 1,
  recipientRole: 1,
  isRead: 1,
  createdAt: -1,
});

const Notification =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", notificationSchema);

export default Notification;
