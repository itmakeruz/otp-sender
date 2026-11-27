import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
process.env.MAIL_SERVICE_KEY='isolated-mail-service-test';
if(process.env.SECURITY_REDIS_TEST!=='true'||process.env.REDIS_PORT!=='56389')throw new Error('Use isolated Redis on 56389');
const { app }=await import('./src/app.js');
const { redis }=await import('./src/routes/mail.router.js');
const { mailService }=await import('./src/modules/mail/mail.service.js');
let calls=0;mailService.send=async()=>{calls++;return {messageId:'synthetic'};};
let server,base;
before(async()=>{server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));base='http://127.0.0.1:'+server.address().port;
if(redis.status!=='ready')await new Promise(r=>redis.once('ready',r));});
after(async()=>{redis.disconnect();await new Promise(r=>server.close(r));});
const post=(path,body,key='isolated-mail-service-test')=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json','X-Service-Key':key},body:JSON.stringify(body)});
test('rejects unauthenticated mail and arbitrary HTML without sending',async()=>{
assert.equal((await post('/mail/send-otp',{},'wrong')).status,401);
assert.equal((await post('/mail/send',{to:'test@example.invalid',html:'x'})).status,404);assert.equal(calls,0);
});
test('validates OTP and limits even concurrent service requests',async()=>{
assert.equal((await post('/mail/send-otp',{userEmail:'<script>',otpCode:'x',ttlMinutes:999})).status,400);
const email=randomUUID()+'@example.invalid';
const results=await Promise.all(Array.from({length:8},()=>post('/mail/send-otp',{userEmail:email,otpCode:'123456',ttlMinutes:5})));
assert.equal(results.filter(r=>r.status===200).length,5);assert.equal(results.filter(r=>r.status===429).length,3);assert.equal(calls,5);
});
test('fails closed when Redis is unavailable and returns no internal exception',async()=>{
redis.disconnect();const r=await post('/mail/send-otp',{userEmail:randomUUID()+'@example.invalid',otpCode:'123456',ttlMinutes:5});assert.equal(r.status,503);assert.equal(calls,5);
});
