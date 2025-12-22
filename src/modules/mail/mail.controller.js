// src/modules/mail/mail.controller.js
import Joi from "joi";
import { mailService } from "./mail.service.js";
import { otpEmailTemplate } from "./otp-template.js";
import { NotFoundException } from "../../common/errors/NotFoundException.js";

export const mailController = {
  async send(req, res) {
    const schema = Joi.object({
      to: Joi.string().email().required(),
      subject: Joi.string().required(),
      html: Joi.string().optional(),
      text: Joi.string().optional(),
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const info = await mailService.send(value);
    res.json({ success: true, id: info.messageId });
  },

  async otp(req, res) {
    const schema = Joi.object({
      email: Joi.string().email().required(),
      otp: Joi.string().required(),
      ttl: Joi.number().required(),
    });

    const { error, value } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.message });

    const html = otpTemplate(value.email, value.otp, value.ttl);

    const info = await mailService.send({
      to: value.email,
      subject: "Ваш OTP код",
      html,
    });

    res.json({ success: true, id: info.messageId });
  },

  async sendOtp(req, res) {
    console.log("medn keldim");
    const { userEmail, otpCode, ttlMinutes } = req?.body;

    if (!userEmail) {
      throw new NotFoundException("Mail required!");
    }

    if (!otpCode) {
      throw new NotFoundException("otpCode required!");
    }

    if (!ttlMinutes) {
      throw new NotFoundException("ttlMinutes required!");
    }

    const html = otpEmailTemplate(userEmail, otpCode, ttlMinutes);

    const info = await mailService.send({
      to: userEmail,
      subject: "Ваш OTP код",
      html: html,
    });

    return {
      success: true,
      message: "success",
      data: null,
    };
  },
};
