import "dotenv/config";
import { app } from "./app.js";

const PORT = process.env.PORT || 4000;

app.listen(PORT, process.env.BIND_HOST || '127.0.0.1', () => {
  console.log(`🚀 Mail Service running on port ${PORT}`);
});
