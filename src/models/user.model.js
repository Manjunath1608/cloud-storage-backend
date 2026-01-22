import { supabase } from "../config/db.js";

export const createUser = async (user) => {
  return await supabase.from("users").insert(user).select().single();
};

export const findUserByEmail = async (email) => {
  return await supabase.from("users").select("*").eq("email", email).single();
};
