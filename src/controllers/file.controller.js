import { supabase } from "../config/db.js";
import { uploadToSupabase } from "../services/storage.service.js";
import { saveFileMeta } from "../models/file.model.js";

// POST upload file (with versioning)
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const { folderId } = req.body;

    const cleanFolderId =
      folderId === "null" || folderId === "" || folderId === undefined
        ? null
        : folderId;

    // 1️⃣ Check if file already exists (same name + folder + owner)
    const { data: existing } = await supabase
      .from("files")
      .select("id, storage_key")
      .eq("name", req.file.originalname)
      .eq("owner_id", req.user.id)
      .eq("folder_id", cleanFolderId)
      .eq("is_deleted", false)
      .maybeSingle(); // IMPORTANT (avoids crash)

    // 2️⃣ Upload new file to storage
    const filePath = await uploadToSupabase(req.file, req.user.id);

    // 3️⃣ If file exists → create version + update main file
    if (existing) {
      // save old version
      await supabase.from("file_versions").insert({
        file_id: existing.id,
        version_number: Date.now(),
        storage_key: existing.storage_key,
        size_bytes: req.file.size,
      });

      // update main file record
      await supabase
        .from("files")
        .update({
          storage_key: filePath,
          updated_at: new Date(),
        })
        .eq("id", existing.id);

      return res.json({
        message: "File updated (new version)",
      });
    }

    // 4️⃣ Otherwise → create new file
    const fileMeta = {
      name: req.file.originalname,
      size_bytes: req.file.size,
      mime_type: req.file.mimetype,
      storage_key: filePath,
      owner_id: req.user.id,
      folder_id: cleanFolderId,
    };

    const { data, error } = await saveFileMeta(fileMeta);
    if (error) throw error;

    res.status(201).json({
      message: "File uploaded successfully",
      file: data,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// GET user files
export const getFiles = async (req, res) => {
  try {
    const { folderId, page = 1, limit = 10 } = req.query;

    const cleanFolderId =
      folderId === "null" || folderId === "" || folderId === undefined
        ? null
        : folderId;

    const offset = (page - 1) * limit;

    let query = supabase
      .from("files")
      .select("*", { count: "exact" })
      .eq("owner_id", req.user.id)
      .eq("is_deleted", false)
      .order("created_at", { ascending: false })
      .range(offset, offset + Number(limit) - 1);

    if (cleanFolderId === null) {
      query = query.is("folder_id", null);
    } else {
      query = query.eq("folder_id", cleanFolderId);
    }

    const { data, error, count } = await query;
    if (error) throw error;

    res.json({
      page: Number(page),
      limit: Number(limit),
      total: count,
      files: data
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// RENAME file
export const renameFile = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const { error } = await supabase
      .from("files")
      .update({ name, updated_at: new Date() })
      .eq("id", id)
      .eq("owner_id", req.user.id);

    if (error) throw error;

    res.json({ message: "File renamed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE file (soft delete)
export const deleteFile = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from("files")
      .update({ is_deleted: true })
      .eq("id", id)
      .eq("owner_id", req.user.id);

    if (error) throw error;

    res.json({ message: "File moved to trash" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// MOVE file to folder
export const moveFile = async (req, res) => {
  try {
    const { id } = req.params;
    const { folderId } = req.body;

    const cleanFolderId =
      folderId === "null" || folderId === "" || folderId === undefined
        ? null
        : folderId;

    const { error } = await supabase
      .from("files")
      .update({ folder_id: cleanFolderId, updated_at: new Date() })
      .eq("id", id)
      .eq("owner_id", req.user.id);

    if (error) throw error;

    res.json({ message: "File moved successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// SIGNED URL for download
export const getSignedDownloadUrl = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: file, error } = await supabase
      .from("files")
      .select("storage_key")
      .eq("id", id)
      .single();

    if (error || !file) {
      return res.status(404).json({ message: "File not found" });
    }

    const { data: signedUrlData, error: signError } =
      await supabase.storage
        .from("user-files")
        .createSignedUrl(file.storage_key, 60); // 60 sec

    if (signError) throw signError;

    res.json({ url: signedUrlData.signedUrl });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUBLIC get file (no auth)
export const getPublicFileById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from("files")
      .select("id, name, mime_type, storage_key")
      .eq("id", id)
      .eq("is_deleted", false)
      .single();

    if (error || !data) {
      return res.status(404).json({ message: "File not found" });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// PUBLIC / PRIVATE download (no req.user usage)
export const downloadFile = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: file, error } = await supabase
      .from("files")
      .select("storage_key, name")
      .eq("id", id)
      .single();

    if (error || !file) {
      return res.status(404).json({ message: "File not found" });
    }

    const { data, error: downloadError } = await supabase.storage
      .from("user-files")
      .download(file.storage_key);

    if (downloadError) throw downloadError;

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${file.name}"`
    );

    const buffer = Buffer.from(await data.arrayBuffer());
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// RESTORE file
export const restoreFile = async (req, res) => {
  const { id } = req.params;

  const { error } = await supabase
    .from("files")
    .update({ is_deleted: false })
    .eq("id", id)
    .eq("owner_id", req.user.id);

  if (error) return res.status(500).json({ message: error.message });

  res.json({ message: "File restored" });
};

// GET recent files
export const getRecentFiles = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("files")
      .select("*")
      .eq("owner_id", req.user.id)
      .eq("is_deleted", false)
      .order("updated_at", { ascending: false })
      .limit(10);

    if (error) throw error;

    res.json({ files: data });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
