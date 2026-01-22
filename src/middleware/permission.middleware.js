import { supabase } from "../config/db.js";

export const checkPermission = (requiredRole) => {
  return async (req, res, next) => {
    try {
      const { resourceId, resourceType } = req.params;
      const userId = req.user.id;

      // owner check
      const table = resourceType === "file" ? "files" : "folders";
      const { data: resource } = await supabase
        .from(table)
        .select("owner_id")
        .eq("id", resourceId)
        .single();

      if (resource && resource.owner_id === userId) {
        return next();
      }

      // shared check
      const { data: share } = await supabase
        .from("shares")
        .select("role")
        .eq("resource_type", resourceType)
        .eq("resource_id", resourceId)
        .eq("grantee_user_id", userId)
        .single();

      if (!share) {
        return res.status(403).json({ message: "No access" });
      }

      if (requiredRole === "viewer") return next();

      if (requiredRole === "editor" && share.role === "editor") {
        return next();
      }

      return res.status(403).json({ message: "Insufficient permission" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };
};
