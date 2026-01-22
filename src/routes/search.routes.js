import express from "express";
import { searchFiles } from "../controllers/search.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", protect, async (req, res) => {
  const { q } = req.query;

  const { data, error } = await supabase
    .from("files")
    .select("*")
    .ilike("name", `%${q}%`)
    .eq("owner_id", req.user.id)
    .eq("is_deleted", false);

  if (error) return res.status(500).json({ message: error.message });
  res.json({ files: data });
});


export default router;
