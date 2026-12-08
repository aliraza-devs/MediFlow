
// MediFlow AI Assistant

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");
const quickQuestions = document.querySelectorAll(".quick-question");


// Add message to chat
function addMessage(message, sender) {
    const messageWrapper = document.createElement("div");

    messageWrapper.className = `d-flex gap-2 mb-3 ${
        sender === "user" ? "justify-content-end" : ""
    }`;

    const messageBubble = document.createElement("div");

    messageBubble.className = sender === "user"
        ? "bg-primary text-white rounded p-3"
        : "bg-light rounded p-3";

    messageBubble.style.maxWidth = "80%";
    messageBubble.textContent = message;

    if (sender === "assistant") {
        const icon = document.createElement("div");
        icon.className = "rounded-circle bg-light p-2";
        icon.innerHTML = '<i class="bi bi-robot text-primary"></i>';

        messageWrapper.appendChild(icon);
        messageWrapper.appendChild(messageBubble);
    } else {
        messageWrapper.appendChild(messageBubble);
    }

    chatMessages.appendChild(messageWrapper);

    chatMessages.scrollTop = chatMessages.scrollHeight;
}


// Get chatbot response
function getAssistantResponse(question) {
    const text = question.toLowerCase().trim();

    if (
        text.includes("hello") ||
        text.includes("hi") ||
        text.includes("hey")
    ) {
        return "Hello! Welcome to MediFlow. How can I help you today?";
    }

    if (
        text.includes("timing") ||
        text.includes("opening hours") ||
        text.includes("working hours")
    ) {
        return "Hospital timings depend on the department and doctor's schedule. Please contact reception for the latest timings.";
    }

    if (
        text.includes("department") ||
        text.includes("specialties")
    ) {
        return "MediFlow includes departments such as Cardiology, Dermatology and Neurology. Please contact reception for more department information.";
    }

    if (
        text.includes("appointment") ||
        text.includes("book")
    ) {
        return "To book an appointment, open the Appointments section, select a patient, doctor, department, date and time, then submit the form.";
    }

    if (
        text.includes("token") ||
        text.includes("queue") ||
        text.includes("opd")
    ) {
        return "OPD tokens help manage patient turns. Open OPD & Queue to generate a token and check the queue status.";
    }

    if (
        text.includes("doctor") ||
        text.includes("physician")
    ) {
        return "You can visit the Doctors section to view the available doctors and their departments.";
    }

    if (
        text.includes("patient") ||
        text.includes("register")
    ) {
        return "You can register a patient through the Patients section by filling in the patient registration form.";
    }

    if (
        text.includes("thank")
    ) {
        return "You're welcome! Let me know if you need help with anything else.";
    }

    return "Sorry, I couldn't understand your question. You can ask me about hospital timings, departments, doctors, appointments or OPD tokens.";
}


// Send user message
function sendMessage(message) {
    const question = message.trim();

    if (!question) return;

    addMessage(question, "user");

    const response = getAssistantResponse(question);

    addMessage(response, "assistant");

    chatInput.value = "";
    chatInput.focus();
}


// Chat form submission
chatForm.addEventListener("submit", function (event) {
    event.preventDefault();

    sendMessage(chatInput.value);
});


// Quick question buttons
quickQuestions.forEach(button => {
    button.addEventListener("click", function () {
        const question = this.dataset.question;

        sendMessage(question);
    });
});
