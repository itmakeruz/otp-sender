// src/services/mail.service.js
// const nodemailer = require("nodemailer");
import nodemailer from "nodemailer";

class MailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      secure: process.env.MAIL_SECURE === "true",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
      // tls: {
      //   rejectUnauthorized: false,
      // },
    });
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

module.exports = new MailService();
