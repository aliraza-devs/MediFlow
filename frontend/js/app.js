const menuToggle = document.getElementById("menuToggle");
const mobileMenuToggle = document.getElementById("mobileMenuToggle");

menuToggle.addEventListener("click", function () {
    if (window.innerWidth <= 767) {
        document.body.classList.remove("sidebar-open");
    } else {
        document.body.classList.toggle("sidebar-collapsed");
    }
});

mobileMenuToggle.addEventListener("click", function () {
    document.body.classList.toggle("sidebar-open");
});