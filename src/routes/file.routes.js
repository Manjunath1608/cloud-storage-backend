import express from "express";
import {
  uploadFile,
  getFiles,
  renameFile,
  deleteFile,
  moveFile
} from "../controllers/file.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { upload } from "../middleware/upload.middleware.js";
import { getSignedDownloadUrl } from "../controllers/file.controller.js";
import {
  downloadFile,
  getPublicFileById
} from "../controllers/file.controller.js";
import { getRecentFiles } from "../controllers/file.controller.js";

const router = express.Router();

// GET /api/files
router.get("/", protect, getFiles);

// POST /api/files/upload
router.post("/upload", protect, upload.single("file"), uploadFile);

// PATCH /api/files/:id
router.patch("/:id", protect, renameFile);

// PATCH /api/files/:id/MOVE
router.patch("/:id/move", protect, moveFile);

// DELETE /api/files/:id
router.delete("/:id", protect, deleteFile);

// GET /api/files/:id/download
router.get("/:id/download", protect, getSignedDownloadUrl);

// 🔓 PUBLIC: get file for shared link
router.get("/public/:id", getPublicFileById);

// 🔓 PUBLIC download
router.get("/public/:id/download", downloadFile);

// GET /api/files/recent
router.get("/recent", protect, getRecentFiles);

export default router;
