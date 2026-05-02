import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const pythonPath =
      "C:\\Users\\sagar gupta\\AppData\\Local\\Programs\\Python\\Python312\\python.exe";

    // check python
    const py = spawnSync(pythonPath, ["--version"]);

    const python_ok = py.status === 0;

    // check model
    const modelPath = path.join(process.cwd(), "best.pt");
    const model_found = fs.existsSync(modelPath);

    return Response.json({
      python_ok,
      model_found,
    });
  } catch {
    return Response.json({
      python_ok: false,
      model_found: false,
    });
  }
}