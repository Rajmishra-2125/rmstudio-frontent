// Activity Feed functionality
const activityFeed = document.getElementById('activityFeed');
const activityFeedToggle = document.getElementById('activityFeedToggle');
const activityItems = document.getElementById('activityItems');

// Toggle Activity Feed visibility
activityFeedToggle.addEventListener('click', () => {
    activityFeed.classList.toggle('hidden');
});

// Add activity item
function addActivityItem(activity) {
    const item = document.createElement('div');
    item.className = 'p-2 rounded-lg bg-gray-100 dark:bg-gray-700';
    item.textContent = activity;
    activityItems.insertBefore(item, activityItems.firstChild);
    
    // Remove oldest item if we have more than 5
    if (activityItems.children.length > 5) {
        activityItems.removeChild(activityItems.lastChild);
    }
}

// Track various activities
document.addEventListener('DOMContentLoaded', () => {
    // Track login attempts
    document.getElementById('signinForm').addEventListener('submit', () => {
        addActivityItem('User attempted to sign in');
    });

    // Track account creation
    document.getElementById('createAccountForm').addEventListener('submit', () => {
        addActivityItem('New account created');
    });

    // Track password reset requests
    document.getElementById('forgotPasswordForm').addEventListener('submit', () => {
        addActivityItem('Password reset requested');
    });

    // Track search activities
    document.getElementById('searchInput').addEventListener('input', (e) => {
        const query = e.target.value.trim();
        if (query) {
            addActivityItem(`Search for "${query}"`);
        }
    });

    // Track theme changes
    document.getElementById('themeToggle').addEventListener('click', () => {
        addActivityItem('Theme changed');
    });
});
