
import os
import json
import re

from dotenv import load_dotenv
from google import genai
from PIL import Image, ImageOps

# ==========================================
# CONFIGURATION
# ==========================================

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY not found in .env file")

client = genai.Client(api_key=API_KEY)

MODEL_NAME = "gemini-3.8-flash"

# ==========================================
# BUS BOARD OCR FUNCTION
# ==========================================

def extract_bus_board(image_file):

    try:

        # Read uploaded image
        image_file.seek(0)

        image = Image.open(image_file)

        image = ImageOps.exif_transpose(image).convert("RGB")

        # ======================================
        # OCR PROMPT
        # ======================================

        prompt = """
You are an expert OCR assistant specialized in
reading bus timetable images.

Carefully inspect the uploaded image.

IMPORTANT INSTRUCTIONS:

1. Read the timetable row by row.
2. Understand table headers and columns.
3. Keep bus number, destination, departure time
   and platform from the SAME row.
4. Never mix information between rows.
5. Read bus numbers exactly as printed.
6. Read platform numbers exactly as printed.
7. Preserve original destination names.
8. Extract only actual visible timetable entries.
9. Do not create duplicate bus entries.
10. Do not invent missing information.
11. If a field is unclear, return null.
12. If the image is cropped, mention it in warnings.
13. Do not confuse serial numbers with bus numbers.
14. Ignore headings and decorative text.

Return ONLY valid JSON in this format:

{
  "buses": [
    {
      "bus_number": "TN 30 N 1456",
      "destination": "KARUR",
      "platform": "P-1",
      "departure_time": "10:40 AM"
    }
  ],
  "warnings": []
}

If a field is unreadable, use null.
Do not include markdown or explanations outside JSON.
"""

        # ======================================
        # GEMINI VISION API
        # ======================================

        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=[prompt, image]
        )

        raw_text = (response.text or "").strip()

        if not raw_text:
            raise ValueError("Gemini returned an empty response")

        # ======================================
        # CLEAN JSON RESPONSE
        # ======================================

        if raw_text.startswith("```"):

            raw_text = re.sub(
                r"^```(?:json)?\s*|\s*```$",
                "",
                raw_text,
                flags=re.IGNORECASE
            ).strip()

        result = json.loads(raw_text)

        if not isinstance(result, dict):
            raise ValueError("Invalid OCR response format")

        buses = result.get("buses", [])
        warnings = result.get("warnings", [])

        if not isinstance(buses, list):
            raise ValueError("Bus information must be a list")

        if not isinstance(warnings, list):
            warnings = ["Invalid warnings format returned by AI"]

        # ======================================
        # VALIDATE EXTRACTED BUS ENTRIES
        # ======================================

        cleaned_buses = []

        for bus in buses:

            if not isinstance(bus, dict):
                continue

            cleaned_bus = {
                "bus_number": bus.get("bus_number"),
                "destination": bus.get("destination"),
                "platform": bus.get("platform"),
                "departure_time": bus.get("departure_time")
            }

            cleaned_buses.append(cleaned_bus)

        return {
            "buses": cleaned_buses,
            "warnings": warnings
        }

    except Exception as e:

        return {
            "buses": [],
            "warnings": [str(e)]
        }