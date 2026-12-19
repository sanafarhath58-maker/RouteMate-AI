
document.addEventListener("DOMContentLoaded", function () {

    const input = document.getElementById("voiceInput");
    const sendButton = document.getElementById("sendMessage");
    const micButton = document.getElementById("micButton");
    const stopButton = document.getElementById("stopSpeech");
    const userMessage = document.getElementById("userSpeech");
    const assistantReply = document.getElementById("assistantReply");

    let recognition = null;

    function replyToUser(message) {
        const text = message.toLowerCase();

        if (text.includes("airport")) {
            return "You are looking for Airport. Please use Destination Search to check available bus services and platform details.";
        }

        if (text.includes("secunderabad")) {
            return "You are looking for Secunderabad. Please search for Secunderabad in our bus services section.";
        }

        if (text.includes("platform")) {
            return "Please check your assigned platform in the Platform Navigation section. Always confirm with station staff.";
        }

        if (text.includes("bus")) {
            return "I can help you find bus services. Please enter your destination in the Destination Search page.";
        }

        if (text.includes("hello") || text.includes("hi")) {
            return "Hello! Welcome to RouteMate. Where would you like to travel today?";
        }

        return "Thank you for your question. Please use Destination Search to find bus services, or Platform Navigation for station guidance.";
    }

    function speak(text) {
        if (!("speechSynthesis" in window)) return;

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-IN";
        utterance.rate = 0.95;

        window.speechSynthesis.speak(utterance);
    }

    function sendMessage() {
        const message = input.value.trim();

        if (!message) {
            alert("Please type or speak your question first.");
            return;
        }

        userMessage.textContent = message;

        const response = replyToUser(message);
        assistantReply.textContent = response;

        input.value = "";
        speak(response);
    }

    sendButton.addEventListener("click", sendMessage);

    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            sendMessage();
        }
    });

    stopButton.addEventListener("click", function () {
        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    });

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = function () {
            micButton.textContent = "Listening...";
            micButton.disabled = true;
        };

        recognition.onresult = function (event) {
            const spokenText = event.results[0][0].transcript;
            input.value = spokenText;
            sendMessage();
        };

        recognition.onerror = function (event) {
            alert("Voice recognition error: " + event.error);
        };

        recognition.onend = function () {
            micButton.innerHTML = '<span>🎙</span> Start Voice';
            micButton.disabled = false;
        };

        micButton.addEventListener("click", function () {
            recognition.start();
        });

    } else {
        micButton.addEventListener("click", function () {
            alert("Voice recognition is not supported in this browser. Please try Microsoft Edge or Chrome.");
        });
    }

});
