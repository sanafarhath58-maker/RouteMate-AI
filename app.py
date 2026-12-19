
import streamlit as st
import json
import uuid
import csv
import io

from pathlib import Path
from datetime import date

from streamlit_mic_recorder import speech_to_text
from gtts import gTTS

from ai.destination import understand_destination
from ai.bus_search import search_buses
from ai.board_reader import extract_bus_board

# ==========================================
# CONFIGURATION
# ==========================================

st.set_page_config(
    page_title="RouteMate AI",
    page_icon="🚌",
    layout="wide"
)

FILE = Path("bookings.json")

# ==========================================
# VOICE GUIDANCE SCRIPT
# ==========================================

def create_voice_script(buses, language):

    if language == "English":
        intro = "Here are the matching buses."
        destination_label = "Destination"
        time_label = "Departure time"
        platform_label = "Platform"
        missing = "Not available"

    elif language == "Hindi":
        intro = "आपके गंतव्य के लिए ये बसें मिली हैं।"
        destination_label = "मंज़िल"
        time_label = "रवाना होने का समय"
        platform_label = "प्लेटफ़ॉर्म"
        missing = "जानकारी उपलब्ध नहीं है"

    else:
        intro = "మీ గమ్యస్థానానికి ఈ బస్సులు దొరికాయి."
        destination_label = "గమ్యస్థానం"
        time_label = "బయలుదేరు సమయం"
        platform_label = "ప్లాట్‌ఫారం"
        missing = "సమాచారం అందుబాటులో లేదు"

    lines = [intro]

    for index, bus in enumerate(buses, start=1):

        destination = bus.get("destination") or missing
        departure = bus.get("departure_time") or missing
        platform = bus.get("platform") or missing

        lines.append(
            f"Bus {index}. "
            f"{destination_label}: {destination}. "
            f"{time_label}: {departure}. "
            f"{platform_label}: {platform}."
        )

    return " ".join(lines)


def generate_voice_audio(text, language):
    """Convert the announcement text into MP3 audio using Google Text-to-Speech."""
    language_codes = {
        "English": "en",
        "Hindi": "hi",
        "Telugu": "te"
    }

    audio_buffer = io.BytesIO()
    speech = gTTS(
        text=text,
        lang=language_codes[language],
        slow=False
    )
    speech.write_to_fp(audio_buffer)
    audio_buffer.seek(0)
    return audio_buffer.getvalue()

# ==========================================
# BOOKING FUNCTIONS
# ==========================================

def load_bookings():

    if FILE.exists():

        try:
            with open(FILE, "r") as f:
                return json.load(f)

        except (json.JSONDecodeError, OSError):
            st.error("Could not read bookings.json.")
            return []

    return []

def save_bookings(bookings):

    with open(FILE, "w") as f:
        json.dump(bookings, f, indent=4)

def generate_ticket(booking):

    seats = booking.get("seat_numbers", [])

    return f"""
========== ROUTEMATE AI ==========
             E-TICKET
==================================

Booking ID   : {booking.get('booking_id', 'N/A')}
Passenger    : {booking.get('passenger_name', 'N/A')}
Age          : {booking.get('age', 'N/A')}

From         : {booking.get('source', 'N/A')}
To           : {booking.get('destination', 'N/A')}

Bus          : {booking.get('bus_name', 'N/A')}
Departure    : {booking.get('departure', 'N/A')}
Travel Date  : {booking.get('travel_date', 'N/A')}

Seats        : {', '.join(seats)}
Total Fare   : Rs. {booking.get('fare', 0)}

==================================
          Thank You!
==================================
"""

def get_booked_seats(bus, travel_date):

    bookings = load_bookings()
    booked = []

    for booking in bookings:

        same_bus = (
            booking.get("bus_name") == bus["bus_name"]
            and booking.get("source") == bus["source"]
            and booking.get("destination") == bus["destination"]
            and booking.get("departure") == bus["departure"]
            and booking.get("travel_date") == str(travel_date)
        )

        if same_bus:
            booked.extend(booking.get("seat_numbers", []))

    return booked

