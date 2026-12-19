
import json
import uuid
import os
from datetime import datetime

from ai.destination import understand_destination
from ai.bus_search import search_buses

BOOKING_FILE = "bookings.json"

# Load bookings
def load_bookings():
    if not os.path.exists(BOOKING_FILE):
        return []

    try:
        with open(BOOKING_FILE, "r") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []

# Save bookings
def save_bookings(bookings):
    with open(BOOKING_FILE, "w") as file:
        json.dump(bookings, file, indent=4)

# Generate E-Ticket
def generate_ticket(booking):

    filename = booking["booking_id"] + ".txt"

    with open(filename, "w") as file:
        file.write("======= ROUTEMATE AI E-TICKET =======\n")
        file.write(f"Booking ID: {booking['booking_id']}\n")
        file.write(f"Passenger: {booking['passenger_name']}\n")
        file.write(f"Age: {booking['age']}\n")
        file.write(f"Bus: {booking['bus_name']}\n")
        file.write(f"From: {booking['source']}\n")
        file.write(f"To: {booking['destination']}\n")
        file.write(f"Travel Date: {booking['travel_date']}\n")
        file.write(f"Departure: {booking['departure']}\n")
        file.write(f"Seats: {booking['seats']}\n")
        file.write(f"Total Fare: Rs. {booking['fare']}\n")
        file.write("====================================\n")

    print("\nE-Ticket generated successfully!")
    print("Ticket file:", filename)

# Book a bus
def book_bus():

    source = input("Enter your starting city: ")
    request = input("Where do you want to go? ")

    result = understand_destination(request)

    if result.get("needs_clarification"):
        print(result["clarification_question"])
        return

    destination = result["destination"]

    buses = search_buses(source, destination)

    if not buses:
        print("No buses found.")
        return

    print("\n===== AVAILABLE BUSES =====")

    for bus in buses:
        print("\nBus:", bus["bus_name"])
        print("From:", bus["source"])
        print("To:", bus["destination"])
        print("Departure:", bus["departure"])
        print("Fare: Rs.", bus["fare"])
        print("--------------------------")

    choice = input("\nEnter bus name to select: ").strip()

    selected_bus = next(
        (bus for bus in buses
         if bus["bus_name"].lower() == choice.lower()),
        None
    )

    if not selected_bus:
        print("Invalid bus selection!")
        return

    print("\nBus selected successfully!")

    # Passenger details
    passenger_name = input("Enter passenger name: ").strip()

    if not passenger_name:
        print("Passenger name cannot be empty.")
        return

    try:
        age = int(input("Enter passenger age: "))
        seats = int(input("Enter number of seats: "))

        if age <= 0 or seats <= 0:
            print("Age and seats must be positive.")
            return

    except ValueError:
        print("Please enter valid numbers.")
        return

    travel_date = input(
        "Enter travel date (DD-MM-YYYY): "
    ).strip()

    try:
        date = datetime.strptime(travel_date, "%d-%m-%Y")

        if date.date() < datetime.today().date():
            print("Travel date cannot be in the past.")
            return

    except ValueError:
        print("Invalid date format.")
        return

    total_fare = selected_bus["fare"] * seats

    print("\n===== BOOKING SUMMARY =====")
    print("Passenger:", passenger_name)
    print("Age:", age)
    print("Travel Date:", travel_date)
    print("Seats:", seats)
    print("Bus:", selected_bus["bus_name"])
    print("Total Fare: Rs.", total_fare)

    confirm = input(
        "\nDo you want to confirm booking? (yes/no): "
    )

    if confirm.lower() == "yes":

        booking_id = "RM" + uuid.uuid4().hex[:8].upper()

        booking = {
            "booking_id": booking_id,
            "passenger_name": passenger_name,
            "age": age,
            "travel_date": travel_date,
            "seats": seats,
            "bus_name": selected_bus["bus_name"],
            "source": selected_bus["source"],
            "destination": selected_bus["destination"],
            "departure": selected_bus["departure"],
            "fare": total_fare
        }

        bookings = load_bookings()
        bookings.append(booking)
        save_bookings(bookings)

        print("\n===== BOOKING CONFIRMED =====")
        print("Booking ID:", booking_id)
        print("Passenger:", passenger_name)
        print("Bus:", selected_bus["bus_name"])
        print("From:", selected_bus["source"])
        print("To:", selected_bus["destination"])
        print("Travel Date:", travel_date)
        print("Departure:", selected_bus["departure"])
        print("Seats:", seats)
        print("Total Fare: Rs.", total_fare)

        # Generate ticket
        generate_ticket(booking)

        print("\nThank you for booking with RouteMate AI!")

    else:
        print("Booking cancelled.")

