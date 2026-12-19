import os
import json
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(timeout=120000)
)

def understand_destination(text):
    prompt = f"""
    Understand this passenger request.
    Support English, Hindi and Telugu.

    Return JSON only:
    {{
        "destination": "destination name or null",
        "language": "English/Hindi/Telugu",
        "intent": "find_bus",
        "needs_clarification": false,
        "clarification_question": null
    }}

    Never guess unclear destinations.

    Passenger: {text}
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    raw_text = (response.text or "").strip()

    print("RAW RESPONSE:", repr(raw_text))

    if not raw_text:
        raise ValueError("Gemini returned an empty response")

    if raw_text.startswith("```"):
        raw_text = raw_text.replace("```json", "").replace("```", "").strip()

    return json.loads(raw_text)