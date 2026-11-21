export interface NotificationMessage { recipientId: string; title: string; body: string; channel: "in-app" | "email" | "push" }
export interface NotificationSender { send(message: NotificationMessage): Promise<{ id: string }> }
