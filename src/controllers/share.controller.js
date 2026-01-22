import { supabase } from "../config/db.js";

// SHARE with a user
export const shareWithUser = async (req, res) => {
  try {
    const { resourceType, resourceId, granteeUserId, role } = req.body;

    // only owner can share
    const table = resourceType === "file" ? "files" : "folders";

    const { data: resource } = await supabase
      .from(table)
      .select("owner_id")
      .eq("id", resourceId)
      .single();

    if (!resource || resource.owner_id !== req.user.id) {
      return res.status(403).json({ message: "Only owner can share" });
    }

    const { data, error } = await supabase
      .from("shares")
      .insert({
        resource_type: resourceType,
        resource_id: resourceId,
        grantee_user_id: granteeUserId,
        role,
        created_by: req.user.id
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      message: "Resource shared successfully",
      share: data
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LIST who has access
export const listShares = async (req, res) => {
  try {
    const { resourceType, resourceId } = req.params;

    const { data, error } = await supabase
      .from("shares")
      .select("id, role, grantee_user_id, created_at")
      .eq("resource_type", resourceType)
      .eq("resource_id", resourceId);

    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// REMOVE access
export const removeShare = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase.from("shares").delete().eq("id", id);

    if (error) throw error;

    res.json({ message: "Access removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
