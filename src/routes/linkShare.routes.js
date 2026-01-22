import express from "express";
import {
  createPublicLink,
  resolvePublicLink
} from "../controllers/linkShare.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", protect, createPublicLink);
router.get("/:token", resolvePublicLink);

export default router;
