
/* ==========================================
   ROUTEMATE AI - MAIN JAVASCRIPT
   ========================================== */

/* ---------- COMMON FUNCTIONS ---------- */

const toast = document.getElementById("toast");

function showMessage(message) {
    if (!toast) {
        console.log(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

function getStoredData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

/* ---------- ACCESSIBILITY STYLES ---------- */

const accessibilityStyle = document.createElement("style");

accessibilityStyle.textContent = `
    body.large-text {
        font-size: 120% !important;
    }

    body.large-text p,
    body.large-text a,
    body.large-text button,
    body.large-text label,
    body.large-text input,
    body.large-text select,
    body.large-text span {
        font-size: 1.1em;
    }

    body.high-contrast {
        background: #ffffff !important;
        color: #000000 !important;
    }

    body.high-contrast p,
    body.high-contrast h1,
    body.high-contrast h2,
    body.high-contrast h3,
    body.high-contrast strong,
    body.high-contrast label,
    body.high-contrast a {
        color: #000000 !important;
    }

    body.high-contrast button {
        border: 2px solid #000000 !important;
    }

    body.reduced-motion *,
    body.reduced-motion *::before,
    body.reduced-motion *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
    }
`;

document.head.appendChild(accessibilityStyle);

/* ---------- ACCESSIBILITY SETTINGS ---------- */

(function () {
    const largeText = document.getElementById("largeText");
    const highContrast = document.getElementById("highContrast");
    const voiceAssist = document.getElementById("voiceAssist");
    const reducedMotion = document.getElementById("reducedMotion");
    const accessLanguage = document.getElementById("accessLanguage");

    const saveButton = document.getElementById("saveAccessSettings");
    const resetButton = document.getElementById("resetAccessSettings");
    const accessStatus = document.getElementById("accessStatus");

    const storageKey = "routeMateAccessibility";

    function applySettings(settings) {
        document.body.classList.toggle("large-text", !!settings.largeText);
        document.body.classList.toggle("high-contrast", !!settings.highContrast);
        document.body.classList.toggle("reduced-motion", !!settings.reducedMotion);

        document.documentElement.lang = settings.language || "en";
    }

    function loadSettings() {
        const settings = getStoredData(storageKey, {
            largeText: false,
            highContrast: false,
            voiceAssist: false,
            reducedMotion: false,
            language: "en"
        });

        if (largeText) largeText.checked = !!settings.largeText;
        if (highContrast) highContrast.checked = !!settings.highContrast;
        if (voiceAssist) voiceAssist.checked = !!settings.voiceAssist;
        if (reducedMotion) reducedMotion.checked = !!settings.reducedMotion;

        if (accessLanguage) {
            accessLanguage.value = settings.language || "en";
        }

        applySettings(settings);
    }

    // Apply saved settings on every page
    loadSettings();

    // Save accessibility preferences
    if (saveButton) {
        saveButton.addEventListener("click", function () {
            const preferences = {
                largeText: largeText ? largeText.checked : false,
                highContrast: highContrast ? highContrast.checked : false,
                voiceAssist: voiceAssist ? voiceAssist.checked : false,
                reducedMotion: reducedMotion ? reducedMotion.checked : false,
                language: accessLanguage ? accessLanguage.value : "en"
            };

            localStorage.setItem(storageKey, JSON.stringify(preferences));

            applySettings(preferences);

            if (accessStatus) {
                accessStatus.textContent = "Your preferences have been saved successfully!";
            }

            showMessage("Accessibility preferences saved!");
        });
    }

    // Reset accessibility preferences
    if (resetButton) {
        resetButton.addEventListener("click", function () {
            const defaultSettings = {
                largeText: false,
                highContrast: false,
                voiceAssist: false,
                reducedMotion: false,
                language: "en"
            };

            localStorage.setItem(storageKey, JSON.stringify(defaultSettings));

            loadSettings();

            if (accessStatus) {
                accessStatus.textContent = "Settings have been reset to default.";
            }

            showMessage("Accessibility settings reset!");
        });
    }
})();

/* ---------- HOME PAGE SEARCH ---------- */

const homeDestination = document.getElementById("homeDestination");
const homeSearchBtn = document.getElementById("homeSearchBtn");

if (homeSearchBtn && homeDestination) {
    homeSearchBtn.addEventListener("click", function () {
        const place = homeDestination.value.trim();

        if (!place) {
            showMessage("Please enter your destination!");
            return;
        }

        window.location.href =
            "bus-results.html?q=" + encodeURIComponent(place);
    });
}

// Home page action buttons
document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", function () {
        showMessage("Opening " + button.dataset.page);
    });
});