# ==========================================
# SESSION STATE
# ==========================================

defaults = {
    "buses": [],
    "search_done": False,
    "ai_destination": "",
    "ocr_result": None,
    "destination_input": "",
    "voice_audio": None,
    "voice_audio_script": ""
}

for key, value in defaults.items():

    if key not in st.session_state:
        st.session_state[key] = value

# ==========================================
# HEADER
# ==========================================

st.title("🚌 RouteMate AI")

st.subheader("Smart Bus Station Assistant")

st.write(
    "Your AI-powered assistant for finding buses "
    "and understanding bus station information."
)

st.info(
    "Demo version: Bus timings, fares and seat availability "
    "are sample data, not live transport information."
)

# ==========================================
# TABS
# ==========================================

tab1, tab2, tab3, tab4 = st.tabs([
    "🚌 Book a Bus",
    "🎫 My Bookings",
    "📷 Bus Board Scanner",
    "🧭 Smart Guidance"
])

# ==========================================
# TAB 1: BOOK A BUS
# ==========================================

with tab1:

    st.header("Find Your Bus")

    st.subheader("🎙️ Voice Assistant")

    language_options = {
        "English": "en-IN",
        "Hindi": "hi-IN",
        "Telugu": "te-IN"
    }

    selected_language = st.selectbox(
        "Choose your speaking language",
        list(language_options.keys())
    )

    try:

        voice_text = speech_to_text(
            language=language_options[selected_language],
            start_prompt="🎙️ Start Recording",
            stop_prompt="⏹️ Stop Recording",
            just_once=True,
            use_container_width=True,
            key="voice_input"
        )

        if voice_text and voice_text.strip():

            st.session_state.destination_input = voice_text.strip()

            st.success("Voice converted into text!")

            st.write("Recognized speech:", voice_text)

    except Exception as e:

        st.warning(f"Voice input error: {e}")

    st.divider()

    st.subheader("⌨️ Enter Destination")

    source = st.text_input(
        "Starting Location",
        placeholder="Example: Hyderabad"
    )

    destination_text = st.text_input(
        "Where do you want to go?",
        placeholder="Example: I want to go to Vijayawada",
        key="destination_input"
    )

    if st.button("🤖 Find My Bus", use_container_width=True):

        st.session_state.search_done = False
        st.session_state.buses = []

        if not source.strip() or not destination_text.strip():

            st.warning("Please enter source and destination.")

        else:

            with st.spinner("Gemini AI is understanding your destination..."):

                try:

                    result = understand_destination(destination_text)

                    if not isinstance(result, dict):

                        st.error("Unexpected AI response.")

                    elif (
                        result.get("needs_clarification", False)
                        or result.get("clarification_needed", False)
                        or result.get("needsClarification", False)
                    ):

                        question = (
                            result.get("clarification_question")
                            or "Could you please specify your destination?"
                        )

                        st.warning(question)

                    else:

                        ai_destination = result.get("destination")

                        if not ai_destination:

                            st.warning(
                                "Destination could not be identified."
                            )

                        else:

                            buses = search_buses(
                                source.strip(),
                                ai_destination
                            )

                            if not buses:

                                st.warning(
                                    f"Sorry! RouteMate currently does not "
                                    f"support bus information for "
                                    f"{ai_destination}."
                                )

                            else:

                                st.session_state.buses = buses
                                st.session_state.ai_destination = ai_destination
                                st.session_state.search_done = True

                                st.success(
                                    f"Destination understood: {ai_destination}"
                                )

                except Exception as e:

                    st.error(f"AI Error: {e}")

    if st.session_state.search_done:

        st.divider()

        st.subheader(
            f"Available Demo Buses to "
            f"{st.session_state.ai_destination}"
        )

        buses = st.session_state.buses

        bus_options = [
            f"{bus['bus_name']} | {bus['departure']} | ₹{bus['fare']}"
            for bus in buses
        ]

        selected_index = st.selectbox(
            "Select your bus",
            range(len(bus_options)),
            format_func=lambda i: bus_options[i]
        )

        bus = buses[selected_index]

        col1, col2, col3 = st.columns(3)

        col1.metric("Bus", bus["bus_name"])
        col2.metric("Departure", bus["departure"])
        col3.metric("Fare per seat", f"₹{bus['fare']}")

        st.divider()

        st.subheader("👤 Passenger Details")

        passenger_name = st.text_input("Passenger Name")

        age = st.number_input(
            "Age",
            min_value=1,
            max_value=120,
            value=18
        )

        travel_date = st.date_input(
            "Travel Date",
            min_value=date.today()
        )

        st.divider()

        st.subheader("💺 Select Your Seats")

        booked_seats = get_booked_seats(bus, travel_date)

        selected_seats = []

        for row in range(1, 6):

            columns = st.columns(4)

            for index, col in enumerate(["A", "B", "C", "D"]):

                seat = f"{row}{col}"

                with columns[index]:

                    if seat in booked_seats:

                        st.checkbox(
                            f"{seat} - Booked",
                            value=True,
                            disabled=True,
                            key=f"booked_{seat}_{travel_date}_{selected_index}"
                        )

                    else:

                        chosen = st.checkbox(
                            f"Seat {seat}",
                            key=f"seat_{seat}_{travel_date}_{selected_index}"
                        )

                        if chosen:
                            selected_seats.append(seat)

        total_fare = len(selected_seats) * bus["fare"]

        st.divider()

        st.subheader("💰 Booking Summary")

        st.write("Selected Seats:", selected_seats)
        st.write("Number of Seats:", len(selected_seats))
        st.write("Total Fare:", f"₹{total_fare}")

        if st.button("🎫 Confirm Booking", use_container_width=True):

            if not passenger_name.strip():

                st.warning("Please enter passenger name.")

            elif not selected_seats:

                st.warning("Please select at least one seat.")

            else:

                latest_booked = get_booked_seats(bus, travel_date)

                if any(seat in latest_booked for seat in selected_seats):

                    st.error("One or more seats are already booked.")

                else:

                    booking = {
                        "booking_id": "RM" + uuid.uuid4().hex[:8].upper(),
                        "passenger_name": passenger_name.strip(),
                        "age": int(age),
                        "travel_date": str(travel_date),
                        "bus_name": bus["bus_name"],
                        "source": bus["source"],
                        "destination": bus["destination"],
                        "departure": bus["departure"],
                        "seat_numbers": selected_seats,
                        "seats": len(selected_seats),
                        "fare": total_fare
                    }

                    bookings = load_bookings()
                    bookings.append(booking)
                    save_bookings(bookings)

                    st.success("🎉 Booking Successful!")

                    st.write("Booking ID:", booking["booking_id"])

                    st.download_button(
                        "⬇️ Download E-Ticket",
                        data=generate_ticket(booking),
                        file_name=f"{booking['booking_id']}.txt",
                        mime="text/plain"
                    )

                    

