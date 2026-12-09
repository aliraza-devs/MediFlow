
// MediFlow Settings

const settingsForm = document.getElementById("settingsForm");

// Load saved settings
function loadSettings() {
    const savedSettings = JSON.parse(
        localStorage.getItem("mediFlowSettings")
    );

    if (!savedSettings) return;

    document.getElementById("adminName").value = savedSettings.adminName;
    document.getElementById("adminEmail").value = savedSettings.adminEmail;
    document.getElementById("adminPhone").value = savedSettings.adminPhone;

    document.getElementById("hospitalName").value = savedSettings.hospitalName;
    document.getElementById("hospitalPhone").value = savedSettings.hospitalPhone;
    document.getElementById("hospitalAddress").value = savedSettings.hospitalAddress;

    document.getElementById("emailNotifications").checked = savedSettings.emailNotifications;
    document.getElementById("appointmentNotifications").checked = savedSettings.appointmentNotifications;
    document.getElementById("queueNotifications").checked = savedSettings.queueNotifications;
}


// Save settings
settingsForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const settings = {
        adminName: document.getElementById("adminName").value.trim(),
        adminEmail: document.getElementById("adminEmail").value.trim(),
        adminPhone: document.getElementById("adminPhone").value.trim(),

        hospitalName: document.getElementById("hospitalName").value.trim(),
        hospitalPhone: document.getElementById("hospitalPhone").value.trim(),
        hospitalAddress: document.getElementById("hospitalAddress").value.trim(),

        emailNotifications: document.getElementById("emailNotifications").checked,
        appointmentNotifications: document.getElementById("appointmentNotifications").checked,
        queueNotifications: document.getElementById("queueNotifications").checked
    };

    localStorage.setItem("mediFlowSettings", JSON.stringify(settings));

    alert("Settings saved successfully!");
});


// Reset settings
settingsForm.addEventListener("reset", function () {
    localStorage.removeItem("mediFlowSettings");
});


// Load settings when page opens
loadSettings();