/* ---------- DESTINATION PAGE ---------- */

const destinationInput = document.getElementById("destinationInput");
const popularCards = document.querySelectorAll(".destination-card");
const searchBuses = document.getElementById("searchBuses");
const clearSearch = document.getElementById("clearSearch");
const recentSearches = document.getElementById("recentSearches");

// Read destination from URL
if (destinationInput) {
    const params = new URLSearchParams(window.location.search);
    destinationInput.value = params.get("q") || "";
}

// Popular destinations
popularCards.forEach(card => {
    card.addEventListener("click", function () {
        if (destinationInput) {
            destinationInput.value = card.dataset.destination || "";
        }
    });
});

// Clear destination
if (clearSearch && destinationInput) {
    clearSearch.addEventListener("click", function () {
        destinationInput.value = "";
        destinationInput.focus();
    });
}

// Recent searches
function displayRecentSearches() {
    if (!recentSearches) return;

    const searches = getStoredData("routeMateRecent", []);

    recentSearches.innerHTML = "";

    if (searches.length === 0) {
        recentSearches.innerHTML =
            '<p class="empty-message">Your recent searches will appear here.</p>';
        return;
    }

    searches.forEach(place => {
        const item = document.createElement("div");
        item.className = "recent-item";
        item.textContent = "🕘 " + place;

        item.addEventListener("click", function () {
            if (destinationInput) {
                destinationInput.value = place;
            }
        });

        recentSearches.appendChild(item);
    });
}

displayRecentSearches();

// Search buses
if (searchBuses && destinationInput) {
    searchBuses.addEventListener("click", function () {
        const place = destinationInput.value.trim();

        if (!place) {
            showMessage("Please select a destination!");
            return;
        }

        let searches = getStoredData("routeMateRecent", []);

        searches = [
            place,
            ...searches.filter(item => item !== place)
        ].slice(0, 5);

        localStorage.setItem("routeMateRecent", JSON.stringify(searches));

        showMessage("Destination selected: " + place);

        setTimeout(() => {
            window.location.href =
                "bus-results.html?q=" + encodeURIComponent(place);
        }, 700);
    });
}

// Voice destination search
const voiceSearch = document.getElementById("voiceSearch");

if (voiceSearch) {
    voiceSearch.addEventListener("click", function () {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            showMessage("Voice recognition is not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";

        recognition.onstart = function () {
            showMessage("Listening... Speak your destination.");
        };

        recognition.onresult = function (event) {
            if (destinationInput) {
                destinationInput.value = event.results[0][0].transcript;
            }
        };

        recognition.onerror = function () {
            showMessage("Voice recognition failed. Please try again.");
        };

        recognition.start();
    });
}

/* ---------- BUS RESULTS PAGE ---------- */

const resultTitle = document.getElementById("resultTitle");

if (resultTitle) {
    const params = new URLSearchParams(window.location.search);
    const destination = params.get("q") || "your destination";

    resultTitle.textContent = "Available buses for " + destination;
}

// Static route buttons
document.querySelectorAll(".route-btn").forEach(button => {
    button.addEventListener("click", function () {
        const platform = button.dataset.platform || "4";

        window.location.href =
            "navigation.html?platform=" + encodeURIComponent(platform);
    });
});

/* ---------- PLATFORM NAVIGATION ---------- */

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
    startNavigation.addEventListener("click", function () {
        showMessage("Navigation started! Follow the sample directions.");
    });
}

const voiceGuidance = document.getElementById("voiceGuidance");

