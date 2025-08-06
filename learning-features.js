// CodeMate.AI - Learning Features
// Educational features for beginner developers

class LearningFeatures {
  constructor() {
    this.isActive = false;
    this.features = {
      codeHighlighter: false,
      syntaxHelper: false,
      conceptExplainer: false,
      learningTips: false,
      codeExamples: false,
      debuggingHelper: false,
      bestPractices: false,
      documentationLinks: false
    };
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupEventListeners();
    this.initializeFeatures();
    console.log('CodeMate.AI Learning Features initialized');
  }

  async loadSettings() {
    const result = await chrome.storage.sync.get([
      'learningFeaturesEnabled', 'learningMode'
    ]);
    
    this.isActive = result.learningFeaturesEnabled || false;
    this.learningMode = result.learningMode || 'beginner';
  }

  setupEventListeners() {
    document.addEventListener('mouseover', this.handleMouseOver.bind(this));
    document.addEventListener('mouseout', this.handleMouseOut.bind(this));
    document.addEventListener('click', this.handleClick.bind(this));
  }

  initializeFeatures() {
    this.setupCodeHighlighter();
    this.setupSyntaxHelper();
    this.setupConceptExplainer();
    this.setupLearningTips();
    this.setupCodeExamples();
    this.setupDebuggingHelper();
    this.setupBestPractices();
    this.setupDocumentationLinks();
  }

  // 1. Code Highlighter
  setupCodeHighlighter() {
    if (!this.isActive) return;

    const codeElements = document.querySelectorAll('pre, code, .code-block, .syntax-highlight');
    
    codeElements.forEach(element => {
      element.classList.add('codemate-code-element');
      element.setAttribute('data-codemate-highlight', 'true');
    });
  }

  // 2. Syntax Helper
  setupSyntaxHelper() {
    if (!this.isActive) return;

    const syntaxContainer = document.createElement('div');
    syntaxContainer.id = 'codemate-syntax-container';
    syntaxContainer.className = 'codemate-syntax-container';
    document.body.appendChild(syntaxContainer);
  }

