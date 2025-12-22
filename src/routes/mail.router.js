// src/modules/mail/mail.routes.js
import { Router } from "express";
import { mailController } from "../modules/mail/mail.controller.js";

const router = Router();

router.post("/send", mailController.send);
router.post("/otp", mailController.otp);
router.post("/send-otp", mailController.sendOtp);

export default router;