if (voiceGuidance) {
    voiceGuidance.addEventListener("click", function () {
        const platform = platformNumber
            ? platformNumber.textContent
            : "Your platform";

        const text = platform +
            ". Please follow the displayed sample directions.";

        if ("speechSynthesis" in window) {
            speechSynthesis.cancel();
            speechSynthesis.speak(new SpeechSynthesisUtterance(text));
        } else {
            showMessage("Voice guidance is not supported.");
        }
    });
}

/* ---------- OLD VOICE ASSISTANT SUPPORT ---------- */

const micButton = document.getElementById("micButton");
const voiceStatus = document.getElementById("voiceStatus");
const recognizedText = document.getElementById("recognizedText");
const assistantResponse = document.getElementById("assistantResponse");
const voiceTextInput = document.getElementById("voiceTextInput");
const sendVoiceText = document.getElementById("sendVoiceText");
const stopSpeaking = document.getElementById("stopSpeaking");

function respondToUser(message) {
    if (recognizedText) {
        recognizedText.textContent = message;
    }

    const reply = "I understood your request: " + message +
        ". Gemini AI integration will provide smart travel assistance.";

    if (assistantResponse) {
        assistantResponse.textContent = reply;
    }

    if ("speechSynthesis" in window) {
        speechSynthesis.cancel();
        speechSynthesis.speak(new SpeechSynthesisUtterance(reply));
    }
}

if (micButton) {
    micButton.addEventListener("click", function () {
        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            showMessage("Voice recognition is not supported.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";

        if (voiceStatus) {
            voiceStatus.textContent = "Listening...";
        }

        recognition.onresult = function (event) {
            const message = event.results[0][0].transcript;

            if (voiceStatus) {
                voiceStatus.textContent = "Speech recognized!";
            }

            respondToUser(message);
        };

        recognition.onerror = function () {
            if (voiceStatus) {
                voiceStatus.textContent = "Please try speaking again.";
            }
        };

        recognition.start();
    });
}

if (sendVoiceText && voiceTextInput) {
    sendVoiceText.addEventListener("click", function () {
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
    stopSpeaking.addEventListener("click", function () {
        if ("speechSynthesis" in window) {
            speechSynthesis.cancel();
        }

        showMessage("Voice stopped.");
    });
}

/* ---------- BUS BOARD SCANNER ---------- */

const boardImage = document.getElementById("boardImage");
const imagePreview = document.getElementById("imagePreview");

const scanBoard =
    document.getElementById("scanBoard") ||
    document.getElementById("scanBoardBtn");

const scanResult =
    document.getElementById("scanResult") ||
    document.getElementById("scanNote");

const confirmScan = document.getElementById("confirmScan");

let selectedImage = false;

// Upload and preview image
if (boardImage) {
    boardImage.addEventListener("change", function () {
        const file = boardImage.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            showMessage("Please select an image file.");
            boardImage.value = "";
            return;
        }

        if (imagePreview) {
            imagePreview.src = URL.createObjectURL(file);
            imagePreview.style.display = "block";
        }

        const previewContainer =
            document.getElementById("imagePreviewContainer");

        if (previewContainer) {
            previewContainer.style.display = "block";
        }

        selectedImage = true;

        showMessage("Image uploaded successfully!");
    });
}

// Scan uploaded image (demo until Gemini Vision is connected)
if (scanBoard) {
    scanBoard.addEventListener("click", function () {
        if (!selectedImage) {
            showMessage("Please upload a bus board image first.");
            return;
        }

        if (scanResult) {
            scanResult.textContent =
                "Image uploaded successfully. Gemini Vision integration is required to extract actual bus details.";
        }

        showMessage("Image ready for AI scanning!");
    });
}

if (confirmScan) {
    confirmScan.addEventListener("click", function () {
        showMessage("No verified bus information to confirm yet.");
    });
}

/* ---------- I'M LOST MODE ---------- */

const lostVoice = document.getElementById("lostVoice");
const lostScan = document.getElementById("lostScan");
const lostSearch = document.getElementById("lostSearch");

if (lostVoice) {
    lostVoice.addEventListener("click", function () {
        window.location.href = "voice.html";
    });
}

if (lostScan) {
    lostScan.addEventListener("click", function () {
        window.location.href = "scanner.html";
    });
}

if (lostSearch) {
    lostSearch.addEventListener("click", function () {
        window.location.href = "destination.html";
    });
}

/* ---------- ADMIN DASHBOARD ---------- */

(function () {
    const busForm = document.getElementById("busForm");
    const alertForm = document.getElementById("alertForm");

    if (!busForm || !alertForm) return;

    const busTable = document.getElementById("busTableBody");
    const totalBuses = document.getElementById("totalBuses");
    const totalAlerts = document.getElementById("totalAlerts");
    const adminAlerts = document.getElementById("adminAlerts");

    const defaultBuses = [
        {
            name: "Demo Bus 101",
            destination: "Airport",
            time: "09:00 AM",
            platform: "1"
        },
        {
            name: "Demo Bus 202",
            destination: "Warangal",
            time: "10:30 AM",
            platform: "2"
        },
        {
            name: "Demo Bus 303",
            destination: "Vijayawada",
            time: "11:15 AM",
            platform: "3"
        }
    ];

    let buses = getStoredData("routemate_buses", defaultBuses);
    let alerts = getStoredData("routemate_alerts", []);

    function saveData() {
        localStorage.setItem("routemate_buses", JSON.stringify(buses));
        localStorage.setItem("routemate_alerts", JSON.stringify(alerts));
    }

    function renderBuses() {
        if (!busTable) return;

        busTable.innerHTML = "";

        buses.forEach(function (bus, index) {
            const row = document.createElement("tr");

            [bus.name, bus.destination, bus.time, bus.platform].forEach(value => {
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
                showMessage("Bus deleted successfully!");
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);
            busTable.appendChild(row);
        });

        if (totalBuses) {
            totalBuses.textContent = buses.length;
        }
    }

    function renderAlerts() {
        if (!adminAlerts) return;

        adminAlerts.innerHTML = "";

        alerts.forEach(function (message) {
            const item = document.createElement("div");
            item.className = "admin-alert-item";
            item.textContent = "📢 " + message;
            adminAlerts.appendChild(item);
        });

        if (totalAlerts) {
            totalAlerts.textContent = alerts.length;
        }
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
            showMessage("Please fill in all bus details.");
            return;
        }

        buses.push(newBus);

        saveData();
        renderBuses();
        busForm.reset();

        showMessage("Bus added successfully!");
    });

    alertForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const alertInput = document.getElementById("alertMessage");
        const message = alertInput ? alertInput.value.trim() : "";

        if (!message) {
            showMessage("Please enter an alert message.");
            return;
        }

        alerts.unshift(message);

        saveData();
        renderAlerts();
        alertForm.reset();

        showMessage("Alert published successfully!");
    });

    renderBuses();
    renderAlerts();
})();

