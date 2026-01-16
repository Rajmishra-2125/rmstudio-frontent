// Rate Limiting Functions
function checkRateLimit() {
    const rateLimitKey = 'login_rate_limit';
    const rateLimitData = JSON.parse(localStorage.getItem(rateLimitKey) || '{}');
    const now = Date.now();

    // Check if rate limit is active
    if (rateLimitData.active && now < rateLimitData.expires) {
        const remainingTime = Math.ceil((rateLimitData.expires - now) / 1000);
        showError(`Too many attempts. Please wait ${remainingTime} seconds.`, 'rate-limit');
        return false;
    }
    return true;
}

function resetRateLimit() {
    const rateLimitKey = 'login_rate_limit';
    localStorage.removeItem(rateLimitKey);
}

// Security Functions
function checkAccountLock() {
    const lockKey = 'account_lock';
    const lockData = JSON.parse(localStorage.getItem(lockKey) || '{}');
    const now = Date.now();

    if (lockData.locked && now < lockData.expires) {
        const remainingTime = Math.ceil((lockData.expires - now) / 1000);
        showError(`Account locked. Please wait ${remainingTime} seconds.`, 'account-lock');
        return false;
    }
    return true;
}

function checkIPBan(ip) {
    const banKey = 'ip_ban_' + ip;
    const banData = JSON.parse(localStorage.getItem(banKey) || '{}');
    const now = Date.now();

    if (banData.banned && now < banData.expires) {
        showError('Your IP address has been temporarily banned.', 'ip-ban');
        return false;
    }
    return true;
}

function trackLoginAttempt(ip) {
    const attemptKey = 'login_attempts_' + ip;
    const attempts = JSON.parse(localStorage.getItem(attemptKey) || '[]');
    const now = Date.now();
    const maxAttempts = 5;
    const timeWindow = 300000; // 5 minutes

    // Remove old attempts
    attempts = attempts.filter(attempt => now - attempt < timeWindow);

    // Add new attempt
    attempts.push(now);
    localStorage.setItem(attemptKey, JSON.stringify(attempts));

    // Check if too many attempts
    if (attempts.length > maxAttempts) {
        const banDuration = 300000; // 5 minutes
        const banKey = 'ip_ban_' + ip;
        localStorage.setItem(banKey, JSON.stringify({
            banned: true,
            expires: now + banDuration
        }));
        showError('Too many failed attempts. IP banned for 5 minutes.', 'ip-ban');
        return false;
    }
    return true;
}

function checkPasswordHistory(password) {
    const historyKey = 'password_history';
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    return !history.includes(password);
}

function managePasswordHistory(password) {
    const historyKey = 'password_history';
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    const maxHistory = 5;

    // Remove oldest password if history is full
    if (history.length >= maxHistory) {
        history.shift();
    }

    history.push(password);
    localStorage.setItem(historyKey, JSON.stringify(history));
}

function checkPasswordAge(password) {
    const historyKey = 'password_history';
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    const maxAge = 90; // days
    const now = Date.now();

    if (history.length === 0) return true;

    // Get the date when the current password was last used
    const lastChange = history[history.length - 1];
    const daysSinceChange = Math.floor((now - lastChange) / (1000 * 60 * 60 * 24));

    return daysSinceChange < maxAge;
}

function checkPasswordReuse(password) {
    const historyKey = 'password_history';
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    return !history.includes(password);
}

function updatePasswordHistory(password) {
    const historyKey = 'password_history';
    const history = JSON.parse(localStorage.getItem(historyKey) || '[]');
    const maxHistory = 5;

    // Remove oldest password if history is full
    if (history.length >= maxHistory) {
        history.shift();
    }

    history.push(password);
    localStorage.setItem(historyKey, JSON.stringify(history));
}