# View previous bookings
def view_bookings():

    bookings = load_bookings()

    if not bookings:
        print("\nNo previous bookings found.")
        return

    print("\n===== PREVIOUS BOOKINGS =====")

    for booking in bookings:

        print("\nBooking ID:", booking["booking_id"])
        print("Passenger:", booking.get("passenger_name", "N/A"))
        print("Age:", booking.get("age", "N/A"))
        print("Bus:", booking["bus_name"])
        print("From:", booking["source"])
        print("To:", booking["destination"])
        print("Travel Date:", booking.get("travel_date", "N/A"))
        print("Departure:", booking["departure"])
        print("Seats:", booking.get("seats", 1))
        print("Fare: Rs.", booking["fare"])
        print("--------------------------")

# Search booking
def search_booking():

    booking_id = input("Enter Booking ID: ").strip().upper()

    bookings = load_bookings()

    booking = next(
        (b for b in bookings
         if b["booking_id"].upper() == booking_id),
        None
    )

    if booking:

        print("\n===== BOOKING FOUND =====")
        print("Booking ID:", booking["booking_id"])
        print("Passenger:", booking.get("passenger_name", "N/A"))
        print("Bus:", booking["bus_name"])
        print("From:", booking["source"])
        print("To:", booking["destination"])
        print("Travel Date:", booking.get("travel_date", "N/A"))
        print("Departure:", booking["departure"])
        print("Seats:", booking.get("seats", 1))
        print("Fare: Rs.", booking["fare"])

    else:
        print("Booking ID not found.")

# Cancel booking
def cancel_booking():

    booking_id = input(
        "Enter Booking ID to cancel: "
    ).strip().upper()

    bookings = load_bookings()

    booking = next(
        (b for b in bookings
         if b["booking_id"].upper() == booking_id),
        None
    )

    if booking:

        print("\n===== BOOKING FOUND =====")
        print("Passenger:", booking.get("passenger_name", "N/A"))
        print("Bus:", booking["bus_name"])
        print("From:", booking["source"])
        print("To:", booking["destination"])
        print("Fare: Rs.", booking["fare"])

        confirm = input(
            "Confirm cancellation? (yes/no): "
        )

        if confirm.lower() == "yes":

            bookings.remove(booking)
            save_bookings(bookings)

            # Remove generated ticket
            filename = booking_id + ".txt"

            if os.path.exists(filename):
                os.remove(filename)

            print("\nBooking cancelled successfully!")

        else:
            print("Cancellation stopped.")

    else:
        print("Booking ID not found.")

# Main menu
def run():

    while True:

        print("\n====== ROUTEMATE AI ======")
        print("1. Book a Bus")
        print("2. View Previous Bookings")
        print("3. Search Booking")
        print("4. Cancel Booking")
        print("5. Exit")

        choice = input("\nEnter your choice: ")

        if choice == "1":
            book_bus()

        elif choice == "2":
            view_bookings()

        elif choice == "3":
            search_booking()

        elif choice == "4":
            cancel_booking()

        elif choice == "5":
            print("\nThank you for using RouteMate AI!")
            break

        else:
            print("Invalid choice! Please try again.")

if __name__ == "__main__":
    run()