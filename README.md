# 🚧 Pothole Detection System (YOLO + Next.js)

A full-stack machine learning application that detects potholes in **images and videos** using a trained YOLO model, with a modern web interface built in Next.js.

---

## 🚀 Overview

This project uses a deep learning model trained on road datasets to automatically detect potholes and visualize results.

Users can:

* Upload an **image** → get bounding boxes + confidence
* Upload a **video** → detect potholes frame-by-frame and generate an annotated output video
* View detection statistics in real time

---

## 🧠 How It Works

### 1. Model (YOLO)

* The system uses a trained YOLO model (`best.pt`)
* This model learns pothole features from labeled training data
* During inference:

  * Image/video is passed to the model
  * Model predicts bounding boxes + confidence scores

---

### 2. Backend (Python)

* Handles ML inference using Python
* Uses **Ultralytics YOLO**
* Steps:

  1. Receive file from frontend
  2. Save temporarily
  3. Run detection (`detect.py`)
  4. Return results as JSON

For video:

* YOLO processes frames internally
* Annotated video is saved
* Path is returned to frontend

---

### 3. Frontend (Next.js)

* User uploads file via UI
* Calls `/api/detect`
* Displays:

  * Annotated image/video
  * Detection count
  * Confidence scores

---

### 🔁 Full Pipeline

```
User Upload
   ↓
Next.js API
   ↓
Python (YOLO Model)
   ↓
Detection Results
   ↓
Frontend Display
```

---

## 📂 Project Structure

```
project-root/
│
├── app/                # Next.js frontend
├── scripts/
│   └── detect.py       # Python detection logic
├── output_videos/      # Saved annotated videos
├── best.pt             # Trained YOLO model
├── package.json
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```
git clone https://github.com/your-username/pothole-detection.git
cd pothole-detection
```

---

### 2. Install frontend dependencies

```
npm install
```

---

### 3. Install Python dependencies

Make sure Python 3.12 is installed:

```
pip install ultralytics opencv-python numpy
```

---

### 4. Place model file

Put your trained model in root:

```
best.pt
```

---

### 5. Run the project

```
npm run dev
```

Open:

```
http://localhost:3000
```

---

## 🎥 Usage

### Image Detection

* Upload image
* Get:

  * bounding boxes
  * confidence scores
  * pothole count

### Video Detection

* Upload video
* System:

  * processes frames
  * saves annotated video
  * shows stats + playback

---

## 📊 Output

### Image

* Annotated image (base64)
* Detection list

### Video

* Annotated video (served via API)
* Total frames
* Frames with potholes
* Total detections

---

## ⚠️ Important Notes

* `node_modules/` is ignored via `.gitignore`
* `output_videos/` stores generated videos
* Do not upload large `.pt` files to GitHub (use Git LFS if needed)
* Ensure `ffmpeg` is installed for video processing

---

## 🧪 Troubleshooting

### Video not showing

* Check if video is saved in `output_videos/`
* Ensure `/api/video` route is working
* Verify `video_path` is correct

### No detections

* Check if correct `best.pt` is used
* Lower confidence threshold (`conf=0.15`)

### Python not detected

* Verify Python path in API routes
* Disable Windows App Execution Aliases

---

## 💡 Future Improvements

* Real-time webcam detection
* Google Maps pothole tracking
* Severity heatmaps
* Analytics dashboard

---

## 🎯 Tech Stack

* Frontend: Next.js, React
* Backend: Node.js API routes
* ML: YOLO (Ultralytics)
* Python: OpenCV, NumPy

---

## 👨‍💻 Author

Sagar Gupta
Final Year Project — Machine Learning + Full Stack

---

## ⭐ If you like this project

Give it a star ⭐ and feel free to contribute!
