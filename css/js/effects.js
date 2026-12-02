
document.addEventListener("DOMContentLoaded", () => {

    // Hareket azaltma tercihini kontrol et
    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return;

    // Bölümleri ve kartları sırayla görünür yap
    const revealElements = document.querySelectorAll(
        ".section-heading, .discovery-card, .research-card, .careermap-box, .about-highlight"
    );

    revealElements.forEach((element, index) => {
        element.classList.add("reveal-item");

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.15
        });

        observer.observe(element);
    });

    // Hero içindeki renkli küreler imleci hafifçe takip etsin
    const hero = document.querySelector(".hero-section");
    const blobs = document.querySelectorAll(".color-blob");

    if (hero && window.matchMedia("(pointer: fine)").matches) {
        hero.addEventListener("mousemove", (event) => {
            const rect = hero.getBoundingClientRect();

            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            blobs.forEach((blob, index) => {
                const strength = (index + 1) * 12;

                blob.style.translate =
                    `${x * strength}px ${y * strength}px`;
            });
        });

        hero.addEventListener("mouseleave", () => {
            blobs.forEach((blob) => {
                blob.style.translate = "0 0";
            });
        });
    }
});
