import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getTrashItems,
  restoreItem,
  deleteItemForever,
  emptyTrash,
} from "../controllers/trash.controller.js";

const router = express.Router();

// 🗑 Get trash
router.get("/", protect, getTrashItems);

// ♻ Restore file
router.post("/restore", protect, restoreItem);

// ❌ Delete permanently
router.post("/delete", protect, deleteItemForever);

// 🧹 Empty trash
router.delete("/empty", protect, emptyTrash);

export default router;
