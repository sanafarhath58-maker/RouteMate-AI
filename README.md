# RouteMate AI – Smart Bus Station Assistant

## 1. Project Overview
RouteMate AI is an AI-powered bus station assistant designed to help passengers find buses and understand bus timetable information in crowded bus stations.

It aims to reduce confusion caused by language barriers and difficult-to-read bus information boards.

## 2. Problem Statement
Passengers often struggle to identify the correct bus, destination, departure time and platform in crowded bus stations.

RouteMate AI provides a simple interface with AI-powered destination understanding, timetable scanning and multilingual voice guidance.

## 3. Key Features
- **AI Destination Understanding:** Uses Google Gemini to understand passenger destination requests.
- **Multilingual Input:** Supports English, Hindi and Telugu.
- **Bus Board Scanner:** Extracts timetable information from uploaded images using Gemini Vision.
- **Destination Search:** Filters extracted timetable entries by destination.
- **Smart Guidance:** Displays matching bus details and departure times.
- **Voice Guidance:** Generates multilingual spoken announcements.
- **Demo Bus Booking:** Allows users to select demo buses and seats.
- **Booking History:** Displays saved demo bookings.
- **CSV Export:** Allows users to download extracted timetable information.

## 4. Technologies Used
- Python
- Streamlit
- Google Gemini API
- Gemini Vision
- Pillow
- Streamlit Mic Recorder
- gTTS (Text-to-Speech)

## 5. AI and OCR Workflow
1. Passenger enters or speaks a destination.
2. Gemini understands the destination request.
3. Passenger uploads a bus timetable image.
4. Gemini Vision extracts visible bus details.
5. Extracted information is displayed in the application.
6. Passenger searches for a destination.
7. Smart Guidance displays matching timetable entries.
8. Voice Guidance generates announcements in the selected language.

**Note:** Unreadable bus numbers or platform details are shown as unavailable instead of being guessed.

## 6. Project Structure
```text
RouteMate-AI/
├── ai/
│   ├── destination.py
│   ├── bus_search.py
│   └── board_reader.py
├── app.py
├── main.py
├── bookings.json
├── requirements.txt
├── README.md
└── .gitignore
```

## 7. How to Run

1. Install Python.
2. Install the required packages:

```bash
pip install -r requirements.txt
```

3. Create a `.env` file in the project root folder.
4. Add your Gemini API key:

```text
GEMINI_API_KEY=your_api_key_here
```

5. Start the application:

```bash
streamlit run app.py
```

## 8. Important Limitations
- This is a hackathon prototype.
- Bus schedules, fares, seat availability and booking information are demo data.
- The application does not connect to a live TSRTC transport database.
- Actual bus reservations and payments are not supported.
- OCR accuracy depends on image quality and timetable readability.
- Unreadable information may be displayed as unavailable.

## 9. Future Improvements
- Integration with official live bus timetable APIs.
- Real-time bus tracking.
- Accurate platform identification.
- Accessibility improvements for passengers.
- Integration with official transport booking services.

## 10. Project Domain
Smart City – Public Transportation Assistance

**RouteMate AI | Smart City Hackathon Project**