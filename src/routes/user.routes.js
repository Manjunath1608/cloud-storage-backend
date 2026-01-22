import express from "express";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// GET /api/users/profile
router.get("/profile", protect, (req, res) => {
  res.json({
    message: "Profile fetched successfully",
    userId: req.user.id
  });
});

export default router;
