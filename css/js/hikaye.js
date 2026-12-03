
// Öykü kartlarını ekrana geldikçe görünür hâle getirir.

const storyCards = document.querySelectorAll(".story-card");

if ("IntersectionObserver" in window) {
    const cardObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15
    });

    storyCards.forEach((card) => {
        cardObserver.observe(card);
    });
} else {
    // Eski tarayıcılarda kartlar gizli kalmasın.
    storyCards.forEach((card) => {
        card.classList.add("visible");
    });
}
