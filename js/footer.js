// Footer Form Submission Handler
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Add your form submission logic here
        console.log('Form submitted:', new FormData(contactForm));
        // Show success message
        const successMessage = document.createElement('div');
        successMessage.className = 'text-green-500 text-center mt-4';
        successMessage.textContent = 'Thank you for your message!';
        contactForm.appendChild(successMessage);
        
        // Reset form
        contactForm.reset();
        
        // Remove success message after 3 seconds
        setTimeout(() => {
            successMessage.remove();
        }, 3000);
    });
}

// Footer Quick Links Toggle
const quickLinksToggle = document.querySelector('.quick-links-toggle');
const quickLinks = document.querySelector('.quick-links');

if (quickLinksToggle && quickLinks) {
    quickLinksToggle.addEventListener('click', () => {
        quickLinks.classList.toggle('hidden');
    });
}
