
const toast = document.getElementById("toast");

function showMessage(message) {
    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// HOME PAGE
const homeDestination = document.getElementById("destination");
const homeSearchBtn = document.getElementById("searchBtn");

if (homeSearchBtn && homeDestination) {
    homeSearchBtn.addEventListener("click", () => {
        const place = homeDestination.value.trim();

        if (!place) {
            showMessage("Please enter your destination!");
            return;
        }

        window.location.href =
            "destination.html?q=" + encodeURIComponent(place);
    });
}

// HOME PAGE ACTIONS
document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
        showMessage("Opening " + button.dataset.page);
    });
});

// LANGUAGE
const language = document.getElementById("language");

if (language) {
    language.addEventListener("change", () => {
        showMessage("Language selected: " + language.value);
    });
}

// DESTINATION PAGE
const destinationInput =
    document.getElementById("destinationInput");

const popularCards =
    document.querySelectorAll(".destination-card");

const searchBuses =
    document.getElementById("searchBuses");

const clearSearch =
    document.getElementById("clearSearch");

const recentSearches =
    document.getElementById("recentSearches");

// Read destination from Home Page
if (destinationInput) {
    const params = new URLSearchParams(window.location.search);
    destinationInput.value = params.get("q") || "";
}

// Popular destination selection
popularCards.forEach(card => {
    card.addEventListener("click", () => {
        destinationInput.value = card.dataset.destination;
    });
});

// Clear search
if (clearSearch && destinationInput) {
    clearSearch.addEventListener("click", () => {
        destinationInput.value = "";
        destinationInput.focus();
    });
}

// Display recent searches
function displayRecentSearches() {
    if (!recentSearches) return;

    const searches = JSON.parse(
        localStorage.getItem("routeMateRecent") || "[]"
    );

    if (searches.length === 0) {
        recentSearches.innerHTML =
            '<p class="empty-message">Your recent searches will appear here.</p>';
        return;
    }

    recentSearches.innerHTML = "";

    searches.forEach(place => {
        const item = document.createElement("div");
        item.className = "recent-item";
        item.textContent = "🕘 " + place;

        item.addEventListener("click", () => {
            destinationInput.value = place;
        });

        recentSearches.appendChild(item);
    });
}

displayRecentSearches();

// Search buses
if (searchBuses) {
    searchBuses.addEventListener("click", () => {
        const place = destinationInput.value.trim();

        if (!place) {
            showMessage("Please select a destination!");
            return;
        }

        let searches = JSON.parse(
            localStorage.getItem("routeMateRecent") || "[]"
        );

        searches = [
            place,
            ...searches.filter(item => item !== place)
        ].slice(0, 5);

        localStorage.setItem(
            "routeMateRecent",
            JSON.stringify(searches)
        );

        showMessage("Destination selected: " + place);

        setTimeout(() => {
            window.location.href =
                "bus-results.html?q=" + encodeURIComponent(place);
        }, 1000);
    });
}

// Voice search
const voiceSearch = document.getElementById("voiceSearch");

if (voiceSearch) {
    voiceSearch.addEventListener("click", () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            showMessage("Voice recognition is not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.start();

        showMessage("Listening... Speak your destination.");

        recognition.onresult = (event) => {
            destinationInput.value =
                event.results[0][0].transcript;
        };

        recognition.onerror = () => {
            showMessage("Voice recognition failed. Please try again.");
        };
    });
}


// BUS RESULTS PAGE

const resultTitle = document.getElementById("resultTitle");

if (resultTitle) {
    const params = new URLSearchParams(window.location.search);
    const destination = params.get("q") || "your destination";

    resultTitle.textContent = "Available buses for " + destination;
}

// BUS ROUTE BUTTONS

document.querySelectorAll(".route-btn").forEach(button => {
    button.addEventListener("click", () => {
        const platform = button.dataset.platform;

        window.location.href =
            "navigation.html?platform=" + platform;
    });
});


// PLATFORM NAVIGATION PAGE

const platformNumber = document.getElementById("platformNumber");

if (platformNumber) {
    const params = new URLSearchParams(window.location.search);
    const platform = params.get("platform") || "4";

    platformNumber.textContent = "Platform " + platform;

    const mapPlatform = document.querySelector(".map-platform");
    if (mapPlatform) {
        mapPlatform.textContent = "🚌 Platform " + platform;
    }
}

const startNavigation = document.getElementById("startNavigation");

if (startNavigation) {
    startNavigation.addEventListener("click", () => {
        showMessage("Navigation started! Follow the sample directions.");
    });
}

const voiceGuidance = document.getElementById("voiceGuidance");

if (voiceGuidance) {
    voiceGuidance.addEventListener("click", () => {
        const text = platformNumber.textContent +
            ". Please follow the displayed sample directions.";

        if ("speechSynthesis" in window) {
            speechSynthesis.cancel();
            speechSynthesis.speak(new SpeechSynthesisUtterance(text));
        } else {
            showMessage("Voice guidance is not supported.");
        }
    });
}


// VOICE ASSISTANT

