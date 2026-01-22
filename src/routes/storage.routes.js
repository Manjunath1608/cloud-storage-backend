import express from "express";
import { supabase } from "../config/db.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  const userId = req.user.id;

  const { data, error } = await supabase
    .from("files")
    .select("size_bytes")
    .eq("owner_id", userId)
    .eq("is_deleted", false);

  if (error) return res.status(500).json({ message: error.message });

  const used = data.reduce((sum, f) => sum + (f.size_bytes || 0), 0);

  res.json({
    used,
    limit: 10 * 1024 * 1024 * 1024, // 10GB
  });
});

export default router;
