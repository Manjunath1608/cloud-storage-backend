import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  getTrashItems,
  restoreItem,
  deleteItemForever,
  emptyTrash,
} from "../controllers/trash.controller.js";

const router = express.Router();

/**
 * 🗑 Get all trash items (files + folders)
 */
router.get("/", protect, getTrashItems);

/**
 * ♻ Restore file or folder
 * body: { resourceType: "file" | "folder", resourceId }
 */
router.post("/restore", protect, restoreItem);

/**
 * ❌ Permanently delete file or folder
 * body: { resourceType: "file" | "folder", resourceId }
 */
router.delete("/delete", protect, deleteItemForever);

/**
 * 🧹 Empty trash (delete all deleted items)
 */
router.delete("/empty", protect, emptyTrash);

export default router;
