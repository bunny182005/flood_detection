"""
Flood Detection API — Flask Backend
=====================================
Serves flood segmentation predictions from a Keras model.
Replace `load_model` path and `predict()` logic with your actual model.
"""

import os
import time
import uuid
import base64
import random
import logging
import numpy as np
from io import BytesIO
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image, ImageFilter, ImageDraw

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------
app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = "uploads"
OUTPUT_FOLDER = "outputs"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)



# ---------------------------------------------------------------------------
# Load Keras model
# ---------------------------------------------------------------------------
MODEL = None

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "unet_model.keras")

def load_keras_model():
    global MODEL
    if os.path.exists(MODEL_PATH):
        try:
            import tensorflow as tf
            MODEL = tf.keras.models.load_model(MODEL_PATH, compile=False)
            print("✅ Model loaded successfully from:", MODEL_PATH)
        except Exception as e:
            print("❌ Error loading model:", e)
    else:
        print("❌ Model file not found at:", MODEL_PATH)

load_keras_model()

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def preprocess_image(pil_img: Image.Image, target_size=(256, 256)):
    """Resize + normalise to [0,1] float32 array."""
    img = pil_img.convert("RGB").resize(target_size)
    arr = np.array(img, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)          # (1, H, W, 3)


def generate_demo_mask(pil_img: Image.Image, flood_prob: float) -> Image.Image:
    """
    Demo mask generator when no real model is present.
    Creates a convincing-looking segmentation overlay.
    """
    w, h = pil_img.size
    mask = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(mask)

    # Simulate flood patches in the lower portion of the image
    num_patches = int(flood_prob / 10) + 2
    for _ in range(num_patches):
        cx = random.randint(w // 4, 3 * w // 4)
        cy = random.randint(int(h * 0.4), h - 10)
        rw = random.randint(w // 8, w // 3)
        rh = random.randint(h // 10, h // 5)
        alpha = random.randint(140, 200)
        draw.ellipse(
            [cx - rw, cy - rh, cx + rw, cy + rh],
            fill=(0, 120, 255, alpha),
        )

    # Soft blur to make edges look realistic
    mask = mask.filter(ImageFilter.GaussianBlur(radius=12))
    return mask


def run_model_inference(pil_img: Image.Image):
    """
    Run real model inference OR demo mode.
    Returns (flood_probability: float, mask_pil: Image.Image).
    """
    if MODEL is not None:
        inp = preprocess_image(pil_img)
        pred = MODEL.predict(inp)           # expected shape (1, H, W, 1) or (1,)
        if pred.ndim == 1:
            flood_prob = float(pred[0]) * 100
            mask_arr = None
        else:
            mask_arr = pred[0, :, :, 0]     # (H, W)
            flood_prob = float(mask_arr.mean()) * 100

        # Build mask image
        if mask_arr is not None:
            h, w = pil_img.size[1], pil_img.size[0]
            mask_resized = Image.fromarray(
                (mask_arr * 255).astype(np.uint8)
            ).resize((w, h))
            rgba_mask = Image.new("RGBA", (w, h))
            for y in range(h):
                for x in range(w):
                    v = mask_resized.getpixel((x, y))
                    rgba_mask.putpixel((x, y), (0, 80, 255, int(v * 0.7)))
            mask_pil = rgba_mask
        else:
            mask_pil = generate_demo_mask(pil_img, flood_prob)

        return flood_prob, mask_pil

    else:
        # ── Demo mode ──────────────────────────────────────────────────────
        flood_prob = round(random.uniform(15.0, 92.0), 1)
        mask_pil = generate_demo_mask(pil_img, flood_prob)
        return flood_prob, mask_pil


def pil_to_base64(img: Image.Image, fmt="PNG") -> str:
    buf = BytesIO()
    img.save(buf, format=fmt)
    return base64.b64encode(buf.getvalue()).decode("utf-8")


def build_overlay(original: Image.Image, mask: Image.Image) -> Image.Image:
    base = original.convert("RGBA")
    base.paste(mask, (0, 0), mask)
    return base.convert("RGB")


def risk_label(prob: float) -> str:
    if prob >= 65:
        return "High Risk"
    elif prob >= 35:
        return "Moderate Risk"
    return "Low Risk"


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model_loaded": MODEL is not None})


@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    start_ts = time.time()

    try:
        pil_img = Image.open(file.stream).convert("RGB")
        width, height = pil_img.size
        logger.info("Image received: %dx%d", width, height)

        # ── Inference ────────────────────────────────────────────────────
        flood_prob, mask_pil = run_model_inference(pil_img)

        proc_ms = round((time.time() - start_ts) * 1000, 1)

        # ── Coverage: fraction of mask pixels above threshold ─────────────
        # Extract alpha channel from RGBA mask (alpha represents flood intensity)
        mask_rgba = np.array(mask_pil.convert("RGBA"))
        alpha_channel = mask_rgba[:, :, 3]
        flood_coverage = round(float((alpha_channel > 50).mean()) * 100, 1)
        confidence = round(min(95.0, abs(flood_prob - 50) * 1.7 + 55), 1)

        # ── Encode images ─────────────────────────────────────────────────
        orig_b64   = pil_to_base64(pil_img)
        mask_b64   = pil_to_base64(mask_pil)
        overlay    = build_overlay(pil_img, mask_pil)
        overlay_b64 = pil_to_base64(overlay)

        # ── Mock historical data ──────────────────────────────────────────
        historical = [
            {"month": "Nov", "probability": round(random.uniform(20, 80), 1)},
            {"month": "Dec", "probability": round(random.uniform(20, 80), 1)},
            {"month": "Jan", "probability": round(random.uniform(20, 80), 1)},
            {"month": "Feb", "probability": round(random.uniform(20, 80), 1)},
            {"month": "Mar", "probability": round(random.uniform(20, 80), 1)},
            {"month": "Apr", "probability": flood_prob},
        ]

        return jsonify({
            "success": True,
            "flood_probability": flood_prob,
            "risk_level": risk_label(flood_prob),
            "flood_coverage": flood_coverage,
            "confidence_score": confidence,
            "processing_time_ms": proc_ms,
            "image_resolution": f"{width}×{height}",
            "original_image": f"data:image/png;base64,{orig_b64}",
            "mask_image":     f"data:image/png;base64,{mask_b64}",
            "overlay_image":  f"data:image/png;base64,{overlay_b64}",
            "historical_data": historical,
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "model_mode": "inference" if MODEL else "demo",
        })

    except Exception as exc:
        logger.exception("Prediction failed")
        return jsonify({"error": str(exc)}), 500


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
