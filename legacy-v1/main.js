// Initialize Lucide icons
lucide.createIcons();

// Scroll Reveal Animation
const revealElements = document.querySelectorAll('.reveal');

const revealOnScroll = () => {
    const triggerBottom = window.innerHeight / 5 * 4;

    revealElements.forEach(el => {
        const elTop = el.getBoundingClientRect().top;

        if (elTop < triggerBottom) {
            el.classList.add('active');
        } else {
            // Optional: remove class to animate again on scroll up
            // el.classList.remove('active');
        }
    });
};

window.addEventListener('scroll', revealOnScroll);

// Initial check on load
document.addEventListener('DOMContentLoaded', () => {
    // Small delay to ensure smooth initial load
    setTimeout(revealOnScroll, 100);
});

// Header scroll effect
const header = document.querySelector('header');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.style.padding = '1rem 0';
        header.style.background = 'rgba(11, 15, 20, 0.95)';
        header.style.backdropFilter = 'blur(12px)';
    } else {
        header.style.padding = '1.5rem 0';
        header.style.background = 'var(--bg-primary)';
        header.style.backdropFilter = 'blur(12px)';
    }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
