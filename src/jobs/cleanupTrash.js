import { supabase } from "../config/db.js";

export const cleanupTrash = async () => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);

  await supabase
    .from("files")
    .delete()
    .lt("deleted_at", cutoff.toISOString());

  await supabase
    .from("folders")
    .delete()
    .lt("deleted_at", cutoff.toISOString());

  console.log("🧹 Old trash cleaned");
};