/* ---------- CONNECT ADMIN BUSES TO RESULTS ---------- */

(function () {
    const busList = document.querySelector(".bus-list");

    if (!busList) return;

    const savedBuses = localStorage.getItem("routemate_buses");

    // Keep sample cards if admin has not saved bus data
    if (!savedBuses) return;

    const buses = getStoredData("routemate_buses", []);
    const params = new URLSearchParams(window.location.search);

    const destination = (params.get("q") || "").trim().toLowerCase();

    const matchingBuses = buses.filter(bus =>
        String(bus.destination).toLowerCase().includes(destination)
    );

    busList.innerHTML = "";

    if (matchingBuses.length === 0) {
        busList.textContent = "No buses found for this destination.";
        return;
    }

    matchingBuses.forEach(function (bus) {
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
        button.type = "button";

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

/* ---------- SHOW ADMIN ALERTS ON HOME PAGE ---------- */

(function () {
    const alertContainer = document.getElementById("passengerAlerts");

    if (!alertContainer) return;

    const alerts = getStoredData("routemate_alerts", []);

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

/* ---------- STATION STAFF CONTACTS ---------- */

function toggleStationContacts() {
    const panel = document.getElementById("stationContacts");
    const button = document.getElementById("stationContactButton");

    if (!panel || !button) return;

    panel.hidden = !panel.hidden;

    button.textContent = panel.hidden
        ? "View Contact Details →"
        : "Hide Contact Details ↑";

    button.setAttribute("aria-expanded", String(!panel.hidden));
}
