// CodeMate.AI - Learning Assistant Content Script
// Enhanced with context-aware features and productivity tools

class LearningContentScript {
  constructor() {
    this.selectedText = '';
    this.isProcessing = false;
    this.lastShortcutTime = 0;
    this.shortcutCooldown = 1000; // 1 second cooldown between shortcuts
    this.pinnedSnippets = [];
    this.currentContext = null;
    this.focusMode = false;
    this.offlineMode = false;
    this.init();
  }

  async init() {
    this.setupEventListeners();
    this.loadPinnedSnippets();
    this.detectPageContext();
    this.setupHoverExplanations();
    this.setupFocusMode();
    console.log('CodeMate.AI Enhanced Learning Assistant initialized');
  }

  setupEventListeners() {
    // Keyboard shortcuts for learning assistance
    document.addEventListener('keydown', this.handleKeyDown.bind(this), true);
    
    // Text selection handling
    document.addEventListener('mouseup', this.handleTextSelection.bind(this));
    document.addEventListener('keyup', this.handleTextSelection.bind(this));
    
    // Message handling from popup
    chrome.runtime.onMessage.addListener(this.handleMessage.bind(this));
    
    // Context menu for pinning
    document.addEventListener('contextmenu', this.handleContextMenu.bind(this));
    
    // Focus mode toggle
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'M') {
        e.preventDefault();
        this.toggleFocusMode();
      }
    });
  }

  handleKeyDown(event) {
    // Prevent shortcut spam
    const now = Date.now();
    if (now - this.lastShortcutTime < this.shortcutCooldown) {
      return;
    }

    // Primary AI assistance shortcut
    if (event.ctrlKey && event.shiftKey && event.key === 'F') {
      event.preventDefault();
      this.lastShortcutTime = now;
      this.activateCodeAssistant();
    }
    
    // Code explanation shortcut
    if (event.ctrlKey && event.shiftKey && event.key === 'E') {
      event.preventDefault();
      this.lastShortcutTime = now;
      this.explainSelectedCode();
    }
    
    // Programming help shortcut
    if (event.ctrlKey && event.shiftKey && event.key === 'H') {
      event.preventDefault();
      this.lastShortcutTime = now;
      this.showProgrammingHelp();
    }
    
    // Quick fix suggestions
    if (event.ctrlKey && event.shiftKey && event.key === 'Q') {
      event.preventDefault();
      this.lastShortcutTime = now;
      this.showQuickFixes();
    }
    
    // Pin current selection
    if (event.ctrlKey && event.shiftKey && event.key === 'P') {
      event.preventDefault();
      this.lastShortcutTime = now;
      this.pinCurrentSelection();
    }
  }

  handleTextSelection() {
    this.selectedText = window.getSelection().toString().trim();
  }

  handleContextMenu(event) {
    if (this.selectedText && this.isLikelyCode(this.selectedText)) {
      // Add custom context menu items
      this.showContextMenu(event);
    }
  }

  async handleMessage(request, sender, sendResponse) {
    try {
    switch (request.action) {
      case 'getSelectedText':
        sendResponse({ text: this.selectedText });
        break;
      case 'replaceSelectedCode':
        await this.replaceSelectedCode(request.fixedCode);
        sendResponse({ success: true });
        break;
        case 'getContext':
          sendResponse({ context: this.currentContext });
        break;
        case 'getPinnedSnippets':
          sendResponse({ snippets: this.pinnedSnippets });
        break;
        case 'toggleFocusMode':
          this.toggleFocusMode();
        sendResponse({ success: true });
        break;
      default:
        sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Message handling error:', error);
      sendResponse({ success: false, error: error.message });
    }
    return true;
  }

  async activateCodeAssistant() {
    if (this.isProcessing) {
      this.showNotification('Already processing a request. Please wait...', 'info');
      return;
    }
    
    const selection = window.getSelection();
    if (!selection || selection.toString().trim() === '') {
      this.showNotification('No code selected. Please select some code first.', 'info');
      return;
    }

    this.selectedText = selection.toString().trim();
    
    if (!this.isLikelyCode(this.selectedText)) {
      this.showNotification('Selected text doesn\'t appear to be code. Please select code only.', 'warning');
      return;
    }

    this.isProcessing = true;
    this.showNotification('Analyzing your code...', 'info');

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'analyzeCode',
        code: this.selectedText
      });

      if (response && response.success) {
        await this.handleAnalysisResponse(response.result);
      } else {
        const errorMsg = response?.error || 'Code analysis failed. Please try again.';
        this.showNotification(errorMsg, 'error');
      }
    } catch (error) {
      this.handleError(error);
    } finally {
      this.isProcessing = false;
    }
  }

  async explainSelectedCode() {
    if (this.isProcessing) {
      this.showNotification('Already processing a request. Please wait...', 'info');
      return;
    }
    
      const selection = window.getSelection();
    if (!selection || selection.toString().trim() === '') {
      this.showNotification('No code selected. Please select some code to explain.', 'info');
      return;
    }

    this.selectedText = selection.toString().trim();
    
    if (!this.isLikelyCode(this.selectedText)) {
      this.showNotification('Selected text doesn\'t appear to be code. Please select code only.', 'warning');
      return;
    }

    this.isProcessing = true;
    this.showNotification('Explaining your code...', 'info');

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'explainCode',
        code: this.selectedText
      });

      if (response && response.success) {
        this.showCodeExplanation(response.explanation);
    } else {
        const errorMsg = response?.error || 'Code explanation failed. Please try again.';
        this.showNotification(errorMsg, 'error');
      }
    } catch (error) {
      this.handleError(error);
    } finally {
      this.isProcessing = false;
    }
  }

  showProgrammingHelp() {
    this.showHelpPanel();
  }

  async handleAnalysisResponse(result) {
    try {
      // Show the analysis result in a helpful panel
      this.showAnalysisPanel(result);
    } catch (error) {
      this.showNotification('Failed to display analysis result', 'error');
    }
  }

  async replaceSelectedCode(fixedCode) {
    try {
      const selection = window.getSelection();
      if (selection && selection.toString().trim() !== '') {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(document.createTextNode(fixedCode));
        selection.removeAllRanges();
        this.showNotification('Code updated successfully!', 'success');
      }
    } catch (error) {
      this.showNotification('Failed to update code on page', 'error');
    }
  }

  showAnalysisPanel(analysis) {
    const panel = this.createPanel('Code Analysis', `
      <div class="codemate-analysis">
        <div class="analysis-section">
          <h4>🔍 Analysis Results</h4>
          <div class="analysis-content">${this.formatContent(analysis)}</div>
        </div>
        <div class="analysis-actions">
          <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  showCodeExplanation(explanation) {
    const panel = this.createPanel('Code Explanation', `
      <div class="codemate-explanation">
        <div class="explanation-section">
          <h4>📚 Code Explanation</h4>
          <div class="explanation-content">${this.formatContent(explanation)}</div>
        </div>
        <div class="explanation-actions">
          <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  showHelpPanel() {
    const panel = this.createPanel('Programming Help', `
      <div class="codemate-help">
        <div class="help-section">
          <h4>🎓 Learning Resources</h4>
          <div class="help-content">
            <h5>Quick Tips:</h5>
            <ul>
              <li>Select code and press <kbd>Ctrl+Shift+F</kbd> for analysis</li>
              <li>Press <kbd>Ctrl+Shift+E</kbd> to get code explanations</li>
              <li>Use <kbd>Ctrl+Shift+H</kbd> for general programming help</li>
            </ul>
            <h5>Learning Paths:</h5>
            <ul>
              <li><a href="https://www.freecodecamp.org/" target="_blank">FreeCodeCamp</a> - Free coding tutorials</li>
              <li><a href="https://www.codecademy.com/" target="_blank">Codecademy</a> - Interactive coding lessons</li>
              <li><a href="https://developer.mozilla.org/" target="_blank">MDN Web Docs</a> - Web development reference</li>
              <li><a href="https://stackoverflow.com/" target="_blank">Stack Overflow</a> - Programming Q&A</li>
            </ul>
          </div>
        </div>
        <div class="help-actions">
          <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  createPanel(title, content) {
    const panel = document.createElement('div');
    panel.className = 'codemate-panel-overlay';
    panel.innerHTML = `
      <div class="codemate-panel">
        <div class="codemate-panel-header">
          <h3>${title}</h3>
          <button onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="codemate-panel-content">
          ${content}
        </div>
      </div>
    `;
    return panel;
  }

  formatContent(content) {
    // Convert markdown-like formatting to HTML
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>')
      .replace(/^\d+\.\s/gm, '<br><strong>$&</strong>');
  }

  showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.codemate-notification');
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `codemate-notification codemate-${type}`;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.opacity = '0';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }, 4000);
  }

  handleError(error) {
    console.error('CodeMate.AI Error:', error);
    this.showNotification('An error occurred. Please try again.', 'error');
  }

  // Code Detection
  isLikelyCode(text) {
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

  detectPageContext() {
    const url = window.location.href;
    const hostname = window.location.hostname;
    
    // Detect coding platforms
    if (hostname.includes('hackerrank.com')) {
      this.currentContext = {
        platform: 'HackerRank',
        type: 'coding_challenge',
        features: ['test_cases', 'constraints', 'sample_input']
      };
    } else if (hostname.includes('leetcode.com')) {
      this.currentContext = {
        platform: 'LeetCode',
        type: 'algorithm_problem',
        features: ['test_cases', 'constraints', 'discussions']
      };
    } else if (hostname.includes('codewars.com')) {
      this.currentContext = {
        platform: 'Codewars',
        type: 'kata',
        features: ['test_cases', 'kyu_level', 'solutions']
      };
    } else if (hostname.includes('github.com')) {
      this.currentContext = {
        platform: 'GitHub',
        type: 'repository',
        features: ['code_review', 'issues', 'pull_requests']
      };
    } else {
      this.currentContext = {
        platform: 'Web',
        type: 'general',
        features: ['code_analysis', 'learning']
      };
    }
    
    console.log('Detected context:', this.currentContext);
  }

  setupHoverExplanations() {
    // Add hover explanations for common programming concepts
    const codeElements = document.querySelectorAll('code, pre, .code, .syntax-highlight');
    
    codeElements.forEach(element => {
      element.addEventListener('mouseenter', (e) => {
        const text = e.target.textContent;
        const explanation = this.getOfflineExplanation(text);
        if (explanation) {
          this.showHoverTooltip(e, explanation);
        }
      });
    });
  }

  getOfflineExplanation(text) {
    const explanations = {
      'reduce': 'Array method that applies a function to each element, accumulating a single result',
      'map': 'Array method that creates a new array with results of calling a function on every element',
      'filter': 'Array method that creates a new array with elements that pass a test',
      'forEach': 'Array method that executes a function for each element',
      'async': 'Keyword for asynchronous functions that return promises',
      'await': 'Keyword to wait for a promise to resolve',
      'const': 'Block-scoped variable declaration that cannot be reassigned',
      'let': 'Block-scoped variable declaration that can be reassigned',
      'var': 'Function-scoped variable declaration (avoid in modern JS)',
      'function': 'Declares a function that can be called',
      'class': 'Template for creating objects with shared properties and methods',
      'import': 'Statement to import modules or specific exports',
      'export': 'Statement to export functions, objects, or primitives',
      'try': 'Block for handling exceptions',
      'catch': 'Block that executes if an exception occurs',
      'finally': 'Block that always executes after try/catch',
      'if': 'Conditional statement for decision making',
      'else': 'Alternative execution path when condition is false',
      'for': 'Loop that repeats a block of code',
      'while': 'Loop that continues while a condition is true',
      'switch': 'Statement for multiple conditional branches',
      'return': 'Statement that exits a function and returns a value',
      'console.log': 'Method to output messages to the browser console',
      'document': 'Object representing the HTML document',
      'window': 'Global object representing the browser window',
      'addEventListener': 'Method to attach event handlers to elements',
      'querySelector': 'Method to find the first element matching a CSS selector',
      'getElementById': 'Method to find an element by its ID',
      'innerHTML': 'Property to get or set the HTML content of an element',
      'textContent': 'Property to get or set the text content of an element',
      'style': 'Property to access CSS styles of an element',
      'classList': 'Property to manipulate CSS classes of an element',
      'setAttribute': 'Method to set attributes on an element',
      'getAttribute': 'Method to get the value of an attribute',
      'createElement': 'Method to create a new HTML element',
      'appendChild': 'Method to add a child element',
      'removeChild': 'Method to remove a child element',
      'preventDefault': 'Method to prevent default browser behavior',
      'stopPropagation': 'Method to stop event bubbling',
      'localStorage': 'Web storage for persistent data',
      'sessionStorage': 'Web storage for session data',
      'JSON.parse': 'Method to parse JSON string into object',
      'JSON.stringify': 'Method to convert object to JSON string',
      'fetch': 'Method to make HTTP requests',
      'Promise': 'Object representing eventual completion of async operation',
      'resolve': 'Method to fulfill a promise',
      'reject': 'Method to reject a promise',
      'then': 'Method to handle promise fulfillment',
      'catch': 'Method to handle promise rejection',
      'setTimeout': 'Method to execute code after a delay',
      'setInterval': 'Method to execute code repeatedly at intervals',
      'clearTimeout': 'Method to cancel a timeout',
      'clearInterval': 'Method to cancel an interval',
      'Date': 'Object for working with dates and times',
      'Math': 'Object with mathematical constants and functions',
      'Array': 'Object for working with arrays',
      'Object': 'Object for working with objects',
      'String': 'Object for working with strings',
      'Number': 'Object for working with numbers',
      'Boolean': 'Object for working with booleans',
      'RegExp': 'Object for working with regular expressions',
      'Error': 'Object for creating error objects',
      'TypeError': 'Error thrown when type is incorrect',
      'ReferenceError': 'Error thrown when variable is not defined',
      'SyntaxError': 'Error thrown when syntax is invalid',
      'RangeError': 'Error thrown when value is out of range',
      'URIError': 'Error thrown when URI handling is invalid',
      'EvalError': 'Error thrown when eval() is used incorrectly'
    };
    
    // Check for exact matches and partial matches
    for (const [key, explanation] of Object.entries(explanations)) {
      if (text.includes(key)) {
        return explanation;
      }
    }
    
    return null;
  }

  showHoverTooltip(event, explanation) {
    const tooltip = document.createElement('div');
    tooltip.className = 'codemate-hover-tooltip';
    tooltip.textContent = explanation;
    tooltip.style.cssText = `
      position: absolute;
      background: rgba(0, 0, 0, 0.9);
      color: white;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 12px;
      max-width: 250px;
      z-index: 10000;
      pointer-events: none;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    `;
    
    document.body.appendChild(tooltip);
    
    // Position tooltip
    const rect = event.target.getBoundingClientRect();
    tooltip.style.left = rect.left + 'px';
    tooltip.style.top = (rect.bottom + 5) + 'px';
    
    // Remove tooltip after delay
    setTimeout(() => {
      if (tooltip.parentNode) {
        tooltip.remove();
      }
    }, 3000);
  }

  pinCurrentSelection() {
    if (!this.selectedText) {
      this.showNotification('No text selected to pin', 'info');
      return;
    }
    
    const snippet = {
      id: Date.now(),
      text: this.selectedText,
      context: this.currentContext,
      timestamp: new Date().toISOString(),
      url: window.location.href
    };
    
    this.pinnedSnippets.push(snippet);
    this.savePinnedSnippets();
    
    this.showNotification('Code snippet pinned!', 'success');
    this.showPinnedSnippetsPanel();
  }

  showPinnedSnippetsPanel() {
    const panel = this.createPanel('Pinned Snippets', `
      <div class="codemate-pinned-snippets">
        <h4>📌 Your Pinned Code</h4>
        <div class="snippets-list">
          ${this.pinnedSnippets.map(snippet => `
            <div class="snippet-item">
              <div class="snippet-text">${snippet.text.substring(0, 100)}${snippet.text.length > 100 ? '...' : ''}</div>
              <div class="snippet-meta">
                <span class="snippet-platform">${snippet.context.platform}</span>
                <span class="snippet-time">${new Date(snippet.timestamp).toLocaleTimeString()}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="snippet-remove">×</button>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="snippets-actions">
          <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  showQuickFixes() {
    if (!this.selectedText) {
      this.showNotification('No code selected for quick fixes', 'info');
      return;
    }
    
    const fixes = this.getQuickFixes(this.selectedText);
    if (fixes.length === 0) {
      this.showNotification('No quick fixes available for this code', 'info');
      return;
    }
    
    const panel = this.createPanel('Quick Fixes', `
      <div class="codemate-quick-fixes">
        <h4>🔧 Quick Fix Suggestions</h4>
        <div class="fixes-list">
          ${fixes.map(fix => `
            <div class="fix-item">
              <div class="fix-description">${fix.description}</div>
              <button onclick="this.parentElement.parentElement.parentElement.parentElement.remove(); this.applyFix('${fix.id}')" class="fix-apply">Apply</button>
            </div>
          `).join('')}
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  getQuickFixes(code) {
    const fixes = [];
    
    // Check for common issues
    if (code.includes('var ')) {
      fixes.push({
        id: 'replace-var',
        description: 'Replace var with const/let for better scoping',
        apply: () => code.replace(/var\s+/g, 'const ')
      });
    }
    
    if (code.includes('function(') && !code.includes('=>')) {
      fixes.push({
        id: 'arrow-function',
        description: 'Convert to arrow function for modern syntax',
        apply: () => code.replace(/function\s*\(([^)]+)\)\s*{/g, '($1) => {')
      });
    }
    
    if (code.includes('console.log(')) {
      fixes.push({
        id: 'remove-console',
        description: 'Remove console.log statements for production',
        apply: () => code.replace(/console\.log\([^)]*\);?\s*/g, '')
      });
    }
    
    if (code.includes('==') && !code.includes('===')) {
      fixes.push({
        id: 'strict-equality',
        description: 'Use strict equality (===) instead of loose equality (==)',
        apply: () => code.replace(/==/g, '===')
      });
    }
    
    if (code.includes('!=') && !code.includes('!==')) {
      fixes.push({
        id: 'strict-inequality',
        description: 'Use strict inequality (!==) instead of loose inequality (!=)',
        apply: () => code.replace(/!=/g, '!==')
      });
    }
    
    return fixes;
  }

  toggleFocusMode() {
    this.focusMode = !this.focusMode;
    
    if (this.focusMode) {
      this.enableFocusMode();
    } else {
      this.disableFocusMode();
    }
    
    this.showNotification(
      this.focusMode ? 'Focus mode enabled - distractions hidden' : 'Focus mode disabled',
      'info'
    );
  }

  enableFocusMode() {
    // Hide distracting elements
    const distractingSelectors = [
      'nav', 'header', 'footer', '.sidebar', '.ad', '.advertisement',
      '.social', '.share', '.comment', '.related', '.recommendation'
    ];
    
    distractingSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
    elements.forEach(el => {
        el.style.display = 'none';
      });
    });
    
    // Add focus mode indicator
    const indicator = document.createElement('div');
    indicator.id = 'codemate-focus-indicator';
    indicator.textContent = '🎯 Focus Mode Active';
    indicator.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: rgba(76, 175, 80, 0.9);
      color: white;
      padding: 8px 12px;
      border-radius: 20px;
      font-size: 12px;
      z-index: 10000;
      font-weight: bold;
    `;
    document.body.appendChild(indicator);
  }

  disableFocusMode() {
    // Show all elements
    const allElements = document.querySelectorAll('*');
    allElements.forEach(el => {
      if (el.style.display === 'none' && el.id !== 'codemate-focus-indicator') {
        el.style.display = '';
      }
    });
    
    // Remove focus indicator
    const indicator = document.getElementById('codemate-focus-indicator');
    if (indicator) {
      indicator.remove();
    }
  }

  loadPinnedSnippets() {
    chrome.storage.sync.get(['pinnedSnippets'], (result) => {
      if (result.pinnedSnippets) {
        this.pinnedSnippets = result.pinnedSnippets;
      }
    });
  }

  savePinnedSnippets() {
    chrome.storage.sync.set({ pinnedSnippets: this.pinnedSnippets });
  }

  async activateCodeAssistant() {
    if (this.isProcessing) {
      this.showNotification('Already processing a request. Please wait...', 'info');
      return;
    }
    
    const selection = window.getSelection();
    if (!selection || selection.toString().trim() === '') {
      this.showNotification('No code selected. Please select some code first.', 'info');
      return;
    }

    this.selectedText = selection.toString().trim();
    
    if (!this.isLikelyCode(this.selectedText)) {
      this.showNotification('Selected text doesn\'t appear to be code. Please select code only.', 'warning');
      return;
    }

    this.isProcessing = true;
    this.showNotification('Analyzing your code...', 'info');

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'analyzeCode',
        code: this.selectedText,
        context: this.currentContext
      });

      if (response && response.success) {
        await this.handleAnalysisResponse(response.result);
      } else {
        const errorMsg = response?.error || 'Code analysis failed. Please try again.';
        this.showNotification(errorMsg, 'error');
      }
    } catch (error) {
      this.handleError(error);
    } finally {
      this.isProcessing = false;
    }
  }

  async explainSelectedCode() {
    if (this.isProcessing) {
      this.showNotification('Already processing a request. Please wait...', 'info');
      return;
    }
    
    const selection = window.getSelection();
    if (!selection || selection.toString().trim() === '') {
      this.showNotification('No code selected. Please select some code to explain.', 'info');
      return;
    }

    this.selectedText = selection.toString().trim();
    
    if (!this.isLikelyCode(this.selectedText)) {
      this.showNotification('Selected text doesn\'t appear to be code. Please select code only.', 'warning');
      return;
    }

    this.isProcessing = true;
    this.showNotification('Explaining your code...', 'info');

    try {
      const response = await chrome.runtime.sendMessage({
        action: 'explainCode',
        code: this.selectedText,
        context: this.currentContext
      });

      if (response && response.success) {
        this.showCodeExplanation(response.explanation);
    } else {
        const errorMsg = response?.error || 'Code explanation failed. Please try again.';
        this.showNotification(errorMsg, 'error');
    }
  } catch (error) {
      this.handleError(error);
    } finally {
      this.isProcessing = false;
    }
  }

  showProgrammingHelp() {
    const contextHelp = this.getContextSpecificHelp();
    this.showHelpPanel(contextHelp);
  }

  getContextSpecificHelp() {
    if (!this.currentContext) return null;
    
    const helpContent = {
      'HackerRank': {
        title: 'HackerRank Coding Tips',
        content: `
          <h5>🎯 HackerRank Best Practices:</h5>
          <ul>
            <li>Read the problem statement carefully - note input/output formats</li>
            <li>Test with sample cases before submitting</li>
            <li>Consider edge cases (empty arrays, large numbers, etc.)</li>
            <li>Use efficient algorithms for time/space constraints</li>
            <li>Format output exactly as specified</li>
          </ul>
          <h5>🔧 Common Patterns:</h5>
          <ul>
            <li>Two pointers technique for array problems</li>
            <li>Sliding window for substring problems</li>
            <li>Binary search for optimization problems</li>
            <li>Dynamic programming for recursive problems</li>
          </ul>
        `
      },
      'LeetCode': {
        title: 'LeetCode Problem Solving',
        content: `
          <h5>🧠 LeetCode Strategies:</h5>
          <ul>
            <li>Start with brute force, then optimize</li>
            <li>Draw out examples to understand patterns</li>
            <li>Consider multiple approaches before coding</li>
            <li>Test with edge cases and large inputs</li>
            <li>Analyze time/space complexity</li>
          </ul>
          <h5>📚 Key Concepts:</h5>
          <ul>
            <li>Arrays & Strings: Two pointers, sliding window</li>
            <li>Trees: DFS, BFS, recursion</li>
            <li>Graphs: BFS, DFS, topological sort</li>
            <li>Dynamic programming: Memoization, tabulation</li>
          </ul>
        `
      },
      'Codewars': {
        title: 'Codewars Kata Tips',
        content: `
          <h5>⚔️ Codewars Approach:</h5>
          <ul>
            <li>Start with a working solution, then refactor</li>
            <li>Look for elegant one-liners and functional programming</li>
            <li>Study other solutions after solving</li>
            <li>Practice different approaches (imperative vs functional)</li>
            <li>Focus on code readability and efficiency</li>
          </ul>
          <h5>🎯 Functional Programming:</h5>
          <ul>
            <li>Use map, filter, reduce for array operations</li>
            <li>Prefer pure functions when possible</li>
            <li>Chain methods for cleaner code</li>
            <li>Use destructuring and spread operators</li>
          </ul>
        `
      }
    };
    
    return helpContent[this.currentContext.platform] || null;
  }

  showHelpPanel(contextHelp = null) {
    const defaultHelp = `
      <div class="help-section">
        <h4>🎓 Learning Resources</h4>
        <div class="help-content">
          <h5>Quick Tips:</h5>
          <ul>
            <li>Select code and press <kbd>Ctrl+Shift+F</kbd> for analysis</li>
            <li>Press <kbd>Ctrl+Shift+E</kbd> to get code explanations</li>
            <li>Use <kbd>Ctrl+Shift+H</kbd> for general programming help</li>
            <li>Press <kbd>Ctrl+Shift+Q</kbd> for quick fixes</li>
            <li>Use <kbd>Ctrl+Shift+P</kbd> to pin code snippets</li>
            <li>Press <kbd>Ctrl+Shift+M</kbd> to toggle focus mode</li>
          </ul>
          <h5>Learning Paths:</h5>
          <ul>
            <li><a href="https://www.freecodecamp.org/" target="_blank">FreeCodeCamp</a> - Free coding tutorials</li>
            <li><a href="https://www.codecademy.com/" target="_blank">Codecademy</a> - Interactive coding lessons</li>
            <li><a href="https://developer.mozilla.org/" target="_blank">MDN Web Docs</a> - Web development reference</li>
            <li><a href="https://stackoverflow.com/" target="_blank">Stack Overflow</a> - Programming Q&A</li>
          </ul>
        </div>
      </div>
    `;

    const helpContent = contextHelp ? `
      <div class="help-section">
        <h4>${contextHelp.title}</h4>
        <div class="help-content">
          ${contextHelp.content}
        </div>
      </div>
      ${defaultHelp}
    ` : defaultHelp;

    const panel = this.createPanel('Programming Help', `
      <div class="codemate-help">
        ${helpContent}
        <div class="help-actions">
          <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  async handleAnalysisResponse(result) {
    try {
      // Show the analysis result in a helpful panel
      this.showAnalysisPanel(result);
    } catch (error) {
      this.showNotification('Failed to display analysis result', 'error');
    }
  }

  async replaceSelectedCode(fixedCode) {
    try {
      const selection = window.getSelection();
      if (selection && selection.toString().trim() !== '') {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(document.createTextNode(fixedCode));
        selection.removeAllRanges();
        this.showNotification('Code updated successfully!', 'success');
    }
  } catch (error) {
      this.showNotification('Failed to update code on page', 'error');
    }
  }

  showAnalysisPanel(analysis) {
    const panel = this.createPanel('Code Analysis', `
      <div class="codemate-analysis">
        <div class="analysis-section">
          <h4>🔍 Analysis Results</h4>
          <div class="analysis-content">${this.formatContent(analysis)}</div>
        </div>
        <div class="analysis-actions">
          <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  showCodeExplanation(explanation) {
    const panel = this.createPanel('Code Explanation', `
      <div class="codemate-explanation">
        <div class="explanation-section">
          <h4>📚 Code Explanation</h4>
          <div class="explanation-content">${this.formatContent(explanation)}</div>
        </div>
        <div class="explanation-actions">
          <button onclick="this.parentElement.parentElement.parentElement.remove()">Close</button>
        </div>
      </div>
    `);
    document.body.appendChild(panel);
  }

  createPanel(title, content) {
    const panel = document.createElement('div');
    panel.className = 'codemate-panel-overlay';
    panel.innerHTML = `
      <div class="codemate-panel">
        <div class="codemate-panel-header">
          <h3>${title}</h3>
          <button onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="codemate-panel-content">
          ${content}
        </div>
      </div>
    `;
    return panel;
  }

  formatContent(content) {
    // Convert markdown-like formatting to HTML
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>')
      .replace(/^\d+\.\s/gm, '<br><strong>$&</strong>');
  }

  showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.codemate-notification');
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `codemate-notification codemate-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.opacity = '0';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }, 4000);
  }

  handleError(error) {
    console.error('CodeMate.AI Error:', error);
    this.showNotification('An error occurred. Please try again.', 'error');
  }

  // Code Detection
  isLikelyCode(text) {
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
}

// Initialize the learning content script
const learningScript = new LearningContentScript(); 