const micButton = document.getElementById("micButton");
const voiceStatus = document.getElementById("voiceStatus");
const recognizedText = document.getElementById("recognizedText");
const assistantResponse = document.getElementById("assistantResponse");
const voiceTextInput = document.getElementById("voiceTextInput");
const sendVoiceText = document.getElementById("sendVoiceText");
const stopSpeaking = document.getElementById("stopSpeaking");

function respondToUser(message) {
    recognizedText.textContent = message;

    assistantResponse.textContent =
        "I understood your request: " + message +
        ". AI bus matching will be connected with Gemini next.";

    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
        speechSynthesis.speak(
            new SpeechSynthesisUtterance(assistantResponse.textContent)
        );
    }
}

if (micButton) {
    micButton.addEventListener("click", () => {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            showMessage("Voice recognition is not supported.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";

        voiceStatus.textContent = "Listening...";

        recognition.onresult = (event) => {
            const message = event.results[0][0].transcript;
            voiceStatus.textContent = "Speech recognized!";
            respondToUser(message);
        };

        recognition.onerror = () => {
            voiceStatus.textContent = "Please try speaking again.";
        };

        recognition.onend = () => {
            if (voiceStatus.textContent === "Listening...") {
                voiceStatus.textContent = "Tap the microphone and speak.";
            }
        };

        recognition.start();
    });
}

if (sendVoiceText) {
    sendVoiceText.addEventListener("click", () => {
        const message = voiceTextInput.value.trim();

        if (!message) {
            showMessage("Please type something!");
            return;
        }

        respondToUser(message);
        voiceTextInput.value = "";
    });
}

if (stopSpeaking) {
    stopSpeaking.addEventListener("click", () => {
        if ("speechSynthesis" in window) {
            speechSynthesis.cancel();
        }
        showMessage("Voice stopped.");
    });
}


// BUS BOARD SCANNER

const boardImage = document.getElementById("boardImage");
const imagePreview = document.getElementById("imagePreview");
const scanBoard = document.getElementById("scanBoard");
const confirmScan = document.getElementById("confirmScan");

let selectedImage = false;

if (boardImage) {
    boardImage.addEventListener("change", () => {
        const file = boardImage.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showMessage("Please select an image file.");
            return;
        }

        imagePreview.src = URL.createObjectURL(file);
        imagePreview.style.display = "block";
        selectedImage = true;

        showMessage("Image uploaded successfully!");
    });
}

if (scanBoard) {
    scanBoard.addEventListener("click", () => {
        if (!selectedImage) {
            showMessage("Please upload a bus board image first.");
            return;
        }

        document.getElementById("scanNote").textContent =
            "Image ready. Gemini Vision integration is required to extract actual details.";

        showMessage("Image ready for AI scanning!");
    });
}

if (confirmScan) {
    confirmScan.addEventListener("click", () => {
        showMessage("No verified bus information to confirm yet.");
    });
}


// ACCESSIBILITY SETTINGS

const saveAccessibility =
    document.getElementById("saveAccessibility");

if (saveAccessibility) {

    const settings = [
        "largeText",
        "highContrast",
        "audioGuidance",
        "simpleMode"
    ];

    // Load saved preferences
    const saved = JSON.parse(
        localStorage.getItem("routeMateAccessibility") || "{}"
    );

    settings.forEach(id => {
        const control = document.getElementById(id);

        if (control) {
            control.checked = saved[id] || false;
        }
    });

    const preferredLanguage =
        document.getElementById("preferredLanguage");

    preferredLanguage.value = saved.language || "en";

    saveAccessibility.addEventListener("click", () => {

        const preferences = {
            language: preferredLanguage.value
        };

        settings.forEach(id => {
            preferences[id] =
                document.getElementById(id).checked;
        });

        localStorage.setItem(
            "routeMateAccessibility",
            JSON.stringify(preferences)
        );

        document.body.classList.toggle(
            "large-text", preferences.largeText
        );

        document.body.classList.toggle(
            "high-contrast", preferences.highContrast
        );

        document.body.classList.toggle(
            "simple-mode", preferences.simpleMode
        );

        showMessage("Accessibility preferences saved!");
    });
}


// I'M LOST MODE

const lostVoice = document.getElementById("lostVoice");
const lostScan = document.getElementById("lostScan");
const lostSearch = document.getElementById("lostSearch");

if (lostVoice) {
    lostVoice.addEventListener("click", () => {
        window.location.href = "voice.html";
    });
}

if (lostScan) {
    lostScan.addEventListener("click", () => {
        window.location.href = "scanner.html";
    });
}

if (lostSearch) {
    lostSearch.addEventListener("click", () => {
        window.location.href = "destination.html";
    });
}



/* ===== ROUTEMATE ADMIN DASHBOARD ===== */