  // 3. Concept Explainer
  setupConceptExplainer() {
    if (!this.isActive) return;

    const observer = new MutationObserver(() => {
      this.highlightProgrammingConcepts();
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Initial highlighting
    this.highlightProgrammingConcepts();
  }

  highlightProgrammingConcepts() {
    const conceptKeywords = [
      'function', 'variable', 'loop', 'condition', 'array', 'object', 'class',
      'method', 'parameter', 'return', 'import', 'export', 'async', 'await',
      'promise', 'callback', 'recursion', 'algorithm', 'data structure'
    ];

    const textElements = document.querySelectorAll('p, div, span, h1, h2, h3, h4, h5, h6');
    
    textElements.forEach(element => {
      if (element.dataset.codemateProcessed) return;
      
      let html = element.innerHTML;
      conceptKeywords.forEach(keyword => {
        const regex = new RegExp(`\\b(${keyword})\\b`, 'gi');
        html = html.replace(regex, '<span class="codemate-concept" data-concept="$1">$1</span>');
      });
      
      element.innerHTML = html;
      element.dataset.codemateProcessed = 'true';
    });
  }

  // 4. Learning Tips
  setupLearningTips() {
    if (!this.isActive) return;

    const tipsContainer = document.createElement('div');
    tipsContainer.id = 'codemate-tips-container';
    tipsContainer.className = 'codemate-tips-container';
    document.body.appendChild(tipsContainer);
  }

  // 5. Code Examples
  setupCodeExamples() {
    if (!this.isActive) return;

    const examplesContainer = document.createElement('div');
    examplesContainer.id = 'codemate-examples-container';
    examplesContainer.className = 'codemate-examples-container';
    document.body.appendChild(examplesContainer);
  }

  // 6. Debugging Helper
  setupDebuggingHelper() {
    if (!this.isActive) return;

    const debugContainer = document.createElement('div');
    debugContainer.id = 'codemate-debug-container';
    debugContainer.className = 'codemate-debug-container';
    document.body.appendChild(debugContainer);
  }

  // 7. Best Practices
  setupBestPractices() {
    if (!this.isActive) return;

    const practicesContainer = document.createElement('div');
    practicesContainer.id = 'codemate-practices-container';
    practicesContainer.className = 'codemate-practices-container';
    document.body.appendChild(practicesContainer);
  }

  // 8. Documentation Links
  setupDocumentationLinks() {
    if (!this.isActive) return;

    const docsContainer = document.createElement('div');
    docsContainer.id = 'codemate-docs-container';
    docsContainer.className = 'codemate-docs-container';
    document.body.appendChild(docsContainer);
  }

  handleMouseOver(event) {
    if (!this.isActive) return;

    const target = event.target;
    
    // Handle concept explanations
    if (target.classList.contains('codemate-concept')) {
      const concept = target.dataset.concept;
      this.showConceptExplanation(concept, event);
    }
    
    // Handle code elements
    if (target.classList.contains('codemate-code-element')) {
      this.showCodeTips(target, event);
    }
  }

  handleMouseOut(event) {
    if (!this.isActive) return;

    const target = event.target;
    
    if (target.classList.contains('codemate-concept')) {
      this.hideConceptExplanation();
    }
    
    if (target.classList.contains('codemate-code-element')) {
      this.hideCodeTips();
    }
  }

  handleClick(event) {
    if (!this.isActive) return;

    const target = event.target;
    
    // Handle concept clicks for more detailed explanations
    if (target.classList.contains('codemate-concept')) {
      event.preventDefault();
      this.showDetailedConceptExplanation(target.dataset.concept);
    }
  }

  showConceptExplanation(concept, event) {
    const explanation = this.getConceptExplanation(concept);
    this.showTooltip(explanation, event);
  }

  showCodeTips(element, event) {
    const tips = this.getCodeTips(element.textContent);
    this.showTooltip(tips, event);
  }

  showDetailedConceptExplanation(concept) {
    const explanation = this.getDetailedConceptExplanation(concept);
    this.showDetailedPanel(concept, explanation);
  }

  getConceptExplanation(concept) {
    const explanations = {
      'function': 'A reusable block of code that performs a specific task',
      'variable': 'A container that stores data values',
      'loop': 'A way to repeat code multiple times',
      'condition': 'A statement that checks if something is true or false',
      'array': 'A collection of items stored in a single variable',
      'object': 'A collection of key-value pairs',
      'class': 'A blueprint for creating objects',
      'method': 'A function that belongs to an object or class',
      'parameter': 'A value passed to a function',
      'return': 'A statement that sends a value back from a function',
      'import': 'A way to use code from other files',
      'export': 'A way to make code available to other files',
      'async': 'A way to handle operations that take time',
      'await': 'A way to wait for an async operation to complete',
      'promise': 'An object representing the eventual completion of an operation',
      'callback': 'A function passed as an argument to another function',
      'recursion': 'When a function calls itself',
      'algorithm': 'A step-by-step procedure for solving a problem',
      'data structure': 'A way of organizing and storing data'
    };
    
    return explanations[concept.toLowerCase()] || `A programming concept related to ${concept}`;
  }

  getDetailedConceptExplanation(concept) {
    const detailedExplanations = {
      'function': `
        <h4>Functions in Programming</h4>
        <p>A function is a reusable block of code that performs a specific task. Functions help you organize your code and avoid repetition.</p>
        
        <h5>Basic Function Syntax:</h5>
        <pre><code>function functionName(parameters) {
    // code to execute
    return result;
}</code></pre>
        
        <h5>Example:</h5>
        <pre><code>function addNumbers(a, b) {
    return a + b;
}

let result = addNumbers(5, 3); // result = 8</code></pre>
        
        <h5>Key Benefits:</h5>
        <ul>
          <li>Code reusability</li>
          <li>Better organization</li>
          <li>Easier testing</li>
          <li>Improved readability</li>
        </ul>
      `,
      'variable': `
        <h4>Variables in Programming</h4>
        <p>A variable is a container that stores data values. Variables can hold different types of data like numbers, text, or objects.</p>
        
        <h5>Variable Declaration:</h5>
        <pre><code>let name = "John";        // String
const age = 25;         // Number
var isStudent = true;   // Boolean</code></pre>
        
        <h5>Variable Naming Rules:</h5>
        <ul>
          <li>Use descriptive names</li>
          <li>Start with letter, underscore, or dollar sign</li>
          <li>Case sensitive</li>
          <li>Avoid reserved keywords</li>
        </ul>
      `,
      'loop': `
        <h4>Loops in Programming</h4>
        <p>Loops allow you to repeat code multiple times. They're essential for processing collections of data.</p>
        
        <h5>For Loop:</h5>
        <pre><code>for (let i = 0; i < 5; i++) {
    console.log(i); // Prints 0, 1, 2, 3, 4
}</code></pre>
        
        <h5>While Loop:</h5>
        <pre><code>let i = 0;
while (i < 5) {
    console.log(i);
    i++;
}</code></pre>
        
        <h5>For Each Loop:</h5>
        <pre><code>const numbers = [1, 2, 3, 4, 5];
numbers.forEach(number => {
    console.log(number);
});</code></pre>
      `
    };
    
    return detailedExplanations[concept.toLowerCase()] || `
      <h4>${concept}</h4>
      <p>This is a programming concept that you'll learn more about as you continue your coding journey.</p>
      <p>Check out resources like MDN Web Docs, W3Schools, or freeCodeCamp for detailed explanations.</p>
    `;
  }

  getCodeTips(code) {
    const tips = [
      '💡 Try to understand what each line does',
      '🔍 Look for patterns in the code',
      '📝 Add comments to explain complex logic',
      '🧪 Test your code with different inputs',
      '📚 Read the documentation for functions you use'
    ];
    
    return tips[Math.floor(Math.random() * tips.length)];
  }

  showTooltip(content, event) {
    const tooltip = document.createElement('div');
    tooltip.className = 'codemate-tooltip';
    tooltip.textContent = content;
    
    tooltip.style.left = event.pageX + 10 + 'px';
    tooltip.style.top = event.pageY - 10 + 'px';
    
    document.body.appendChild(tooltip);
    
    setTimeout(() => {
      tooltip.remove();
    }, 3000);
  }

  showDetailedPanel(title, content) {
    const panel = document.createElement('div');
    panel.className = 'codemate-detailed-panel-overlay';
    panel.innerHTML = `
      <div class="codemate-detailed-panel">
        <div class="codemate-detailed-panel-header">
          <h3>${title}</h3>
          <button onclick="this.parentElement.parentElement.parentElement.remove()">×</button>
        </div>
        <div class="codemate-detailed-panel-content">
          ${content}
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  hideConceptExplanation() {
    const tooltip = document.querySelector('.codemate-tooltip');
    if (tooltip) {
      tooltip.remove();
    }
  }

  hideCodeTips() {
    const tooltip = document.querySelector('.codemate-tooltip');
    if (tooltip) {
      tooltip.remove();
    }
  }

  // Public methods
  enableFeatures() {
    this.isActive = true;
    this.initializeFeatures();
    console.log('CodeMate.AI Learning Features enabled');
  }

  disableFeatures() {
    this.isActive = false;
    this.hideAllFeatures();
    console.log('CodeMate.AI Learning Features disabled');
  }

  hideAllFeatures() {
    const elements = document.querySelectorAll('.codemate-tooltip, .codemate-detailed-panel-overlay');
    elements.forEach(el => el.remove());
  }

  getStatus() {
    return {
      isActive: this.isActive,
      learningMode: this.learningMode
    };
  }
}

// Initialize learning features
const learningFeatures = new LearningFeatures();

// Export for external access
window.codemateLearningFeatures = learningFeatures; 