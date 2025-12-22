// src/modules/mail/mail.service.js
import nodemailer from "nodemailer";
import { mailConfig } from "../../config/mail.config.js";

class MailService {
  constructor() {
    this.transporter = nodemailer.createTransport(mailConfig);
  }

  async send({ to, subject, text, html, attachments }) {
    const info = await this.transporter.sendMail({
      from: `"Jetsim" <${process.env.MAIL_USER}>`,
      to,
      subject,
      text,
      html,
      attachments,
    });

    return info;
  }
}

export const mailService = new MailService();