(function () {
    const busForm = document.getElementById("busForm");
    const alertForm = document.getElementById("alertForm");

    // Run only on the Admin Dashboard
    if (!busForm || !alertForm) return;

    const busTable = document.getElementById("busTableBody");
    const totalBuses = document.getElementById("totalBuses");
    const totalAlerts = document.getElementById("totalAlerts");
    const adminAlerts = document.getElementById("adminAlerts");

    const defaultBuses = [
        { name: "Demo Bus 101", destination: "Airport", time: "09:00 AM", platform: "1" },
        { name: "Demo Bus 202", destination: "Warangal", time: "10:30 AM", platform: "2" },
        { name: "Demo Bus 303", destination: "Vijayawada", time: "11:15 AM", platform: "3" }
    ];

    let buses = JSON.parse(localStorage.getItem("routemate_buses")) || defaultBuses;
    let alerts = JSON.parse(localStorage.getItem("routemate_alerts")) || [];

    function saveData() {
        localStorage.setItem("routemate_buses", JSON.stringify(buses));
        localStorage.setItem("routemate_alerts", JSON.stringify(alerts));
    }

    function renderBuses() {
        busTable.innerHTML = "";

        buses.forEach(function (bus, index) {
            const row = document.createElement("tr");

            [bus.name, bus.destination, bus.time, bus.platform].forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.type = "button";
            deleteButton.style.cssText =
                "background:#b83232;color:white;border:0;padding:8px 12px;border-radius:6px;cursor:pointer;";

            deleteButton.addEventListener("click", function () {
                buses.splice(index, 1);
                saveData();
                renderBuses();
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);
            busTable.appendChild(row);
        });

        totalBuses.textContent = buses.length;
    }

    function renderAlerts() {
        adminAlerts.innerHTML = "";

        alerts.forEach(function (message) {
            const item = document.createElement("div");
            item.className = "admin-alert-item";
            item.textContent = "📢 " + message;
            adminAlerts.appendChild(item);
        });

        totalAlerts.textContent = alerts.length;
    }

    busForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const newBus = {
            name: document.getElementById("busName").value.trim(),
            destination: document.getElementById("busDestination").value.trim(),
            time: document.getElementById("busTime").value.trim(),
            platform: document.getElementById("busPlatform").value.trim()
        };

        if (Object.values(newBus).some(value => !value)) {
            alert("Please fill in all bus details.");
            return;
        }

        buses.push(newBus);
        saveData();
        renderBuses();
        busForm.reset();

        alert("Bus added successfully!");
    });

    alertForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const message = document.getElementById("alertMessage").value.trim();

        if (!message) return;

        alerts.unshift(message);
        saveData();
        renderAlerts();
        alertForm.reset();

        alert("Alert published successfully!");
    });

    renderBuses();
    renderAlerts();
})();


/* ===== CONNECT ADMIN BUSES TO PASSENGER RESULTS ===== */

(function () {
    const busList = document.querySelector(".bus-list");

    // Run only on Bus Results page
    if (!busList) return;

    const savedBuses = localStorage.getItem("routemate_buses");

    // Keep original sample cards if admin has not saved bus data
    if (!savedBuses) return;

    const buses = JSON.parse(savedBuses);
    const params = new URLSearchParams(window.location.search);
    const destination = (params.get("q") || "").trim().toLowerCase();

    const matchingBuses = buses.filter(bus =>
        bus.destination.toLowerCase().includes(destination)
    );

    busList.innerHTML = "";

    if (matchingBuses.length === 0) {
        busList.textContent = "No buses found for this destination.";
        return;
    }

    matchingBuses.forEach(bus => {
        const card = document.createElement("article");
        card.className = "bus-card";

        const icon = document.createElement("div");
        icon.className = "bus-icon";
        icon.textContent = "🚌";

        const info = document.createElement("div");
        info.className = "bus-info";

        const name = document.createElement("h3");
        name.textContent = bus.name;

        const platform = document.createElement("p");
        platform.textContent = "📍 Platform " + bus.platform;

        const time = document.createElement("p");
        time.textContent = "🕒 " + bus.time;

        const status = document.createElement("span");
        status.className = "bus-status";
        status.textContent = "● Demo Schedule";

        info.append(name, platform, time, status);

        const button = document.createElement("button");
        button.className = "route-btn";
        button.textContent = "View Route →";

        button.addEventListener("click", function () {
            window.location.href =
                "navigation.html?platform=" +
                encodeURIComponent(bus.platform);
        });

        card.append(icon, info, button);
        busList.appendChild(card);
    });

    const count = document.querySelector(".results-heading span");
    if (count) {
        count.textContent = matchingBuses.length + " buses found";
    }
})();


/* ===== SHOW ADMIN ALERTS ON HOME PAGE ===== */

(function () {
    const alertContainer = document.getElementById("passengerAlerts");

    if (!alertContainer) return;

    const alerts = JSON.parse(
        localStorage.getItem("routemate_alerts") || "[]"
    );

    alertContainer.innerHTML = "";

    if (alerts.length === 0) {
        alertContainer.textContent = "No new alerts at the moment.";
        return;
    }

    alerts.forEach(function (message) {
        const alertCard = document.createElement("div");
        alertCard.className = "admin-alert-item";
        alertCard.textContent = "📢 " + message;
        alertContainer.appendChild(alertCard);
    });
})();
