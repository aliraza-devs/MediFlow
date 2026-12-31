
// ==============================
// MediFlow Login
// ==============================

const API_BASE_URL = "http://localhost:5000/api";

// HTML Elements
const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");
const loginButtonText = document.getElementById("loginButtonText");

// Show / Hide Password
togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.innerHTML = isPassword
        ? '<i class="bi bi-eye-slash"></i>'
        : '<i class="bi bi-eye"></i>';

    togglePassword.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password"
    );
});

// Display Message
function showMessage(message, type = "danger") {
    loginMessage.textContent = message;
    loginMessage.className = `alert alert-${type}`;
}

// Login Form Submission
loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showMessage("Please enter your email and password.");
        return;
    }

    // Loading state
    loginButton.disabled = true;
    loginButtonText.textContent = "Signing In...";

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email,
                password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Login failed. Please try again.");
        }

        // Save authentication data for this browser session
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data.user));

        showMessage("Login successful! Redirecting...", "success");

        // Redirect to dashboard
        setTimeout(() => {
            window.location.href = "index.html";
        }, 1000);

    } catch (error) {
        showMessage(
            error.message === "Failed to fetch"
                ? "Unable to connect to server. Please check your backend."
                : error.message
        );

        loginButton.disabled = false;
        loginButtonText.textContent = "Sign In";
    }
});
