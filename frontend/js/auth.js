
// ===================================
// MediFlow - Authentication Manager
// ===================================

const API_BASE_URL = "http://localhost:5000/api";

// Get stored token
function getToken() {
    return sessionStorage.getItem("token");
}

// Get stored user
function getUser() {
    const user = sessionStorage.getItem("user");

    return user ? JSON.parse(user) : null;
}

// Check login status
function isLoggedIn() {
    return !!getToken() && !!getUser();
}

// Remove authentication data
function clearAuth() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
}

// Logout
function logout() {
    clearAuth();
    window.location.href = "login.html";
}

// API request with authentication
async function authFetch(endpoint, options = {}) {
    const token = getToken();

    const headers = {
        ...options.headers,
        "Authorization": `Bearer ${token}`
    };

    if (options.body && !(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401) {
        clearAuth();
        window.location.href = "login.html";
        throw new Error("Session expired. Please login again.");
    }

    return response;
}

// Verify token with backend
async function verifySession() {
    if (!isLoggedIn()) {
        return false;
    }

    try {
        const response = await authFetch("/auth/profile");

        if (!response.ok) {
            clearAuth();
            return false;
        }

        const profile = await response.json();

        // Update stored user information
        const currentUser = getUser();

        sessionStorage.setItem("user", JSON.stringify({
            ...currentUser,
            ...profile
        }));

        return true;

    } catch (error) {
        clearAuth();
        return false;
    }
}

// Protect a page from unauthorized access
async function requireAuth(allowedRoles = []) {
    const isValid = await verifySession();

    if (!isValid) {
        window.location.href = "login.html";
        return false;
    }

    const user = getUser();

    if (
        allowedRoles.length > 0 &&
        !allowedRoles.includes(user.role)
    ) {
        alert("You are not authorized to access this page.");
        window.location.href = "index.html";
        return false;
    }

    return true;
}
