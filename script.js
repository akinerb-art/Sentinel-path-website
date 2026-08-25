/* =========================================
   SENTINELPATH WEBSITE
   script.js
   ========================================= */


/* -----------------------------------------
   Smooth scrolling
----------------------------------------- */

document.querySelectorAll('a[href^="#"]').forEach(function (link) {

    link.addEventListener("click", function (event) {

        const targetId = this.getAttribute("href");

        if (!targetId || targetId === "#") {
            return;
        }

        const target = document.querySelector(targetId);

        if (target) {
            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    });
});


/* -----------------------------------------
   Guardian Route Demo
----------------------------------------- */

const phoneButton = document.querySelector(".phone-button");

if (phoneButton) {

    phoneButton.addEventListener("click", function () {

        phoneButton.textContent = "Route Analyzing...";

        phoneButton.disabled = true;

        setTimeout(function () {

            phoneButton.textContent = "✓ Safer Route Ready";

            phoneButton.style.background = "#70f2b0";

        }, 1200);

    });
}


/* -----------------------------------------
   Feature Card Interaction
----------------------------------------- */

const featureCards =
    document.querySelectorAll(".feature-card");

featureCards.forEach(function (card) {

    card.addEventListener("click", function () {

        card.classList.toggle("selected");

    });

});


/* -----------------------------------------
   Scroll Reveal
----------------------------------------- */

const revealElements =
    document.querySelectorAll(
        ".feature-card, .step, .roadmap-card, .demo-card"
    );


const observer =
    new IntersectionObserver(
        function (entries, observer) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        },
        {
            threshold: 0.15
        }
    );


revealElements.forEach(function (element) {

    element.classList.add("reveal");

    observer.observe(element);

});


/* -----------------------------------------
   Dynamic Copyright Year
----------------------------------------- */

const copyright =
    document.querySelector(".copyright");

if (copyright) {

    const currentYear =
        new Date().getFullYear();

    copyright.textContent =
        "© " +
        currentYear +
        " SentinelPath · Concept by Renika Blaton";

}


/* -----------------------------------------
   Console Confirmation
----------------------------------------- */

console.log(
    "SentinelPath website loaded successfully."
);