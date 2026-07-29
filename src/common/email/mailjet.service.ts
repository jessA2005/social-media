import { EmailProvider } from "./email.interface";

export interface MailjetConfig {
  apiKeyPublic: string;
  apiKeyPrivate: string;
}

export class MailjetProvider implements EmailProvider {
  private config: MailjetConfig;

  constructor(config: MailjetConfig) {
    this.config = config;
    // Initialization for mailjet client would happen here
  }

  async send(to: string, subject: string, html: string): Promise<void> {
    console.log(`[Mailjet] Sending email to ${to} with subject: ${subject}`);
    // A real implementation would call the mailjet SDK here:
    // await mailjetClient.post("send", { version: "v3.1" }).request({ Messages: [...] })
  }
}

// Instance initialization (using dummy keys since this is just an example of swapping providers)
export const mailjetProvider = new MailjetProvider({
  apiKeyPublic: "dummy_public_key",
  apiKeyPrivate: "dummy_private_key",
});
