import express from "express";
import {
  shareWithUser,
  listShares,
  removeShare
} from "../controllers/share.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, shareWithUser);
router.get("/:resourceType/:resourceId", protect, listShares);
router.delete("/:id", protect, removeShare);

export default router;
