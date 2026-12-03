
const book = document.getElementById("storybook");
const cover = document.getElementById("book-cover");
const openButton = document.getElementById("open-book");
const nextButton = document.getElementById("next-page");
const prevButton = document.getElementById("prev-page");
const turningPage = document.getElementById("turning-page");

const leftTitle = document.getElementById("left-title");
const leftText = document.getElementById("left-text");
const rightTitle = document.getElementById("right-title");
const rightText = document.getElementById("right-text");

const frontTitle = document.getElementById("front-title");
const frontText = document.getElementById("front-text");
const frontNumber = document.getElementById("front-number");

const pageIndicator = document.getElementById("page-indicator");

const stories = [
    {
        title: "Birinci Öykü",
        text: "Bu alana Aycan Hoca'nın ilk öyküsünden kısa bir tanıtım yazısı gelecek."
    },
    {
        title: "İkinci Öykü",
        text: "İkinci öykünün kısa tanıtımı burada yer alacak."
    },
    {
        title: "Üçüncü Öykü",
        text: "Üçüncü öykünün kısa tanıtımı burada yer alacak."
    },
    {
        title: "Dördüncü Öykü",
        text: "Dördüncü öykünün kısa tanıtımı burada yer alacak."
    }
];

let currentPage = 0;
let isOpen = false;
let isTurning = false;

function updateButtons() {
    prevButton.disabled = !isOpen || currentPage === 0 || isTurning;
    nextButton.disabled = !isOpen || currentPage >= stories.length - 1 || isTurning;

    pageIndicator.textContent = isOpen
        ? `${currentPage + 1} / ${stories.length}`
        : "Kapak";
}

function showPages() {
    const leftStory = stories[currentPage];
    const rightStory = stories[currentPage + 1];

    leftTitle.textContent = leftStory.title;
    leftText.textContent = leftStory.text;

    if (rightStory) {
        rightTitle.textContent = rightStory.title;
        rightText.textContent = rightStory.text;
    } else {
        rightTitle.textContent = "Son";
        rightText.textContent = "Bu yolculuğa eşlik ettiğiniz için teşekkürler.";
    }
}

openButton.addEventListener("click", () => {
    if (!isOpen) {
        isOpen = true;
        book.classList.add("open");
        cover.classList.add("open-cover");

        openButton.textContent = "Kitabı Kapat";
        currentPage = 0;

        showPages();
        updateButtons();
    } else {
        isOpen = false;
        book.classList.remove("open");
        cover.classList.remove("open-cover");

        openButton.textContent = "Kitabı Aç ✨";
        updateButtons();
    }
});

nextButton.addEventListener("click", () => {
    if (isTurning || currentPage >= stories.length - 1) return;

    isTurning = true;

    const nextStory = stories[currentPage + 1];

    frontTitle.textContent = nextStory.title;
    frontText.textContent = nextStory.text;
    frontNumber.textContent = String(currentPage + 3).padStart(2, "0");

    turningPage.classList.remove("turn");
    void turningPage.offsetWidth;
    turningPage.style.display = "block";

    requestAnimationFrame(() => {
        turningPage.classList.add("turn");
    });

    setTimeout(() => {
        currentPage++;
        showPages();

        turningPage.classList.remove("turn");
        turningPage.style.display = "none";

        isTurning = false;
        updateButtons();
    }, 1050);

    updateButtons();
});

prevButton.addEventListener("click", () => {
    if (isTurning || currentPage <= 0) return;

    currentPage--;
    showPages();
    updateButtons();
});

updateButtons();


const magicBookLink = document.querySelector(".magic-book-link");

if (magicBookLink) {
    magicBookLink.addEventListener("click", function (event) {
        // Dokunmatik cihazlarda ilk dokunuş kitabı açar.
        if (window.matchMedia("(hover: none)").matches &&
            !magicBookLink.classList.contains("book-opened")) {

            event.preventDefault();

            magicBookLink.classList.add("book-opened");

        }
        // İkinci dokunuşta normal bağlantı çalışır.
    });
}

