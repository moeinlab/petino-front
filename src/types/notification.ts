export type NotificationType = "reminder" | "reservation_update" | "system";

export interface Notification {
  id: number;
  type: NotificationType;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}
