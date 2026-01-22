import { supabase } from "../config/db.js";

export const saveFileMeta = async (fileData) => {
  return await supabase.from("files").insert(fileData).select().single();
};

export const getUserFiles = async (userId) => {
  return await supabase.from("files").select("*").eq("owner_id", userId);
};
