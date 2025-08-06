// CodeMate.AI - Learning Assistant Background Script
// Simple background service for educational features

// Handle messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
    case 'analyzeCode':
      handleCodeAnalysis(request.code, sendResponse, request.context);
        break;
    case 'explainCode':
      handleCodeExplanation(request.code, sendResponse, request.context);
        break;
    default:
      sendResponse({ success: false, error: 'Unknown action' });
  }
  return true; // Keep message channel open for async response
});

async function handleCodeAnalysis(code, sendResponse, context = null) {
  try {
    // Get API key from storage
    const result = await chrome.storage.sync.get(['geminiApiKey']);
    const apiKey = result.geminiApiKey;
    
    if (!apiKey) {
      sendResponse({ success: false, error: 'API key not found. Please set your Gemini API key in the extension popup.' });
      return;
    }

    const MODEL = "models/gemini-1.5-flash";
    const ENDPOINT = `https://generativelanguage.googleapis.com/v1/${MODEL}:generateContent?key=${apiKey}`;
    
    // Get context from the parameter
    const contextInfo = context || { platform: 'Web', type: 'general' };
    
    let contextSpecificPrompt = '';
    if (contextInfo.platform === 'HackerRank') {
      contextSpecificPrompt = `
Since you're working on HackerRank:
- Focus on algorithm efficiency and time/space complexity
- Consider edge cases and test cases
- Suggest optimizations for competitive programming
- Pay attention to input/output format requirements
`;
    } else if (contextInfo.platform === 'LeetCode') {
      contextSpecificPrompt = `
Since you're working on LeetCode:
- Analyze the problem-solving approach
- Suggest multiple solution strategies
- Focus on time/space complexity analysis
- Consider different data structures and algorithms
`;
    } else if (contextInfo.platform === 'GitHub') {
      contextSpecificPrompt = `
Since you're working on GitHub:
- Focus on code quality and maintainability
- Suggest improvements for production code
- Consider best practices and design patterns
- Look for security and performance issues
`;
    }
    
    const prompt = `You are a helpful programming tutor for beginner developers. Please analyze this code and provide:

1. A clear explanation of what the code does
2. Any potential issues or bugs you notice
3. Suggestions for improvement
4. Best practices that could be applied
5. Educational tips for the concepts used
${contextSpecificPrompt}

Code to analyze:
${code}

Please provide a comprehensive, educational analysis that helps a beginner understand the code better.`;

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API Error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid response from API');
    }

    const analysis = data.candidates[0].content.parts[0].text.trim();
    sendResponse({ success: true, result: analysis });
    } catch (error) {
    console.error('Code analysis error:', error);
      sendResponse({ success: false, error: error.message });
  }
}

async function handleCodeExplanation(code, sendResponse, context = null) {
  try {
    // Get API key from storage
    const result = await chrome.storage.sync.get(['geminiApiKey']);
    const apiKey = result.geminiApiKey;
    
    if (!apiKey) {
      sendResponse({ success: false, error: 'API key not found. Please set your Gemini API key in the extension popup.' });
      return;
    }

    const MODEL = "models/gemini-1.5-flash";
    const ENDPOINT = `https://generativelanguage.googleapis.com/v1/${MODEL}:generateContent?key=${apiKey}`;
    
    // Get context from the parameter
    const contextInfo = context || { platform: 'Web', type: 'general' };
    
    let contextSpecificPrompt = '';
    if (contextInfo.platform === 'HackerRank') {
      contextSpecificPrompt = `
Since this is from HackerRank:
- Explain the algorithm and its efficiency
- Discuss time/space complexity
- Mention competitive programming considerations
`;
    } else if (contextInfo.platform === 'LeetCode') {
      contextSpecificPrompt = `
Since this is from LeetCode:
- Explain the problem-solving approach
- Discuss alternative solutions
- Focus on algorithmic thinking
`;
    } else if (contextInfo.platform === 'GitHub') {
      contextSpecificPrompt = `
Since this is from GitHub:
- Explain code structure and organization
- Discuss maintainability and readability
- Focus on production-ready practices
`;
    }
    
    const prompt = `You are a patient programming tutor explaining code to a beginner. Please explain this code in a clear, educational way:

${code}

Please provide:
1. A step-by-step explanation of what each part does
2. Definitions of any programming concepts used
3. Why certain approaches were chosen
4. How this code could be used in real projects
5. Related concepts the student might want to learn next
${contextSpecificPrompt}

Make your explanation beginner-friendly and educational.`;

    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`API Error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error('Invalid response from API');
    }

    const explanation = data.candidates[0].content.parts[0].text.trim();
    sendResponse({ success: true, explanation: explanation });
  } catch (error) {
    console.error('Code explanation error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('CodeMate.AI Learning Assistant installed successfully');
    
    // Set default settings
    chrome.storage.sync.set({
      learningMode: 'beginner',
      explanationLevel: 'detailed',
      learningFeaturesEnabled: true
    });
  }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
  console.log('CodeMate.AI Learning Assistant started');
}); 