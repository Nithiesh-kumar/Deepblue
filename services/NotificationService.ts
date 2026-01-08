import { Alert, SettingsConfig, IntegrationHealth } from '../types';

class NotificationService {
  private queue: Alert[] = [];
  private isProcessing = false;

  // Mock status of external APIs
  private services: IntegrationHealth[] = [
    {
      id: 'int_twilio',
      name: 'Twilio SMS Gateway',
      provider: 'twilio',
      status: 'operational',
      latency: 124,
      uptime: 99.98,
      lastCheck: new Date()
    },
    {
      id: 'int_sendgrid',
      name: 'SendGrid Email API',
      provider: 'sendgrid',
      status: 'operational',
      latency: 86,
      uptime: 99.95,
      lastCheck: new Date()
    },
    {
      id: 'int_fcm',
      name: 'Firebase Cloud Messaging',
      provider: 'firebase',
      status: 'operational',
      latency: 45,
      uptime: 99.99,
      lastCheck: new Date()
    }
  ];

  public async getHealthStatus(): Promise<IntegrationHealth[]> {
    // Simulate a health check call
    return new Promise((resolve) => {
      setTimeout(() => {
        // Randomly fluctuate latency to look alive
        this.services = this.services.map(s => ({
          ...s,
          latency: Math.floor(s.latency * (0.9 + Math.random() * 0.2)),
          lastCheck: new Date()
        }));
        resolve([...this.services]);
      }, 500);
    });
  }

  public async dispatchAlert(alert: Alert, settings: SettingsConfig): Promise<{ sent: boolean; channels: string[] }> {
    this.queue.push(alert);
    // Sort queue by severity (Critical first)
    this.queue.sort((a, b) => {
      const severityScore = (s: string) => s === 'critical' ? 3 : s === 'high' ? 2 : 1;
      return severityScore(b.severity) - severityScore(a.severity);
    });

    return this.processQueue(settings);
  }

  private async processQueue(settings: SettingsConfig): Promise<{ sent: boolean; channels: string[] }> {
    if (this.isProcessing || this.queue.length === 0) return { sent: false, channels: [] };
    
    this.isProcessing = true;
    const alert = this.queue.shift();
    const channelsSent: string[] = [];

    if (alert) {
      try {
        // SMS Logic (High/Critical only)
        if (settings.notifications.smsEnabled && (alert.severity === 'critical' || alert.severity === 'high')) {
          await this.sendTwilioSMS(settings.notifications.contactPhone, alert.message);
          channelsSent.push('SMS');
        }

        // Email Logic (Medium+)
        if (settings.notifications.emailEnabled && alert.severity !== 'low') {
          await this.sendEmail(settings.notifications.contactEmail, `Reef-Watch Alert: ${alert.severity.toUpperCase()}`, alert.message);
          channelsSent.push('Email');
        }

        // Push Logic (All)
        if (settings.notifications.pushEnabled) {
             channelsSent.push('Push');
        }

        console.info(`[NotificationService] Processed alert ${alert.id} via [${channelsSent.join(', ')}]`);

      } catch (error) {
        console.error('[NotificationService] Failed to dispatch alert', error);
      }
    }

    this.isProcessing = false;
    
    // Process next if any
    if(this.queue.length > 0) {
        this.processQueue(settings);
    }

    return { sent: channelsSent.length > 0, channels: channelsSent };
  }

  // --- External API Simulators ---

  public async sendTwilioSMS(to: string, body: string): Promise<boolean> {
    return new Promise((resolve) => {
      console.log(`[Twilio Mock] Sending SMS to ${to}: "${body}"`);
      setTimeout(() => resolve(true), 800); // Simulate network delay
    });
  }

  public async sendEmail(to: string, subject: string, body: string): Promise<boolean> {
     return new Promise((resolve) => {
      console.log(`[SendGrid Mock] Sending Email to ${to} | Subject: ${subject}`);
      setTimeout(() => resolve(true), 600);
    });
  }
}

export const notificationService = new NotificationService();
