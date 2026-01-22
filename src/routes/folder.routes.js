import express from "express";
import {
  createFolder,
  getFolders,
  renameFolder,
  deleteFolder
} from "../controllers/folder.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createFolder);
router.get("/", protect, getFolders);
router.patch("/:id", protect, renameFolder);
router.delete("/:id", protect, deleteFolder);

export default router;
