// CodeMate.AI - Learning Assistant Popup Script
// Clean, educational UI for beginner developers

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const apiKeyInput = document.getElementById('apiKey');
    const codeInput = document.getElementById('codeInput');
    const questionInput = document.getElementById('questionInput');
    const statusDiv = document.getElementById('status');
    
    // Buttons
    const saveBtn = document.getElementById('saveBtn');
    const testBtn = document.getElementById('testBtn');
    const clearBtn = document.getElementById('clearBtn');
    const fixCodeBtn = document.getElementById('fixCodeBtn');
    const fixPastedCodeBtn = document.getElementById('fixPastedCodeBtn');
    const askQuestionBtn = document.getElementById('askQuestionBtn');
    const copyAnswerBtn = document.getElementById('copyAnswerBtn');
    
    // Output sections
    const answerSection = document.getElementById('answerSection');
    const answerOutput = document.getElementById('answerOutput');
    
    // Tab system
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Initialize
    initializeUI();
    loadSettings();
    
    // Show initial status
    showStatus('CodeMate.AI Learning Assistant loaded successfully!', 'success');
    
    // Tab System
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            switchTab(targetTab);
        });
    });
    
    function switchTab(tabName) {
        // Remove active class from all tabs and contents
        tabs.forEach(tab => tab.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        // Add active class to selected tab and content
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');
    }
    
    // Initialize UI
    function initializeUI() {
        // Load saved API key
        loadApiKey();
        
        // Add fade-in animation
        document.body.classList.add('fade-in');
        
        // Focus on API key input if empty
        if (!apiKeyInput.value) {
            apiKeyInput.focus();
            showStatus('Please enter your Gemini API key to get started', 'info');
        }
    }
    
    // Load Settings
    function loadSettings() {
        // Load any saved settings for learning features
        chrome.storage.sync.get(['learningMode', 'explanationLevel'], (result) => {
            // Set default learning mode if not set
            if (!result.learningMode) {
                chrome.storage.sync.set({ learningMode: 'beginner' });
            }
            if (!result.explanationLevel) {
                chrome.storage.sync.set({ explanationLevel: 'detailed' });
            }
        });
    }
    
    // Event Listeners
    saveBtn.addEventListener('click', saveApiKey);
    testBtn.addEventListener('click', testApiConnection);
    clearBtn.addEventListener('click', clearApiKey);
    fixCodeBtn.addEventListener('click', fixSelectedCode);
    fixPastedCodeBtn.addEventListener('click', fixPastedCode);
    askQuestionBtn.addEventListener('click', askQuestion);
    copyAnswerBtn.addEventListener('click', () => copyToClipboard(answerOutput));
    
    // Enhanced Keyboard shortcuts
    apiKeyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            saveBtn.click();
        }
    });
    
    codeInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            fixPastedCodeBtn.click();
        }
    });
    
    questionInput.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            askQuestionBtn.click();
        }
    });
    
    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Ctrl+Shift+F - Analyze selected code (same as content script)
        if (e.ctrlKey && e.shiftKey && e.key === 'F') {
            e.preventDefault();
            fixCodeBtn.click();
        }
        
        // Ctrl+Shift+E - Explain selected code
        if (e.ctrlKey && e.shiftKey && e.key === 'E') {
            e.preventDefault();
            // This will be handled by content script
        }
        
        // Ctrl+Shift+H - Get help
        if (e.ctrlKey && e.shiftKey && e.key === 'H') {
            e.preventDefault();
            // This will be handled by content script
        }
        
        // Escape key to close popup
        if (e.key === 'Escape') {
            window.close();
        }
    });
    
    // Functions
    function loadApiKey() {
        chrome.storage.sync.get(['geminiApiKey'], (result) => {
            if (result.geminiApiKey) {
                apiKeyInput.value = result.geminiApiKey;
                showStatus('API key loaded successfully!', 'success');
            } else {
                showStatus('Please enter your Gemini API key to get started', 'info');
            }
        });
    }
    
    function saveApiKey() {
        const apiKey = apiKeyInput.value.trim();
        
        if (!apiKey) {
            showStatus('Please enter a valid API key', 'error');
            apiKeyInput.focus();
            return;
        }
        
        chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {
            showStatus('API key saved successfully!', 'success');
            testApiConnection(); // Auto-test the connection
        });
    }
    
    async function testApiConnection() {
        const apiKey = apiKeyInput.value.trim();
        
        if (!apiKey) {
            showStatus('Please enter an API key first', 'error');
            return;
        }
        
        showStatus('Testing API connection...', 'info');
        
        try {
            const MODEL = "models/gemini-1.5-flash";
            const ENDPOINT = `https://generativelanguage.googleapis.com/v1/${MODEL}:generateContent?key=${apiKey}`;
            
            const response = await fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: 'Hello! Please respond with "Connection successful" if you can read this.' }] }]
                })
            });
            
            if (response.ok) {
                const data = await response.json();
                if (data.candidates && data.candidates[0]) {
                    showStatus('API connection successful!', 'success');
                } else {
                    showStatus('API response format error', 'error');
                }
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'API connection failed');
            }
        } catch (error) {
            showStatus(`API test failed: ${error.message}`, 'error');
        }
    }
    
    function clearApiKey() {
        chrome.storage.sync.remove(['geminiApiKey'], () => {
            apiKeyInput.value = '';
            showStatus('API key cleared successfully!', 'success');
            showStatus('Please enter your Gemini API key to get started', 'info');
        });
    }
    
    async function fixSelectedCode() {
        try {
            // Get the active tab
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            // Send message to content script to get selected text
            const response = await chrome.tabs.sendMessage(tab.id, { action: 'getSelectedText' });
            
            if (response && response.text) {
                const apiKey = apiKeyInput.value.trim();
                if (!apiKey) {
                    showStatus('Please set your API key first', 'error');
                    return;
                }
                
                await processCodeFix(apiKey, response.text, true);
            } else {
                showStatus('No code selected. Please select some code on the page first.', 'info');
            }
        } catch (error) {
            showStatus('Failed to get selected code. Please try again.', 'error');
        }
    }
    
    async function fixPastedCode() {
        const code = codeInput.value.trim();
        
        if (!code) {
            showStatus('Please paste some code to analyze', 'error');
            codeInput.focus();
            return;
        }
        
        const apiKey = apiKeyInput.value.trim();
        if (!apiKey) {
            showStatus('Please set your API key first', 'error');
            return;
        }
        
        await processCodeFix(apiKey, code, false);
    }
    
    async function processCodeFix(apiKey, code, isSelected) {
        showStatus('Analyzing your code...', 'info');
        
        try {
            const MODEL = "models/gemini-1.5-flash";
            const ENDPOINT = `https://generativelanguage.googleapis.com/v1/${MODEL}:generateContent?key=${apiKey}`;
            
            const prompt = `You are a helpful programming tutor for beginner developers. Please analyze this code and:
1. Fix any syntax errors, bugs, and issues
2. Explain what was wrong and how you fixed it
3. Provide the corrected code
4. Add helpful comments to explain the logic

Code to analyze:
${code}

Please provide a clear explanation followed by the corrected code with comments.`;

            const response = await fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || response.statusText);
            }

            const data = await response.json();
            
            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                throw new Error('Invalid response from API');
            }

            const result = data.candidates[0].content.parts[0].text.trim();
            
            // Display the result
            answerOutput.value = result;
            answerSection.style.display = 'block';
            
            showStatus('Code analysis completed successfully!', 'success');
            
            // If it was selected code, offer to replace it
            if (isSelected) {
                const shouldReplace = confirm('Would you like to replace the selected code with the corrected version?');
                if (shouldReplace) {
                    try {
                        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
                        await chrome.tabs.sendMessage(tab.id, {
                            action: 'replaceSelectedCode',
                            fixedCode: result
                        });
                        showStatus('Code replaced successfully!', 'success');
                    } catch (error) {
                        showStatus('Failed to replace code on page', 'error');
                    }
                }
            }
        } catch (error) {
            showStatus(`Analysis failed: ${error.message}`, 'error');
        }
    }
    
    async function askQuestion() {
        const question = questionInput.value.trim();
        
        if (!question) {
            showStatus('Please enter a question', 'error');
            questionInput.focus();
            return;
        }
        
        const apiKey = apiKeyInput.value.trim();
        if (!apiKey) {
            showStatus('Please set your API key first', 'error');
            return;
        }
        
        showStatus('Getting answer to your question...', 'info');
        
        try {
            const MODEL = "models/gemini-1.5-flash";
            const ENDPOINT = `https://generativelanguage.googleapis.com/v1/${MODEL}:generateContent?key=${apiKey}`;
            
            const prompt = `You are a patient and knowledgeable programming tutor for beginner developers. Please answer this question:

${question}

Please provide:
1. A clear, beginner-friendly explanation
2. Code examples where appropriate
3. Best practices and common mistakes to avoid
4. Additional resources for learning more
5. Step-by-step guidance if it's a practical question

Make your answer educational and helpful for someone learning to code.`;

            const response = await fetch(ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || response.statusText);
            }

            const data = await response.json();
            
            if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
                throw new Error('Invalid response from API');
            }

            const answer = data.candidates[0].content.parts[0].text.trim();
            
            // Display the answer
            answerOutput.value = answer;
            answerSection.style.display = 'block';
            
            showStatus('Question answered successfully!', 'success');
            
            // Clear the question input
            questionInput.value = '';
        } catch (error) {
            showStatus(`Failed to get answer: ${error.message}`, 'error');
        }
    }
    
    function copyToClipboard(element) {
        if (element && element.value) {
            navigator.clipboard.writeText(element.value).then(() => {
                showStatus('Copied to clipboard!', 'success');
            }).catch(() => {
                showStatus('Failed to copy to clipboard', 'error');
            });
        }
    }
    
    function isLikelyCode(text) {
        if (text.length < 3) return false;
        
        const codePatterns = [
            /[{}()\[\]]/, // Brackets
            /[;=+\-*/<>]/, // Operators
            /\b(if|else|for|while|function|var|let|const|return|class|import|export|console|document|window)\b/, // Keywords
            /^\s*[a-zA-Z_$][a-zA-Z0-9_$]*\s*[=:]\s*/, // Variable assignment
            /^\s*[a-zA-Z_$][a-zA-Z0-9_$]*\s*\(/, // Function calls
            /^\s*\/\/|\/\*|\*/, // Comments
            /^\s*[a-zA-Z_$][a-zA-Z0-9_$]*\s*\./, // Method calls
            /^\s*</, // HTML tags
            /^\s*#/, // Python comments or shell commands
        ];

        return codePatterns.some(pattern => pattern.test(text));
    }
    
    function showStatus(message, type) {
        statusDiv.textContent = message;
        statusDiv.className = `status ${type}`;
        statusDiv.style.display = 'block';
        
        // Auto-hide success and info messages after 3 seconds
        if (type === 'success' || type === 'info') {
            setTimeout(() => {
                statusDiv.style.display = 'none';
            }, 3000);
        }
    }
}); 