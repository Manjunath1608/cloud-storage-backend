import express from "express";
import { supabase } from "../config/db.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

/* ⭐ GET starred files */
router.get("/", protect, async (req, res) => {
  const { data, error } = await supabase
    .from("stars")
    .select(`
      files:resource_id (
        id, name, mime_type, size_bytes, created_at
      )
    `)
    .eq("user_id", req.user.id)
    .eq("resource_type", "file");

  if (error) return res.status(500).json({ message: error.message });

  const files = data.map(r => r.files).filter(Boolean);
  res.json(files);
});

/* ⭐ TOGGLE star */
router.post("/", protect, async (req, res) => {
  const { resourceId } = req.body;

  const { data: existing } = await supabase
    .from("stars")
    .select("user_id")
    .eq("user_id", req.user.id)
    .eq("resource_id", resourceId)
    .single();

  if (existing) {
    await supabase
      .from("stars")
      .delete()
      .eq("user_id", req.user.id)
      .eq("resource_id", resourceId);

    return res.json({ message: "Unstarred" });
  }

  await supabase.from("stars").insert({
    user_id: req.user.id,
    resource_type: "file",
    resource_id: resourceId,
  });

  res.json({ message: "Starred" });
});

export default router;