function cleanupSecurityState() {
    const now = Date.now();
    
    // Clean up rate limits
    const rateLimitKey = 'login_rate_limit';
    const rateLimitData = JSON.parse(localStorage.getItem(rateLimitKey) || '{}');
    if (rateLimitData.expires && now > rateLimitData.expires) {
        localStorage.removeItem(rateLimitKey);
    }

    // Clean up account locks
    const lockKey = 'account_lock';
    const lockData = JSON.parse(localStorage.getItem(lockKey) || '{}');
    if (lockData.expires && now > lockData.expires) {
        localStorage.removeItem(lockKey);
    }

    // Clean up IP bans
    const ipBans = Object.keys(localStorage)
        .filter(key => key.startsWith('ip_ban_'))
        .map(key => ({
            key,
            data: JSON.parse(localStorage.getItem(key) || '{}')
        }))
        .filter(data => data.data.expires && now > data.data.expires);

    ipBans.forEach(ban => localStorage.removeItem(ban.key));
}

// Add event listener for cleanup
window.addEventListener('storage', cleanupSecurityState);
window.addEventListener('beforeunload', cleanupSecurityState);

// Form Validation Functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPassword(password, minLength = 8) {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password) && password.length >= minLength;
}

function calculatePasswordEntropy(password) {
    let entropy = 0;
    const characterSets = {
        lower: /[a-z]/,
        upper: /[A-Z]/,
        digits: /[0-9]/,
        special: /[@$!%*?&]/
    };

    // Calculate entropy based on character sets
    Object.values(characterSets).forEach(pattern => {
        if (pattern.test(password)) entropy++;
    });

    // Add length to entropy
    entropy += Math.log2(password.length);

    return entropy;
}

function getPasswordStrength(password) {
    const entropy = calculatePasswordEntropy(password);
    if (entropy < 20) return 'weak';
    if (entropy < 30) return 'medium';
    return 'strong';
}

function toggleError(errorElement, show) {
    if (show) {
        errorElement.classList.remove('hidden');
    } else {
        errorElement.classList.add('hidden');
    }
}

function showError(message, errorType = 'general') {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative';
    errorDiv.role = 'alert';
    
    const span = document.createElement('span');
    span.className = 'block sm:inline';
    span.textContent = message;
    
    const closeBtn = document.createElement('span');
    closeBtn.className = 'absolute top-0 bottom-0 right-0 px-4 py-3';
    closeBtn.innerHTML = '<svg class="fill-current h-6 w-6 text-red-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>';
    closeBtn.onclick = () => errorDiv.remove();
    
    errorDiv.appendChild(span);
    errorDiv.appendChild(closeBtn);
    
    // Add to body or specific container
    const container = document.getElementById('error-container') || document.body;
    container.appendChild(errorDiv);
}

function showSuccessMessage(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative';
    successDiv.role = 'alert';
    
    const span = document.createElement('span');
    span.className = 'block sm:inline';
    span.textContent = message;
    
    const closeBtn = document.createElement('span');
    closeBtn.className = 'absolute top-0 bottom-0 right-0 px-4 py-3';
    closeBtn.innerHTML = '<svg class="fill-current h-6 w-6 text-green-500" role="button" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><title>Close</title><path d="M14.348 14.849a1.2 1.2 0 0 1-1.697 0L10 11.819l-2.651 3.029a1.2 1.2 0 1 1-1.697-1.697l2.758-3.15-2.759-3.152a1.2 1.2 0 1 1 1.697-1.697L10 8.183l2.651-3.031a1.2 1.2 0 1 1 1.697 1.697l-2.758 3.152 2.758 3.15a1.2 1.2 0 0 1 0 1.698z"/></svg>';
    closeBtn.onclick = () => successDiv.remove();
    
    successDiv.appendChild(span);
    successDiv.appendChild(closeBtn);
    
    // Add to body or specific container
    const container = document.getElementById('success-container') || document.body;
    container.appendChild(successDiv);
}

function resetRateLimit() {
    const rateLimitKey = 'login_rate_limit';
    localStorage.removeItem(rateLimitKey);
}

