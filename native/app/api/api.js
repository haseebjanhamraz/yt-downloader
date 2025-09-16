import axios from "axios";
import * as FileSystem from "expo-file-system";
import { documentDirectory } from "expo-file-system";

const API = axios.create({
  baseURL: "http://localhost:5000", // Replace with your backend IP if testing on device
});

export const getFormats = async (url) => {
  const res = await API.post("/formats", { url });
  return res.data;
};

export const startDownload = async (url, formatId) => {
  const res = await API.post("/download", { url, format_id: formatId });
  return res.data;
};

export const getProgress = async (downloadId) => {
  const res = await API.get(`/progress/${downloadId}`);
  return res.data;
};

// 🔥 Download and save file locally
export const saveFileLocally = async (downloadUrl, filename) => {
  try {
    const fileUri = documentDirectory + filename;
    // const fileUri = FileSystem.documentDirectory + filename;
    const { uri } = await FileSystem.downloadAsync(downloadUrl, fileUri);

    console.log("File saved to:", uri);
    return uri;
  } catch (error) {
    console.error("File saving failed:", error);
    throw error;
  }
};
