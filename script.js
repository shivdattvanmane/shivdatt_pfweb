const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".nav-links a");

// Mobile hamburger menu toggle
if (menuToggle) {
    menuToggle.addEventListener("click", () => {
        const isOpen = document.body.classList.toggle("menu-open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
            document.body.classList.remove("menu-open");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    });
}

// Smooth scrolling & mobile menu close
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") {
            return;
        }
        const target = document.querySelector(href);
        if (!target) {
            return;
        }

        event.preventDefault();
        document.body.classList.remove("menu-open");
        if (menuToggle) {
            menuToggle.setAttribute("aria-expanded", "false");
        }
        target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
});

// Gentle fade-in on scroll
const revealElements = document.querySelectorAll(".reveal");
if (revealElements.length > 0 && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
        (entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
} else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
}

// Highlight active navigation link on scroll
const sections = document.querySelectorAll("main section[id]");
if (sections.length > 0 && navLinks.length > 0 && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }
                const id = entry.target.getAttribute("id");
                navLinks.forEach((link) => {
                    const isMatch = link.getAttribute("href") === `#${id}`;
                    link.classList.toggle("active", isMatch);
                });
            });
        },
        { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
}

// Contact form tab switcher
const formTabs = document.querySelectorAll(".form-tab");
const editorialForms = document.querySelectorAll(".editorial-form");

formTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        const targetPanel = tab.getAttribute("data-tab");

        formTabs.forEach((btn) => {
            const active = btn === tab;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-selected", String(active));
        });

        editorialForms.forEach((form) => {
            form.classList.toggle("is-active", form.getAttribute("data-panel") === targetPanel);
        });
    });
});

// Form submission handler (Vercel /api endpoints)
function sendForm(formId, url, msgId) {
    const form = document.getElementById(formId);
    const message = document.getElementById(msgId);

    if (!form || !message) {
        return;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        message.textContent = "Sending...";

        const formData = new FormData(form);
        const data = {};
        formData.forEach((value, key) => {
            data[key] = value;
        });

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });
            const resultText = await response.text();
            if (response.ok) {
                message.textContent = resultText;
                form.reset();
            } else {
                throw new Error(resultText || "Server error");
            }
        } catch (error) {
            message.textContent = error.message || "Unable to submit right now. Please try again later.";
        }
    });
}

sendForm("feedbackForm", "/api/feedback", "feedbackMsg");
sendForm("hrForm", "/api/hr_request", "hrMsg");
