import nodemailer from 'nodemailer';

export class NotificationService {
  private emailTransporter: nodemailer.Transporter;
  
  constructor() {
    this.emailTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(userId: string, subject: string, message: string): Promise<boolean> {
    try {
      // In production, get user email from database
      const userEmail = process.env.DEFAULT_EMAIL || 'user@example.com';
      
      await this.emailTransporter.sendMail({
        from: process.env.SMTP_USER,
        to: userEmail,
        subject,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #0EA5E9;">Advocate AI Pro</h2>
            <h3>${subject}</h3>
            <p>${message}</p>
            <hr>
            <p style="color: #666; font-size: 12px;">
              This is an automated message from Advocate AI Pro legal platform.
            </p>
          </div>
        `,
      });
      
      return true;
    } catch (error) {
      console.error('Email sending error:', error);
      return false;
    }
  }

  async sendSMS(userId: string, message: string): Promise<boolean> {
    try {
      // Integration with Twilio or other SMS service
      // For production, use actual SMS service:
      /*
      const twilio = require('twilio');
      const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
      
      await client.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE,
        to: userPhoneNumber
      });
      */
      
      console.log(`SMS sent to user ${userId}: ${message}`);
      return true;
    } catch (error) {
      console.error('SMS sending error:', error);
      return false;
    }
  }

  async sendWhatsApp(userId: string, message: string): Promise<boolean> {
    try {
      // Integration with WhatsApp Business API
      // For production, use WhatsApp Business API:
      /*
      const response = await fetch('https://graph.facebook.com/v17.0/PHONE_NUMBER_ID/messages', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: userPhoneNumber,
          type: 'text',
          text: { body: message }
        })
      });
      */
      
      console.log(`WhatsApp sent to user ${userId}: ${message}`);
      return true;
    } catch (error) {
      console.error('WhatsApp sending error:', error);
      return false;
    }
  }

  async scheduleNotification(userId: string, type: string, message: string, scheduledTime: Date): Promise<boolean> {
    try {
      // In production, use a job queue like Bull or Agenda
      const delay = scheduledTime.getTime() - Date.now();
      
      if (delay > 0) {
        setTimeout(async () => {
          switch (type) {
            case 'email':
              await this.sendEmail(userId, 'Scheduled Reminder', message);
              break;
            case 'sms':
              await this.sendSMS(userId, message);
              break;
            case 'whatsapp':
              await this.sendWhatsApp(userId, message);
              break;
          }
        }, delay);
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Schedule notification error:', error);
      return false;
    }
  }

  async sendBulkNotifications(userIds: string[], type: string, subject: string, message: string): Promise<number> {
    let successCount = 0;
    
    for (const userId of userIds) {
      try {
        let success = false;
        
        switch (type) {
          case 'email':
            success = await this.sendEmail(userId, subject, message);
            break;
          case 'sms':
            success = await this.sendSMS(userId, message);
            break;
          case 'whatsapp':
            success = await this.sendWhatsApp(userId, message);
            break;
        }
        
        if (success) successCount++;
      } catch (error) {
        console.error(`Failed to send ${type} to user ${userId}:`, error);
      }
    }
    
    return successCount;
  }
}

export const notificationService = new NotificationService();