# ==========================================
# TAB 2: MY BOOKINGS
# ==========================================

with tab2:

    st.header("🎫 My Bookings")

    bookings = load_bookings()

    if not bookings:

        st.info("No bookings found.")

    else:

        for booking in reversed(bookings):

            with st.expander(
                f"{booking.get('passenger_name', 'Passenger')} "
                f"- {booking.get('booking_id', 'N/A')}"
            ):

                st.write("**Booking ID:**", booking.get("booking_id", "N/A"))
                st.write("**Passenger:**", booking.get("passenger_name", "N/A"))
                st.write("**From:**", booking.get("source", "N/A"))
                st.write("**To:**", booking.get("destination", "N/A"))
                st.write("**Bus:**", booking.get("bus_name", "N/A"))
                st.write("**Departure:**", booking.get("departure", "N/A"))
                st.write("**Travel Date:**", booking.get("travel_date", "N/A"))
                st.write("**Seats:**", booking.get("seat_numbers", []))
                st.write("**Total Fare:**", f"₹{booking.get('fare', 0)}")

                st.download_button(
                    "⬇️ Download Ticket",
                    data=generate_ticket(booking),
                    file_name=f"{booking.get('booking_id', 'ticket')}.txt",
                    mime="text/plain",
                    key=f"download_{booking.get('booking_id', uuid.uuid4().hex)}"
                )

