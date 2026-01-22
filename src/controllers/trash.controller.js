import { supabase } from "../config/db.js";

/**
 * 🗑 GET all trash items (files + folders)
 */
export const getTrashItems = async (req, res) => {
  try {
    const userId = req.user.id;

    const [filesRes, foldersRes] = await Promise.all([
      supabase
        .from("files")
        .select("*")
        .eq("owner_id", userId)
        .eq("is_deleted", true)
        .order("updated_at", { ascending: false }),

      supabase
        .from("folders")
        .select("*")
        .eq("owner_id", userId)
        .eq("is_deleted", true)
        .order("updated_at", { ascending: false }),
    ]);

    if (filesRes.error) throw filesRes.error;
    if (foldersRes.error) throw foldersRes.error;

    res.json({
      files: filesRes.data || [],
      folders: foldersRes.data || [],
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ♻ RESTORE file or folder
 */
export const restoreItem = async (req, res) => {
  try {
    const { resourceType, resourceId } = req.body;

    if (!resourceType || !resourceId) {
      return res.status(400).json({ message: "Missing data" });
    }

    const table = resourceType === "file" ? "files" : "folders";

    const { error } = await supabase
      .from(table)
      .update({
        is_deleted: false,
        deleted_at: null,
      })
      .eq("id", resourceId)
      .eq("owner_id", req.user.id);

    if (error) throw error;

    res.json({ message: "Item restored successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ❌ PERMANENT DELETE file or folder
 */
export const deleteItemForever = async (req, res) => {
  try {
    const { resourceType, resourceId } = req.body;

    if (!resourceType || !resourceId) {
      return res.status(400).json({ message: "Missing data" });
    }

    const table = resourceType === "file" ? "files" : "folders";

    const { error } = await supabase
      .from(table)
      .delete()
      .eq("id", resourceId)
      .eq("owner_id", req.user.id);

    if (error) throw error;

    res.json({ message: "Item permanently deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * 🧹 EMPTY TRASH (delete all deleted items)
 */
export const emptyTrash = async (req, res) => {
  try {
    const userId = req.user.id;

    await supabase
      .from("files")
      .delete()
      .eq("owner_id", userId)
      .eq("is_deleted", true);

    await supabase
      .from("folders")
      .delete()
      .eq("owner_id", userId)
      .eq("is_deleted", true);

    res.json({ message: "Trash emptied successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
