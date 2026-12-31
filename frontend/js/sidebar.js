
document.addEventListener("DOMContentLoaded", async function () {
    const sidebarContainer = document.getElementById("sidebar-container");

    if (!sidebarContainer) return;

    try {
        const response = await fetch("components/sidebar.html");

        if (!response.ok) {
            throw new Error("Sidebar could not be loaded.");
        }

        const sidebarHTML = await response.text();

        sidebarContainer.innerHTML = sidebarHTML;

        // Highlight current page
        const currentPage = window.location.pathname.split("/").pop() || "index.html";

        const sidebarLinks = sidebarContainer.querySelectorAll(".sidebar-nav .nav-link");

        sidebarLinks.forEach(link => {
            const linkPage = link.getAttribute("href");

            if (linkPage === currentPage) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });

        // Initialize sidebar functionality
        if (typeof window.initializeSidebar === "function") {
            window.initializeSidebar();
        }

    } catch (error) {
        console.error("Sidebar loading error:", error);
    }
});
