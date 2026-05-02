import { spawn } from "child_process";
import path from "path";
import fs from "fs";
import os from "os";

export const runtime = "nodejs";

// -------- MULTIPART PARSER --------
async function parseMultipart(request) {
  const contentType = request.headers.get("content-type") || "";
  const boundary = contentType.split("boundary=")[1];
  if (!boundary) throw new Error("No boundary in content-type");

  const buffer = Buffer.from(await request.arrayBuffer());
  const boundaryBuf = Buffer.from("--" + boundary);

  const parts = [];
  let start = 0;

  while (true) {
    const idx = buffer.indexOf(boundaryBuf, start);
    if (idx === -1) break;
    if (start !== 0) {
      parts.push(buffer.slice(start, idx - 2));
    }
    start = idx + boundaryBuf.length + 2;
  }

  for (const part of parts) {
    const headerEnd = part.indexOf("\r\n\r\n");
    if (headerEnd === -1) continue;

    const headers = part.slice(0, headerEnd).toString();
    const body = part.slice(headerEnd + 4);

    const filenameMatch = headers.match(/filename="([^"]+)"/);

    if (filenameMatch) {
      return {
        filename: filenameMatch[1],
        data: body,
      };
    }
  }

  throw new Error("No file found");
}

// -------- PYTHON RUNNER --------
function runPython(scriptPath, args) {
  return new Promise((resolve, reject) => {
    const pythonPath =
      "C:\\Users\\sagar gupta\\AppData\\Local\\Programs\\Python\\Python312\\python.exe";

    const proc = spawn(pythonPath, [scriptPath, ...args]);

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (d) => (stdout += d.toString()));
    proc.stderr.on("data", (d) => (stderr += d.toString()));

    proc.on("close", (code) => {
      if (code !== 0) {
        return reject(new Error(stderr || "Python execution failed"));
      }
      resolve(stdout.trim());
    });

    proc.on("error", (err) => reject(err));
  });
}

// -------- API ROUTE --------
export async function POST(request) {
  const modelPath = path.join(process.cwd(), "best.pt");
  const scriptPath = path.join(process.cwd(), "scripts", "detect.py");

  if (!fs.existsSync(modelPath)) {
    return Response.json(
      { error: "best.pt not found in root folder" },
      { status: 500 }
    );
  }

  let tmpFile = null;

  try {
    // ✅ Parse file FIRST
    const file = await parseMultipart(request);

    const ext = path.extname(file.filename).toLowerCase();

    const imageExts = [".jpg", ".jpeg", ".png", ".bmp", ".webp"];
    const videoExts = [".mp4", ".avi", ".mov", ".mkv"];

    let fileType = null;

    if (imageExts.includes(ext)) {
      fileType = "image";
    } else if (videoExts.includes(ext)) {
      fileType = "video";
    } else {
      return Response.json(
        { error: "Unsupported file type" },
        { status: 400 }
      );
    }

    // ✅ Create temp file
    tmpFile = path.join(os.tmpdir(), `upload_${Date.now()}${ext}`);
    fs.writeFileSync(tmpFile, file.data);

    // ✅ Run Python
    const stdout = await runPython(scriptPath, [
      "--input",
      tmpFile,
      "--model",
      modelPath,
      "--type",
      fileType,
    ]);

    console.log("PYTHON OUTPUT:", stdout);

   // 🔥 Extract JSON safely from Python output
const start = stdout.indexOf("{");
const end = stdout.lastIndexOf("}");

if (start === -1 || end === -1) {
  throw new Error("No JSON found in Python output");
}

const jsonString = stdout.substring(start, end + 1);

let result;
try {
  result = JSON.parse(jsonString);
} catch (e) {
  console.error("INVALID JSON:", jsonString);
  throw new Error("Invalid JSON returned from Python");
}

    return Response.json({
      success: true,
      filename: file.filename,
      ...result,
    });
  } catch (err) {
    console.error("ERROR:", err.message);
    return Response.json(
      { error: err.message || "Detection failed" },
      { status: 500 }
    );
  } finally {
    if (tmpFile && fs.existsSync(tmpFile)) {
      try {
        fs.unlinkSync(tmpFile);
      } catch {}
    }
  }
}