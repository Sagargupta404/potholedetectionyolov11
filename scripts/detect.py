import sys
import os
import json
import argparse
import base64
import tempfile
import logging

# 🔇 silence YOLO logs
logging.getLogger("ultralytics").setLevel(logging.ERROR)


def encode_file(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


def run_image(model, input_path, output_dir):
    from pathlib import Path

    results = model.predict(
        source=input_path,
        conf=0.30,
        iou=0.5,
        save=True,
        project=output_dir,
        name="out",
        exist_ok=True,
        verbose=False,
    )

    out_folder = os.path.join(output_dir, "out")
    out_images = list(Path(out_folder).glob("*.*"))

    detections = []
    for r in results:
        if r.boxes is not None:
            for box in r.boxes:
                xyxy = box.xyxy[0].tolist()
                detections.append({
                    "x1": round(xyxy[0], 1),
                    "y1": round(xyxy[1], 1),
                    "x2": round(xyxy[2], 1),
                    "y2": round(xyxy[3], 1),
                    "confidence": round(float(box.conf[0]), 3),
                    "class": "pothole",
                })

    img_b64 = ""
    if out_images:
        img_b64 = encode_file(str(out_images[0]))

    return {
        "type": "image",
        "pothole_count": len(detections),
        "detections": detections,
        "annotated_image": f"data:image/jpeg;base64,{img_b64}" if img_b64 else "",
    }

def run_video(model, input_path, output_dir):
    import os
    from pathlib import Path

    results = model.predict(
        source=input_path,
        conf=0.25,
        save=True,
        project=output_dir,
        name="out",
        exist_ok=True,
        stream=False   # IMPORTANT
    )

    total_frames = len(results)
    frames_with_potholes = 0
    total_detections = 0

    for r in results:
        if r.boxes is not None and len(r.boxes) > 0:
            frames_with_potholes += 1
            total_detections += len(r.boxes)

    # get saved video
    out_folder = os.path.join(output_dir, "out")
    out_videos = list(Path(out_folder).glob("*.mp4"))

    video_path = str(out_videos[0]) if out_videos else ""

    return {
        "type": "video",
        "total_frames": total_frames,
        "frames_with_potholes": frames_with_potholes,
        "total_detections": total_detections,
        "video_path": video_path
    }
                   
            


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--model", required=True)
    parser.add_argument("--type", required=True, choices=["image", "video"])
    args = parser.parse_args()

    if not os.path.exists(args.model):
        print(json.dumps({"error": f"Model not found: {args.model}"}))
        return

    try:
        from ultralytics import YOLO
        model = YOLO(args.model)
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        return

    try:
        with tempfile.TemporaryDirectory() as tmpdir:
            if args.type == "image":
                result = run_image(model, args.input, tmpdir)
            else:
                result = run_video(model, args.input, tmpdir)

        # ✅ ONLY ONE PRINT — PURE JSON
        print(json.dumps(result))

    except Exception as e:
        print(json.dumps({"error": str(e)}))


if __name__ == "__main__":
    main()