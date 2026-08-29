export type NotificationChannel = 'EMAIL' | 'SMS' | 'WEBSOCKET' | 'PUSH';

export interface NotificationRecord {
  id: string;
  recipientId: string;
  channel: NotificationChannel;
  templateId: string;
  subject: string;
  body: string;
  status: 'QUEUED' | 'SENT' | 'FAILED';
  sentAt?: number;
  createdAt: number;
}
