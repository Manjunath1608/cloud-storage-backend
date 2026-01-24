import { supabase } from "../config/db.js";

export const getTrashItems = async (req, res) => {
  const { data, error } = await supabase
    .from("files")
    .select("*")
    .eq("owner_id", req.user.id)
    .eq("is_deleted", true)
    .order("updated_at", { ascending: false });

  if (error) return res.status(500).json({ message: error.message });
  res.json(data);
};

/**
 * RESTORE file from trash
 */
export const restoreItem = async (req, res) => {
  try {
    const { resourceId } = req.body;

    if (!resourceId) {
      return res.status(400).json({ message: "Missing resourceId" });
    }

    const { error } = await supabase
      .from("files")
      .update({ is_deleted: false })
      .eq("id", resourceId)
      .eq("owner_id", req.user.id);

    if (error) {
      console.error("Supabase error:", error);
      return res.status(500).json({ message: error.message });
    }

    res.json({ message: "File restored successfully" });
  } catch (err) {
    console.error("Restore error:", err);
    res.status(500).json({ message: err.message });
  }
};



export const deleteItemForever = async (req, res) => {
  const { resourceId } = req.body;

  await supabase
    .from("files")
    .delete()
    .eq("id", resourceId)
    .eq("owner_id", req.user.id);

  res.json({ message: "Deleted permanently" });
};

export const emptyTrash = async (req, res) => {
  await supabase
    .from("files")
    .delete()
    .eq("owner_id", req.user.id)
    .eq("is_deleted", true);

  res.json({ message: "Trash emptied" });
};
