/**
 * Notification Domain Module Batch 14
 * HTML Email & SMS Template Renderer Engine
 */

export interface EmailTemplatePayload_14 {
  customerName: string;
  orderId: string;
  totalAmount: number;
  trackingUrl: string;
  supportEmail: string;
}

export class EmailTemplateEngine_14 {
  renderOrderConfirmationHtml(payload: EmailTemplatePayload_14): string {
    return `
      <!DOCTYPE html>
      <html>
        <head><title>Order Confirmation - OmniFlex</title></head>
        <body style="font-family: Arial, sans-serif; background-color: #f4f4f5; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; padding: 32px;">
            <h2 style="color: #0284c7;">Thank you for your order, ${payload.customerName}!</h2>
            <p>Your order <strong>#${payload.orderId}</strong> has been successfully processed.</p>
            <p style="font-size: 18px; font-weight: bold;">Total Paid: $${payload.totalAmount.toFixed(2)}</p>
            <a href="${payload.trackingUrl}" style="background: #16a34a; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Track Your Order</a>
            <hr style="margin-top: 32px; border: none; border-top: 1px solid #e4e4e7;" />
            <p style="font-size: 12px; color: #71717a;">If you have questions, contact us at ${payload.supportEmail}</p>
          </div>
        </body>
      </html>
    `;
  }
}
