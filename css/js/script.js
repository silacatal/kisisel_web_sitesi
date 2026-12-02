
/* NAVBAR SCROLL EFEKTİ */

const navbar = document.querySelector(".custom-navbar");

window.addEventListener("scroll", function () {

    if (window.scrollY > 40) {
        navbar.classList.add("scrolled");
    } else {
        navbar.classList.remove("scrolled");
    }

});


/* SAYFA İÇERİKLERİNİN GÖRÜNME ANİMASYONU */

const revealElements = document.querySelectorAll(".reveal");

const observer = new IntersectionObserver(function (entries) {

    entries.forEach(function (entry) {

        if (entry.isIntersecting) {

            entry.target.classList.add("show");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.12
});


revealElements.forEach(function (element) {
    observer.observe(element);
});


/* MOBİL MENÜ LİNKİNE TIKLANDIĞINDA MENÜYÜ KAPAT */

const menuLinks = document.querySelectorAll(".nav-link");
const mainMenu = document.querySelector("#mainMenu");

menuLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        if (window.innerWidth < 992) {

            const collapse = bootstrap.Collapse.getOrCreateInstance(mainMenu);

            collapse.hide();

        }

    });

});


/* OTOMATİK YIL */

document.querySelector("#currentYear").textContent =
    new Date().getFullYear();



document.addEventListener("DOMContentLoaded", () => {
    const transition = document.querySelector(".page-transition");

    if (!transition) return;

    document.querySelectorAll("a[href]").forEach(link => {
        link.addEventListener("click", event => {
            const url = new URL(link.href, window.location.href);

            if (
                url.origin !== window.location.origin ||
                url.pathname === window.location.pathname ||
                link.target === "_blank" ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }

            event.preventDefault();
            transition.classList.add("is-active");

            setTimeout(() => {
                window.location.href = url.href;
            }, 650);
        });
    });
});

    