// Theme Switcher functionality
const themeToggle = document.getElementById('themeToggle');
const lightTheme = document.getElementById('lightTheme');
const darkTheme = document.getElementById('darkTheme');

// Get saved theme preference from localStorage
const savedTheme = localStorage.getItem('theme') || 'light';

document.documentElement.setAttribute('data-theme', savedTheme);

// Update theme toggle button
function updateThemeToggle() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    themeToggle.innerHTML = currentTheme === 'light' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    
    // Update button states
    lightTheme.classList.toggle('bg-gray-200', currentTheme === 'light');
    darkTheme.classList.toggle('bg-gray-200', currentTheme === 'dark');
}

// Switch theme
function switchTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeToggle();
}

// Initialize theme toggle
updateThemeToggle();

// Add event listeners
themeToggle.addEventListener('click', switchTheme);
lightTheme.addEventListener('click', () => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
    updateThemeToggle();
});

darkTheme.addEventListener('click', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('theme', 'dark');
    updateThemeToggle();
});
