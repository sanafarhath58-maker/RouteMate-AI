
# Supported demo bus routes

SUPPORTED_ROUTES = {
    "vijayawada",
    "warangal",
    "karimnagar",
    "tirupati",
    "bangalore",
    "chennai",
    "mumbai",
    "delhi",
    "airport"
}

def search_buses(source, destination):

    if not destination:
        return []

    destination_key = destination.strip().lower()

    # Reject unsupported destinations
    if destination_key not in SUPPORTED_ROUTES:
        return []

    buses = [
        {
            "bus_name": "Express",
            "source": source,
            "destination": destination,
            "departure": "09:00 AM",
            "fare": 250
        },
        {
            "bus_name": "Super Luxury",
            "source": source,
            "destination": destination,
            "departure": "11:00 AM",
            "fare": 350
        }
    ]

    return buses