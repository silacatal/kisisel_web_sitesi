const counters = document.querySelectorAll(".stat-number");

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const counter = entry.target;
            const target = Number(counter.dataset.target);
            const duration = 1500;
            const startTime = performance.now();

            function updateCounter(currentTime) {
                const progress = Math.min(
                    (currentTime - startTime) / duration,
                    1
                );

                counter.textContent = Math.floor(progress * target);

                if (progress < 1) {
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.textContent = target;
                }
            }

            requestAnimationFrame(updateCounter);
            observer.unobserve(counter);
        }
    });
}, { threshold: 0.5 });

counters.forEach(counter => observer.observe(counter));



// Zaman çizelgesi görünme animasyonu

const timelineCards = document.querySelectorAll(".timeline-card");
const timelineYears = document.querySelectorAll(".timeline-year-marker");

const timelineObserver = new IntersectionObserver((entries, observer) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("timeline-visible");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.15
});

timelineCards.forEach(card => {
    timelineObserver.observe(card);
});

timelineYears.forEach(year => {
    timelineObserver.observe(year);
});
