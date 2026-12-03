
/* ==========================================
   ANA SAYFA ANİMASYON KONTROLÜ
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* 1. SCROLL REVEAL */

    const revealGroups = [
        {
            selector: ".discovery-card",
            delay: 140
        },
        {
            selector: ".research-card",
            delay: 100
        },
        {
            selector: ".careermap-box",
            delay: 0
        },
        {
            selector: ".about-highlight",
            delay: 0
        },
        {
            selector: ".section-heading",
            delay: 0
        }
    ];

    revealGroups.forEach(group => {
        document.querySelectorAll(group.selector).forEach((element, index) => {
            element.classList.add("js-reveal");

            element.style.setProperty(
                "--reveal-delay",
                `${index * group.delay}ms`
            );
        });
    });

    const revealElements = document.querySelectorAll(".js-reveal");

    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealElements.forEach(element => {
            element.classList.add("is-visible");
        });
    } else {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15,
            rootMargin: "0px 0px -35px 0px"
        });

        revealElements.forEach(element => {
            revealObserver.observe(element);
        });
    }

    /* 2. SAYFA İLERLEME ÇİZGİSİ */

    if (!document.querySelector(".home-progress, .site-progress")) {
        const progress = document.createElement("div");
        progress.className = "home-progress";
        progress.setAttribute("aria-hidden", "true");

        const progressBar = document.createElement("div");
        progressBar.className = "home-progress-bar";

        progress.appendChild(progressBar);
        document.body.appendChild(progress);

        function updateProgress() {
            const scrollTop = window.scrollY;
            const scrollHeight =
                document.documentElement.scrollHeight - window.innerHeight;

            const percentage = scrollHeight > 0
                ? (scrollTop / scrollHeight) * 100
                : 0;

            progressBar.style.width = `${percentage}%`;
        }

        window.addEventListener("scroll", updateProgress, {
            passive: true
        });

        window.addEventListener("resize", updateProgress);

        updateProgress();
    }

});
