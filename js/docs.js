// Theme Toggle
function toggleTheme() {
    const html = document.documentElement;
    const theme = html.getAttribute('data-theme');
    const newTheme = theme === 'light' ? 'dark' : 'light';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

// Initialize theme based on user preference
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// Particle Effect
class ParticleEffect {
    constructor() {
        this.particleContainer = document.querySelector('.particle-container');
        this.createParticle = this.createParticle.bind(this);
    }

    createParticle() {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random position
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        
        // Random size
        const size = Math.random() * 4 + 2;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        
        // Random color
        particle.style.backgroundColor = `rgba(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255}, 0.2)`;
        particle.style.borderRadius = '50%';
        particle.style.position = 'absolute';
        particle.style.animation = 'particleFloat 12s infinite linear';
        
        this.particleContainer.appendChild(particle);
        
        setTimeout(() => {
            particle.remove();
        }, 12000);
    }

    start() {
        setInterval(this.createParticle, 100);
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize AOS
    AOS.init({
        duration: 800,
        once: true
    });

    // Initialize theme
    initializeTheme();
    
    // Initialize particle effect
    const particleEffect = new ParticleEffect();
    particleEffect.start();

    // Add theme toggle event listener
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
});


