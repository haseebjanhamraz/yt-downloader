from flask import Flask, request, send_file, jsonify
import yt_dlp
import os
import uuid

app = Flask(__name__)

DOWNLOADS_DIR = "downloads"
os.makedirs(DOWNLOADS_DIR, exist_ok=True)

# Progress tracking
download_progress = {}

@app.route("/")
def home():
    return "✅ YouTube Downloader Backend is running!"


# 🔹 Get available formats
@app.route("/formats", methods=["GET"])
def get_formats():
    url = request.args.get("url")
    if not url:
        return jsonify({"error": "URL is required"}), 400

    try:
        ydl_opts = {"quiet": True, "skip_download": True}
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            formats = []

            for f in info.get("formats", []):
                if not f.get("format_id"):
                    continue
                formats.append({
                    "format_id": f.get("format_id"),
                    "ext": f.get("ext"),
                    "resolution": f.get("resolution") or f.get("height"),
                    "filesize": f.get("filesize"),
                    "vcodec": f.get("vcodec"),
                    "acodec": f.get("acodec"),
                    "format_note": f.get("format_note"),
                })

        return jsonify({
            "title": info.get("title"),
            "duration": info.get("duration"),
            "formats": formats
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# 🔹 Download video/audio with progress tracking
@app.route("/download", methods=["GET"])
def download_video():
    url = request.args.get("url")
    fmt = request.args.get("format", "best")

    if not url:
        return jsonify({"error": "URL is required"}), 400

    download_id = str(uuid.uuid4())
    output_path = os.path.join(DOWNLOADS_DIR, f"{download_id}.%(ext)s")

    def progress_hook(d):
        if d["status"] == "downloading":
            total = d.get("total_bytes") or d.get("total_bytes_estimate", 0)
            downloaded = d.get("downloaded_bytes", 0)
            percent = int(downloaded * 100 / total) if total else 0
            download_progress[download_id] = {"status": "downloading", "progress": percent}
        elif d["status"] == "finished":
            download_progress[download_id] = {"status": "finished", "progress": 100, "filename": d["filename"]}

    format_map = {
        "best": "bestvideo+bestaudio/best",
        "mp3": "bestaudio/best",
        "720p": "bestvideo[height<=720]+bestaudio/best[height<=720]",
        "1080p": "bestvideo[height<=1080]+bestaudio/best[height<=1080]",
    }

    ydl_opts = {
        "format": format_map.get(fmt, fmt),
        "outtmpl": output_path,
        "merge_output_format": "mp4",
        "quiet": True,
        "progress_hooks": [progress_hook],
    }

    if fmt == "mp3":
        ydl_opts.update({
            "postprocessors": [{
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": "192",
            }]
        })

    # Run download asynchronously
    def run_download():
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])

    import threading
    threading.Thread(target=run_download, daemon=True).start()

    return jsonify({"id": download_id})


# 🔹 Check progress
@app.route("/progress", methods=["GET"])
def get_progress():
    download_id = request.args.get("id")
    if not download_id:
        return jsonify({"error": "id is required"}), 400

    progress = download_progress.get(download_id)
    if not progress:
        return jsonify({"error": "No such download"}), 404

    if progress["status"] == "finished":
        return jsonify({
            "status": "finished",
            "progress": 100,
            "download_url": f"/file/{download_id}"
        })

    return jsonify(progress)


# 🔹 Serve completed files
@app.route("/file/<download_id>", methods=["GET"])
def serve_file(download_id):
    progress = download_progress.get(download_id)
    if not progress or progress["status"] != "finished":
        return jsonify({"error": "File not ready"}), 400

    filename = progress["filename"]
    return send_file(filename, as_attachment=True)


if __name__ == "__main__":
    app.run(port=5000, debug=True)
