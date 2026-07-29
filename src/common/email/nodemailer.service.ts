import nodemailer from "nodemailer";
import { EmailProvider } from "./email.interface";
import { SEND_MAIL_PASS, SEND_MAIL_USER } from "../../config/dev.config";

export interface NodemailerConfig {
  service: string;
  host: string;
  port: number;
  auth: {
    user: string;
    pass: string;
  };
  fromAddress: string;
}

export class NodeMailerProvider implements EmailProvider {
  private transporter: nodemailer.Transporter;
  private fromAddress: string;

  constructor(config: NodemailerConfig) {
    this.transporter = nodemailer.createTransport({
      service: config.service,
      host: config.host,
      port: config.port,
      auth: config.auth,
    });
    this.fromAddress = config.fromAddress;
  }

  async send(to: string, subject: string, html: string): Promise<void> {
    await this.transporter.sendMail({
      from: this.fromAddress,
      to,
      subject,
      html,
    });
  }
}

// Instance initialization
export const nodeMailerProvider = new NodeMailerProvider({
  service: "gmail",
  host: "smtp.gmail.com",
  port: 587,
  auth: {
    user: SEND_MAIL_USER as string,
    pass: SEND_MAIL_PASS as string,
  },
  fromAddress: 'JESSY"<yasmen2262005@gmail.com>"',
});
