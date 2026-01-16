// AI Assistant functionality
const aiAssistant = document.getElementById('aiAssistant');
const aiAssistantToggle = document.getElementById('aiAssistantToggle');
const aiInput = document.getElementById('aiInput');
const aiSubmit = document.getElementById('aiSubmit');

// Toggle AI Assistant visibility
aiAssistantToggle.addEventListener('click', () => {
    aiAssistant.classList.toggle('hidden');
});

// Handle AI Assistant submissions
aiSubmit.addEventListener('click', async () => {
    const question = aiInput.value.trim();
    if (!question) return;

    // Show loading state
    aiSubmit.disabled = true;
    aiSubmit.textContent = 'Thinking...';

    try {
        // Simulate AI response (in a real app, this would be an API call)
        const response = await simulateAIResponse(question);
        
        // Display response
        const responseDiv = document.createElement('div');
        responseDiv.className = 'mt-2 p-2 bg-gray-100 dark:bg-gray-700 rounded-lg';
        responseDiv.textContent = response;
        aiAssistant.insertBefore(responseDiv, aiSubmit);
    } catch (error) {
        console.error('Error:', error);
        alert('Error getting AI response');
    } finally {
        // Reset button
        aiSubmit.disabled = false;
        aiSubmit.textContent = 'Ask';
        aiInput.value = '';
    }
});

// Simulate AI response (replace with actual AI API in production)
function simulateAIResponse(question) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const responses = {
                'help': 'I can help you with coding concepts, debugging, and best practices!',
                'code': 'I can assist with code completion, optimization, and documentation!',
                'default': 'I understand your question and am here to help!'
            };
            
            const keyword = question.toLowerCase().split(' ')[0];
            resolve(responses[keyword] || responses['default']);
        }, 1000);
    });
}
