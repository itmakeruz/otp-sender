import express from "express";
import cors from "cors";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import mailRoutes from "./routes/mail.router.js";

export const app = express();

app.use(helmet());

app.use(express.json({ limit: "32kb" }));


app.use("/mail", mailRoutes);

app.use((error, _req, res, _next) => {
  const requestId = randomUUID();
  const status = error?.type === 'entity.too.large' ? 413 : error instanceof SyntaxError ? 400 : 500;
  res.set('X-Request-Id', requestId).status(status).json({success:false, message:status===500?'Mail temporarily unavailable':'Invalid request',request_id:requestId});
});