# ==========================================
# TAB 3: BUS BOARD SCANNER
# ==========================================

with tab3:

    st.header("📷 Bus Board Scanner")

    st.write(
        "Upload a bus timetable image. "
        "Gemini Vision will extract visible information."
    )

    uploaded_image = st.file_uploader(
        "Upload Bus Board Image",
        type=["png", "jpg", "jpeg"]
    )

    if uploaded_image is not None:

        st.image(
            uploaded_image,
            caption="Uploaded Bus Board",
            use_container_width=True
        )

        if st.button("🔍 Scan Bus Board", use_container_width=True):

            with st.spinner("Gemini AI is scanning the board..."):

                try:

                    uploaded_image.seek(0)

                    result = extract_bus_board(uploaded_image)

                    if not isinstance(result, dict):
                        raise ValueError("Unexpected OCR response.")

                    st.session_state.ocr_result = result

                except Exception as e:

                    st.session_state.ocr_result = {
                        "buses": [],
                        "warnings": [str(e)]
                    }

    if st.session_state.ocr_result is not None:

        result = st.session_state.ocr_result
        buses = result.get("buses", [])

        st.divider()

        st.subheader("📋 Extracted Information")

        if buses:

            st.metric("Total Entries Extracted", len(buses))

            search_destination = st.text_input(
                "🔎 Search Destination",
                placeholder="Example: Ernakulam"
            )

            filtered_buses = [
                bus for bus in buses
                if search_destination.lower()
                in str(bus.get("destination") or "").lower()
            ]

            st.write(
                f"Showing {len(filtered_buses)} "
                f"of {len(buses)} entries"
            )

            for index, bus in enumerate(filtered_buses, start=1):

                with st.expander(
                    f"Entry {index} - "
                    f"{bus.get('destination') or 'Unknown destination'}"
                ):

                    col1, col2 = st.columns(2)

                    col1.write(
                        "**Bus Number:** "
                        + str(bus.get("bus_number") or "Not readable")
                    )

                    col2.write(
                        "**Destination:** "
                        + str(bus.get("destination") or "Not readable")
                    )

                    col1.write(
                        "**Platform:** "
                        + str(bus.get("platform") or "Not readable")
                    )

                    col2.write(
                        "**Departure:** "
                        + str(bus.get("departure_time") or "Not readable")
                    )

            csv_buffer = io.StringIO()

            fieldnames = [
                "bus_number",
                "destination",
                "platform",
                "departure_time"
            ]

            writer = csv.DictWriter(
                csv_buffer,
                fieldnames=fieldnames
            )

            writer.writeheader()

            for bus in buses:

                writer.writerow({
                    field: bus.get(field)
                    for field in fieldnames
                })

            st.download_button(
                "⬇️ Download Complete Timetable (CSV)",
                data=csv_buffer.getvalue(),
                file_name="routemate_timetable.csv",
                mime="text/csv"
            )

        else:

            st.warning("No bus information could be extracted.")

        warnings = result.get("warnings", [])

        if warnings:

            st.subheader("⚠️ Warnings")

            for warning in warnings:
                st.warning(warning)

# ==========================================
# TAB 4: SMART GUIDANCE + VOICE SCRIPT
# ==========================================

