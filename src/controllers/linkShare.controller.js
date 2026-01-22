import crypto from "crypto";
import { supabase } from "../config/db.js";

// CREATE public link
export const createPublicLink = async (req, res) => {
  try {
    console.log("FRONTEND_URL =", process.env.FRONTEND_URL);

    const { resourceType, resourceId } = req.body;

    if (!resourceType || !resourceId) {
      return res.status(400).json({ message: "Missing data" });
    }

    // generate token
    const token = crypto.randomBytes(24).toString("hex");

    const { error } = await supabase.from("link_shares").insert({
      resource_type: resourceType,   // MUST be 'file' or 'folder'
      resource_id: resourceId,
      token,
      created_by: req.user.id,
    });

    if (error) throw error;

    // IMPORTANT: build full public URL
    const baseUrl =
      process.env.FRONTEND_URL || "http://localhost:3000";

    const link = `${baseUrl}/share/${token}`;

    res.status(201).json({
      message: "Public link created",
      link,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// RESOLVE public link
export const resolvePublicLink = async (req, res) => {
  try {
    const { token } = req.params;

    const { data, error } = await supabase
      .from("link_shares")
      .select("*")
      .eq("token", token)
      .single();

    if (error || !data) {
      return res.status(404).json({ message: "Invalid link" });
    }

    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      return res.status(410).json({ message: "Link expired" });
    }

    res.json({
      resourceType: data.resource_type,
      resourceId: data.resource_id
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