function showForgotPassword() {
    const forgotPasswordModal = document.getElementById('forgotPasswordModal');
    if (forgotPasswordModal) {
        forgotPasswordModal.classList.remove('hidden');
    }
}

function showPasswordRequirements() {
    const requirementsModal = document.getElementById('passwordRequirementsModal');
    if (requirementsModal) {
        requirementsModal.classList.remove('hidden');
    }
}

function showContactSupport() {
    const supportModal = document.getElementById('contactSupportModal');
    if (supportModal) {
        supportModal.classList.remove('hidden');
    }
}

// Modal Functions
function openModal() {
    const modal = document.getElementById('createAccountModal');
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal() {
    const modal = document.getElementById('createAccountModal');
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

// Speech Recognition
try {
    let recognition;
    if ("webkitSpeechRecognition" in window) {
        recognition = new webkitSpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = function(event) {
            const text = event.results[0][0].transcript;
            handleInput(text);
        };

        recognition.onerror = function(err) {
            console.error('Speech recognition error:', err);
        };

        recognition.onend = function() {
            console.log('Speech recognition ended');
        };
    }
    
    const microphoneButton = document.getElementById('microphoneButton');
    if (microphoneButton) {
        microphoneButton.addEventListener('click', function() {
            if (recognition) {
                recognition.start();
            }
        });
    }
} catch (error) {
    console.error('Error setting up speech recognition:', error);
}

// Suggestions Functions
function renderSuggestions(title, list) {
    const suggestionsBox = document.getElementById('suggestionsBox');
    if (!suggestionsBox) {
        console.error('Suggestions box not found');
        return;
    }

    if (!list.length) {
        suggestionsBox.classList.add("hidden");
        return;
    }
    suggestionsBox.innerHTML = renderGroup(title, list);
    suggestionsBox.classList.remove("hidden");
}

function renderGroup(title, items) {
    return `
        <div class="border-b px-4 py-2 font-semibold text-gray-700">${title}</div>
        ${items
            .map(
                (item) => `
            <div onclick="selectSuggestion('${item}')"
                 class="px-4 py-2 hover:bg-blue-100 cursor-pointer transition">
              ${item}
            </div>
        `
            )
            .join("")}
    `;
}

function selectSuggestion(text) {
    const input = document.getElementById('searchInput');
    if (!input) {
        console.error('Search input not found');
        return;
    }
    input.value = text;
    const suggestionsBox = document.getElementById('suggestionsBox');
    if (suggestionsBox) {
        suggestionsBox.classList.add("hidden");
    }
    addRecent(text);
}

function addRecent(text) {
    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');
    if (recentSearches.includes(text)) {
        recentSearches.splice(recentSearches.indexOf(text), 1);
    }
    recentSearches.unshift(text);
    if (recentSearches.length > 5) {
    }
}

// Typing animation
function startTypingAnimation() {
  const typingText = document.getElementById('dynamic-typing-text');
  if (typingText) {
    const typingContent = typingText.querySelector('.typing-text-content');
    const typingCursor = typingText.querySelector('.typing-cursor');
    const textToType = typingContent.getAttribute('data-text');
    
    // Initialize empty content
    typingContent.textContent = '';
    
    // Function to type one character
    function typeCharacter(index) {
      if (index < textToType.length) {
        typingContent.textContent += textToType[index];
        setTimeout(() => typeCharacter(index + 1), 100); // 100ms delay between characters
      } else {
        // After typing is complete, wait a bit then start over
        setTimeout(() => {
          typingContent.textContent = '';
          typeCharacter(0);
        }, 1000); // Wait 1 second before starting over
      }
    }
    
    // Start typing
    typeCharacter(0);
  }
}

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
  const signinForm = document.getElementById('signinForm');
  const mobileMenuButton = document.getElementById('mobile-menu-button');
  const mobileMenu = document.getElementById('mobile-menu');
  const createAccountLink = document.getElementById('createAccountLink');
  const createAccountModal = document.getElementById('createAccountModal');
  const servicesDropdown = document.getElementById('servicesDropdown');
  const servicesDropdownContent = document.getElementById('servicesDropdownContent');

  // Start typing animation
  startTypingAnimation();

  // Initialize modals
  const forgotPasswordModal = document.getElementById('forgotPasswordModal');
  
  if (createAccountModal) {
    createAccountModal.addEventListener('click', function(e) {
      if (e.target === createAccountModal) {
        closeModal();
      }
    });
  }

  if (forgotPasswordModal) {
    forgotPasswordModal.addEventListener('click', function(e) {
      if (e.target === forgotPasswordModal) {
        showForgotPassword();
      }
    });
  }

  // Initialize tooltips
  const tooltips = document.querySelectorAll('[data-tooltip]');
  tooltips.forEach(tooltip => {
    tooltip.addEventListener('mouseenter', function() {
      const tooltipText = this.getAttribute('data-tooltip');
      if (tooltipText) {
        const tooltipElement = document.createElement('div');
        tooltipElement.className = 'absolute z-50 bg-black text-white px-2 py-1 rounded text-sm';
        tooltipElement.style.position = 'absolute';
        tooltipElement.style.left = '50%';
        tooltipElement.style.transform = 'translateX(-50%)';
        tooltipElement.style.top = '-30px';
        tooltipElement.textContent = tooltipText;
        this.appendChild(tooltipElement);
      }
    });

    tooltip.addEventListener('mouseleave', function() {
      const tooltipElement = this.querySelector('.absolute');
      if (tooltipElement) {
        tooltipElement.remove();
      }
    });
  });

    // Form validation
    if (signinForm) {
        signinForm.addEventListener('submit', async function(event) {
            try {
                event.preventDefault();
                let isValid = true;

                const emailInput = document.getElementById('email');
                const passwordInput = document.getElementById('password');
                
                // Validate email
                if (!isValidEmail(emailInput.value)) {
                    toggleError(emailInput.nextElementSibling, true);
                    isValid = false;
                } else {
                    toggleError(emailInput.nextElementSibling, false);
                }

                // Validate password
                if (!isValidPassword(passwordInput.value)) {
                    toggleError(passwordInput.nextElementSibling, true);
                    isValid = false;
                } else {
                    toggleError(passwordInput.nextElementSibling, false);
                }

                if (isValid) {
                    try {
                        // Check password age
                        if (!checkPasswordAge(passwordInput.value)) {
                            showError('Password has expired. Please change your password.', 'password');
                            return;
                        }

                        // Check password reuse
                        if (!checkPasswordReuse(passwordInput.value)) {
                            showError('Password has been used before. Please choose a different one.', 'password');
                            return;
                        }

                        // Submit form
                        signinForm.submit();
                    } catch (error) {
                        console.error('Error during additional checks:', error);
                        showError('An error occurred during login. Please try again.', 'login');
                    }
                }
            } catch (error) {
                console.error('Error in form validation:', error);
                showError('An unexpected error occurred. Please try again.', 'login');
            }
        });
    }

    // Mobile menu toggle
    if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', function() {
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Create account link
    if (createAccountLink) {
        createAccountLink.addEventListener('click', function(event) {
            event.preventDefault();
            openModal();
        });
    }

    // Close modal on outside click
    if (createAccountModal) {
        document.addEventListener('click', function(event) {
            if (event.target === createAccountModal) {
                closeModal();
            }
        });
    }

    // Dropdown keyboard navigation
    if (servicesDropdownContent) {
        servicesDropdownContent.addEventListener('keydown', function(event) {
            if (event.key === 'Tab') {
                const focusableElements = servicesDropdownContent.querySelectorAll(
                    'a[href]:not([disabled])'
                );
                const currentIndex = Array.from(focusableElements).indexOf(
                    document.activeElement
                );
                const nextIndex = (currentIndex + 1) % focusableElements.length;
                focusableElements[nextIndex].focus();
                event.preventDefault();
            }
        });
    }
});
