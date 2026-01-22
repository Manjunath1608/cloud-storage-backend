import dotenv from "dotenv";
import storageRoutes from "./routes/storage.routes.js";
import cron from "node-cron";
import { cleanupTrash } from "./jobs/cleanupTrash.js";
dotenv.config({ path: "./.env" }); 

import app from "./app.js";

const PORT = process.env.PORT || 5000;

cron.schedule("0 0 * * *", cleanupTrash);

app.use("/api/storage", storageRoutes);
// Only listen locally — NOT on Vercel
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log("FRONTEND_URL =", process.env.FRONTEND_URL);
  });
}

export default app;
