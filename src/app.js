import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { protect } from "./middleware/auth.middleware.js";
import passport from "passport";
import "./config/passport.js";

import authRoutes from "./routes/auth.routes.js";
import oauthRoutes from "./routes/oauth.routes.js";
import fileRoutes from "./routes/file.routes.js";
import userRoutes from "./routes/user.routes.js";
import folderRoutes from "./routes/folder.routes.js";
import trashRoutes from "./routes/trash.routes.js";
import shareRoutes from "./routes/share.routes.js";
import linkShareRoutes from "./routes/linkShare.routes.js";
import searchRoutes from "./routes/search.routes.js";
import starRoutes from "./routes/star.routes.js";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "https://cloud-storage-frontend-4fs0ka3vz-manjunath-d-ss-projects.vercel.app" // 👈 ADD THIS
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("Cloud Storage API Running");
});

app.use(passport.initialize());
app.use("/api/auth", oauthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/folders", folderRoutes);
app.use("/api/trash", trashRoutes);
app.use("/api/shares", shareRoutes);
app.use("/api/link-shares", linkShareRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/stars", starRoutes);

app.get("/profile", protect, (req, res) => {
  res.json({ message: "Welcome user", userId: req.user.id });
});

export default app;
    