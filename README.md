# 🌊 FloodSense AI — Intelligent Flood Detection System

A production-grade, full-stack web application for AI-powered flood detection using satellite imagery.

---

## ✨ Features

| Feature | Details |
|---|---|
| 📤 Drag & Drop Upload | Satellite / aerial images (JPG, PNG, WebP, TIFF) |
| 🔬 AI Segmentation | Keras model inference with mask overlay |
| 📊 Flood Probability | Animated percentage ring with risk level badge |
| 🗺️ Mask Overlay | Toggle + transparency slider |
| 📈 Analytics Dashboard | Bar chart, line chart, 4 stat cards |
| ⚡ Fast Response | Skeleton loaders, count-up animations |
| 💾 Download | Export prediction result as PNG |
| 📱 Responsive | Mobile + desktop optimised |

---

## 🗂 Project Structure

```
flood-detection/
├── backend/
│   ├── app.py              # Flask API (prediction endpoint)
│   ├── requirements.txt    # Python dependencies
│   └── model.keras         # 👈 Place your Keras model here
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx                    # Root component
│   │   ├── main.jsx                   # React entry
│   │   ├── index.css                  # Global styles + animations
│   │   └── components/
│   │       ├── Header.jsx             # Top navigation bar
│   │       ├── UploadPanel.jsx        # Drag & drop + image preview
│   │       ├── ResultsPanel.jsx       # Probability ring + segmentation
│   │       ├── StatsSection.jsx       # Analytics dashboard + charts
│   │       └── ActionBar.jsx          # Analyse / Download / Reset
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

---

## 🚀 Quick Start

### 1. Backend (Flask)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Uncomment tensorflow in requirements.txt to use your Keras model
# Then place your model at:  backend/model.keras

# Start the server
python app.py
# → Running on http://localhost:5000
```

### 2. Frontend (React + Vite)

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
# → Running on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🧠 Integrating Your Keras Model

1. Copy your `.keras` (or `.h5`) model to `backend/model.keras`
2. Uncomment `tensorflow>=2.15.0` in `backend/requirements.txt`
3. Run `pip install -r requirements.txt`
4. Restart the Flask server

**Expected model signature:**
- **Input:**  `(1, 256, 256, 3)` float32 in [0, 1]
- **Output:**
  - `(1, 256, 256, 1)` — pixel-wise probability mask, **OR**
  - `(1,)` — scalar flood probability

The backend auto-detects the output shape and adapts accordingly.

---

## 🔌 API Reference

### `POST /predict`

Upload an image and receive flood analysis.

**Request:** `multipart/form-data` with field `image`

**Response:**
```json
{
  "success": true,
  "flood_probability": 72.4,
  "risk_level": "High Risk",
  "flood_coverage": 34.2,
  "confidence_score": 88.7,
  "processing_time_ms": 312,
  "image_resolution": "1024×768",
  "original_image":  "data:image/png;base64,…",
  "mask_image":      "data:image/png;base64,…",
  "overlay_image":   "data:image/png;base64,…",
  "historical_data": […],
  "timestamp": "2025-01-01T12:00:00Z",
  "model_mode": "inference"
}
```

### `GET /health`

```json
{ "status": "ok", "model_loaded": true }
```

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | `#0A0E1A` (Ink) |
| Card | `#141B2D` |
| Primary | `#0EA5E9` (Sky Blue) |
| Accent | `#06B6D4` (Cyan) |
| High Risk | `#EF4444` |
| Medium Risk | `#F59E0B` |
| Low Risk | `#10B981` |
| Display Font | Syne (700/800) |
| Body Font | DM Sans |
| Mono Font | JetBrains Mono |

---

## 🏗 Production Build

```bash
cd frontend
npm run build
# Output: frontend/dist/

# Serve dist with your Flask app or any static server
```

---

## 📝 Environment Variables

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

---

## 📦 Tech Stack

- **Frontend:** React 18 · Vite · Tailwind CSS · Recharts · Lucide
- **Backend:** Flask · Flask-CORS · Pillow · NumPy
- **Model:** TensorFlow / Keras (optional — demo mode without)

---

*Built for investor-grade demonstrations. Swap in your Keras model and deploy.*
