import Redis from 'ioredis';
import { createHash } from 'node:crypto';
import { timingSafeEqual } from 'node:crypto';
// src/modules/mail/mail.routes.js
import { Router } from "express";
import { mailController } from "../modules/mail/mail.controller.js";

const router = Router();
export const redis = new Redis({ host: process.env.REDIS_HOST || '127.0.0.1', port: Number(process.env.REDIS_PORT || 6379), password: process.env.REDIS_PASSWORD || undefined, enableOfflineQueue: false, maxRetriesPerRequest: 1 });
redis.on('error', () => {});


router.use((req, res, next) => {
  const expected = process.env.MAIL_SERVICE_KEY;
  const supplied = req.headers['x-service-key'];
  if (!expected) return res.status(503).json({ success: false });
  if (typeof supplied !== 'string' || Buffer.byteLength(supplied) !== Buffer.byteLength(expected) || !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) return res.status(401).json({ success: false });
  next();
});
// Arbitrary email/HTML relay intentionally removed.
router.post('/send', (_req,res) => res.sendStatus(404));
router.use(async (req,res,next) => {
  const email = String(req.body?.userEmail || req.body?.email || '').trim().toLowerCase();
  const code = String(req.body?.otpCode || req.body?.otp || '');
  const ttl = Number(req.body?.ttlMinutes || req.body?.ttl);
  if (!/^[^<>\s@]+@[^<>\s@]+\.[^<>\s@]+$/.test(email) || !/^\d{6}$/.test(code) || !Number.isInteger(ttl) || ttl<1 || ttl>15) return res.status(400).json({success:false});
  try {
    for (const [scope,limit] of [['recipient:'+email,5],['service',200]]) {
      const key='otp-sender:security:'+createHash('sha256').update(scope).digest('hex');
      const n=await redis.eval("local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],3600) end; return n",1,key);
      if(n>limit) return res.status(429).set('Retry-After','3600').json({success:false});
    }
    next();
  } catch { res.status(503).json({success:false}); }
});
router.post("/otp", mailController.otp);
router.post("/send-otp", mailController.sendOtp);

export default router;