with tab4:

    st.header("🧭 Smart Bus Guidance")

    st.write(
        "Find buses using information extracted "
        "from your uploaded timetable."
    )

    st.info(
        "First scan a timetable in the Bus Board Scanner tab. "
        "Then search for your destination here."
    )

    guidance_destination = st.text_input(
        "Where do you want to go?",
        placeholder="Example: Karur, Dindigul, Yercaud",
        key="guidance_destination"
    )

    if st.button(
        "🔎 Find Buses in Timetable",
        use_container_width=True
    ):

        ocr_data = st.session_state.get("ocr_result")

        st.session_state.pop("guidance_matches", None)

        if not guidance_destination.strip():

            st.warning("Please enter a destination.")

        elif not ocr_data:

            st.warning("Please scan a bus timetable first.")

        else:

            extracted_buses = ocr_data.get("buses", [])

            query = guidance_destination.strip().lower()

            matches = []

            for bus in extracted_buses:

                destination = str(
                    bus.get("destination") or ""
                ).lower()

                if query in destination:
                    matches.append(bus)

            st.session_state.guidance_matches = matches

    matches = st.session_state.get("guidance_matches")

    if matches is not None:

        if matches:

            st.success(
                f"Found {len(matches)} matching timetable entries!"
            )

            def time_key(bus):

                value = str(bus.get("departure_time") or "")

                try:
                    hour, minute = value.split(":")
                    return int(hour) * 60 + int(minute)

                except (ValueError, TypeError):
                    return 9999

            matches = sorted(matches, key=time_key)

            for index, bus in enumerate(matches, start=1):

                with st.container(border=True):

                    st.subheader(f"🚌 Bus Entry {index}")

                    col1, col2 = st.columns(2)

                    col1.write(
                        "**Destination:** "
                        + str(bus.get("destination") or "Not Available")
                    )

                    col2.write(
                        "**Bus Number:** "
                        + str(bus.get("bus_number") or "Not Available")
                    )

                    col1.write(
                        "**Departure Time:** "
                        + str(bus.get("departure_time") or "Not Available")
                    )

                    col2.write(
                        "**Platform:** "
                        + str(bus.get("platform") or "Not Available")
                    )

            # VOICE GUIDANCE SCRIPT

            st.divider()

            st.subheader("🔊 Voice Guidance")

            voice_language = st.selectbox(
                "Choose announcement language",
                ["English", "Hindi", "Telugu"],
                key="guidance_voice_language"
            )

            voice_script = create_voice_script(
                matches[:5],
                voice_language
            )

            st.write("Announcement preview:")

            st.info(voice_script)

            # Remove previously generated audio if the announcement changed.
            if st.session_state.voice_audio_script != voice_script:
                st.session_state.voice_audio = None
                st.session_state.voice_audio_script = voice_script

            if st.button("🔊 Generate Voice Announcement", use_container_width=True):
                try:
                    with st.spinner("Generating voice announcement..."):
                        st.session_state.voice_audio = generate_voice_audio(
                            voice_script,
                            voice_language
                        )
                    st.success("Voice announcement generated successfully!")
                except Exception as e:
                    st.session_state.voice_audio = None
                    st.error(
                        "Could not generate audio. Check your internet connection "
                        f"and try again. Details: {e}"
                    )

            if st.session_state.voice_audio:
                st.audio(st.session_state.voice_audio, format="audio/mp3")
                st.download_button(
                    "⬇️ Download Voice Announcement (MP3)",
                    data=st.session_state.voice_audio,
                    file_name="routemate_voice_guidance.mp3",
                    mime="audio/mpeg"
                )

            st.download_button(
                "⬇️ Download Voice Announcement Script",
                data=voice_script,
                file_name="routemate_voice_guidance.txt",
                mime="text/plain"
            )

        else:

            st.warning(
                f"No matching destination found for "
                f"{guidance_destination} in the uploaded timetable."
            )

            st.info(
                "Try another destination or upload a clearer timetable."
            )

# ==========================================
# FOOTER
# ==========================================

st.divider()

st.caption(
    "RouteMate AI | Smart City Hackathon Project"
)
