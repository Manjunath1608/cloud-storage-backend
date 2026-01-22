import { supabase } from "../config/db.js";

// CREATE folder
export const createFolder = async (req, res) => {
  try {
    const { name, parentId = null } = req.body;

    const { data, error } = await supabase
      .from("folders")
      .insert({
        name,
        owner_id: req.user.id,
        parent_id: parentId
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ message: "Folder created", folder: data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET folders by parent
export const getFolders = async (req, res) => {
  try {
    const { parentId } = req.query;

    const cleanParentId =
      parentId === "null" || parentId === "" || parentId === undefined
        ? null
        : parentId;

    let query = supabase
      .from("folders")
      .select("*")
      .eq("owner_id", req.user.id)
      .eq("is_deleted", false)
      .order("created_at", { ascending: true });

    if (cleanParentId === null) {
      query = query.is("parent_id", null);
    } else {
      query = query.eq("parent_id", cleanParentId);
    }

    const { data, error } = await query;
    if (error) throw error;

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// RENAME folder
export const renameFolder = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const { error } = await supabase
      .from("folders")
      .update({ name, updated_at: new Date() })
      .eq("id", id)
      .eq("owner_id", req.user.id);

    if (error) throw error;

    res.json({ message: "Folder renamed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// DELETE folder (soft delete)
export const deleteFolder = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("folders")
      .update({ is_deleted: true })
      .eq("id", id)
      .eq("owner_id", req.user.id);

    if (error) throw error;

    res.json({ message: "Folder moved to trash" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

