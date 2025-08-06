# FixMate.ai - Learning Assistant

A Chrome extension designed to help beginner developers learn programming through AI-powered code analysis, explanations, and educational features.

## 🎯 Purpose

FixMate.ai is an educational tool that helps beginner developers:
- Understand code through detailed explanations
- Learn programming concepts with interactive features
- Get suggestions for code improvements
- Access learning resources and best practices
- Develop better coding skills through guided learning

## ✨ Features

### 🔍 Code Analysis
- Analyze selected code on any webpage
- Get detailed explanations of what the code does
- Identify potential issues and bugs
- Receive suggestions for improvements
- Learn best practices and patterns

### 📚 Educational Features
- **Interactive Learning**: Hover over code elements for helpful tips
- **Concept Explanations**: Click on programming terms for detailed explanations
- **Learning Resources**: Quick access to documentation and tutorials
- **Best Practices**: Learn coding standards and common patterns
- **Debugging Help**: Get assistance with common programming errors

### ⌨️ Keyboard Shortcuts
- `Ctrl+Shift+F`: Analyze selected code
- `Ctrl+Shift+E`: Explain selected code
- `Ctrl+Shift+H`: Get programming help
- `Ctrl+Enter`: Ask questions in the popup

## 🚀 Installation

1. **Install the Extension**:
   - Download or clone this repository
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the extension folder

2. **Get Your Free API Key**:
   - Click the FixMate.ai extension icon
   - Follow the instructions in the popup to get your free Gemini API key
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the key and paste it in the extension

3. **Configure the Extension**:
   - Enter your Gemini API key in the extension popup
   - Click "Save API Key"
   - Click "Test Connection" to verify setup

## 📖 How to Use

### Basic Usage
1. **Analyze Code**: Select any code on a webpage and press `Ctrl+Shift+F`
2. **Get Explanations**: Select code and press `Ctrl+Shift+E` for detailed explanations
3. **Ask Questions**: Use the popup to ask programming questions
4. **Interactive Learning**: Hover over highlighted programming concepts for quick explanations

### Advanced Features
- **Paste Code**: Use the popup to analyze larger code snippets
- **Learning Resources**: Access curated learning materials and documentation
- **Best Practices**: Learn industry-standard coding practices
- **Concept Library**: Explore programming concepts with detailed explanations

## 🎓 Learning Paths

The extension provides educational content for:
- **JavaScript**: Modern ES6+ features, async programming, DOM manipulation
- **Python**: Data structures, algorithms, web development, data science
- **Web Development**: HTML, CSS, responsive design, accessibility
- **Programming Concepts**: Variables, functions, loops, objects, classes
- **Best Practices**: Code organization, testing, debugging, performance

## 🔧 Technical Details

### Architecture
- **Content Scripts**: Handle webpage interactions and code selection
- **Background Script**: Manages API calls and extension state
- **Popup Interface**: User-friendly settings and code input
- **Learning Features**: Interactive educational components

### API Integration
- Uses Google's Gemini AI model for code analysis
- Secure API key storage in Chrome's sync storage
- Educational prompts designed for beginner developers

### Browser Compatibility
- Chrome 88+
- Chromium-based browsers (Edge, Brave, etc.)
- Requires activeTab, storage, and scripting permissions

## 🛡️ Privacy & Security

- **No Data Collection**: The extension doesn't collect or store personal data
- **Local Processing**: Code analysis happens locally when possible
- **Secure API**: Uses Google's secure Gemini API with your own API key
- **API Key Security**: Your API key is stored locally in Chrome's sync storage and is never shared or transmitted to any third-party servers
- **User Control**: You have complete control over your API key and can delete it at any time
- **Transparent**: All code is open source and can be reviewed

## 🤝 Contributing

We welcome contributions to improve the learning experience:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Setup
```bash
# Clone the repository
git clone https://github.com/KurraSaiKiran/FixMate.ai-Extension.git

# Navigate to the directory
cd FixMate.ai-Extension

# Load in Chrome
# 1. Open chrome://extensions/
# 2. Enable Developer mode
# 3. Click "Load unpacked"
# 4. Select the FixMate.ai-Extension folder
```

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Gemini AI**: For providing the AI capabilities
- **Chrome Extensions API**: For the extension framework
- **Open Source Community**: For inspiration and best practices

## 📞 Support

If you encounter any issues or have questions:
- **GitHub Issues**: Report bugs or request features
- **Documentation**: Check the inline help and tooltips
- **Community**: Join our discussions for help and tips

## 🎯 Roadmap

Future features planned:
- **Multi-language Support**: Support for more programming languages
- **Code Templates**: Pre-built code snippets for common tasks
- **Learning Paths**: Structured learning journeys for different topics
- **Progress Tracking**: Monitor your learning progress
- **Community Features**: Share and learn from other developers

---

**FixMate.ai** - Empowering beginner developers to learn and grow through intelligent code assistance. 