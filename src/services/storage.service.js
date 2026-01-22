import { supabase } from "../config/db.js";
import { v4 as uuidv4 } from "uuid";

export const uploadToSupabase = async (file, userId) => {
  const fileExt = file.originalname.split(".").pop();
  const fileName = `${uuidv4()}.${fileExt}`;
  const filePath = `${userId}/${fileName}`;

  const { error } = await supabase.storage
    .from("user-files")
    .upload(filePath, file.buffer, {
      contentType: file.mimetype
    });

  if (error) throw error;

  return filePath;
};
