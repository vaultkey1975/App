# Truth Verification App

A web application designed to help users identify propaganda, detect bias, and verify information from multiple perspectives.

## Overview

In an age of misinformation and propaganda, this app provides tools to critically analyze claims and statements. It helps users develop critical thinking skills and provides a framework for fact-checking.

## Features

### 1. **Claim Analysis**
- Enter any claim or statement for automated analysis
- Receive a propaganda risk score (0-100)
- Get detailed breakdown of potential issues

### 2. **Propaganda Detection**
Identifies common propaganda techniques including:
- **Emotional Appeals**: Using fear, anger, or excitement instead of logic
- **Bandwagon**: "Everyone believes this" fallacy
- **Loaded Language**: Emotionally charged words
- **Cherry Picking**: Selective use of data
- **False Dichotomy**: Presenting only two options
- **Ad Hominem**: Attacking people instead of arguments
- **Hasty Generalization**: Broad conclusions from limited examples
- **Appeal to Authority**: Citing authority without evidence

### 3. **Bias Detection**
Analyzes statements for:
- Political leanings (left/right bias)
- Confirmation bias (one-sided presentation)
- Loaded language
- Selection bias
- "Us vs Them" framing

### 4. **Multiple Perspectives Framework**
Encourages checking:
- Scientific/evidence-based views
- Historical context
- Multiple stakeholder perspectives
- Expert analysis
- Data and statistics

### 5. **Verification Guidance**
Provides actionable tips for fact-checking:
- Check multiple independent sources
- Verify dates and context
- Research source credibility
- Look for primary sources
- Check methodology
- Consider alternative explanations

## How It Works

### Automated Analysis

The app analyzes text for various indicators:

1. **Emotional Language Detection**
   - Identifies emotionally charged words
   - Flags excessive use of exclamation marks
   - Detects ALL CAPS usage

2. **Absolute Statement Detection**
   - Identifies words like "always", "never", "everyone"
   - Flags lack of nuance

3. **Conspiracy Language Detection**
   - Identifies phrases like "they don't want you to know"
   - Flags hidden agenda rhetoric

4. **Factual Content Analysis**
   - Checks for specific facts and numbers
   - Identifies lack of detailed information

5. **Divisive Language Detection**
   - Identifies "us vs them" framing
   - Flags polarizing terminology

### Scoring System

- **70-100**: Low propaganda risk - Statement appears relatively neutral
- **40-69**: Medium propaganda risk - Contains some concerning indicators
- **0-39**: High propaganda risk - Multiple propaganda techniques detected

## Installation & Usage

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd App
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the application**
   ```bash
   npm start
   ```

4. **Open in browser**
   - Navigate to `http://localhost:3000`
   - Or open `index.html` directly in your browser

### No Installation Required

You can also open `index.html` directly in any modern web browser without installing anything.

## Usage Guide

1. **Enter a Claim**: Type or paste any statement, claim, or news headline into the text area

2. **Click "Verify Claim"**: The app will analyze the text and display results

3. **Review the Analysis**:
   - **Truth Assessment**: Overall propaganda risk score
   - **Bias Detection**: Identified biases in the statement
   - **Propaganda Indicators**: Specific techniques detected
   - **Multiple Perspectives**: Suggestions for exploring different viewpoints
   - **Verification Tips**: Step-by-step guidance for fact-checking

4. **Take Action**: Use the provided guidance to verify the claim through independent research

## Educational Resources

### Propaganda Techniques Reference

The app educates users about common propaganda techniques:

- **Emotional Appeals**: Manipulation through feelings rather than facts
- **Bandwagon**: Pressure to believe because "everyone does"
- **Loaded Language**: Words chosen to trigger emotional responses
- **Cherry Picking**: Selecting only favorable data
- **False Dichotomy**: Limiting options artificially
- **Ad Hominem**: Personal attacks instead of logical arguments
- **Hasty Generalization**: Jumping to conclusions
- **Appeal to Authority**: Citing credentials without evidence

### Fact-Checking Best Practices

1. **Multiple Sources**: Always verify across at least 3 independent sources
2. **Primary Sources**: Seek original documents and research
3. **Peer-Reviewed Research**: For scientific claims, check academic sources
4. **Check Dates**: Ensure information is current and contextualized
5. **Investigate Authors**: Research credentials and potential conflicts of interest
6. **Consider Bias**: Recognize that all sources have perspectives

## Important Disclaimers

### Limitations

- **Automated Analysis**: This app uses pattern matching and heuristics, not AI
- **Not Definitive**: A high score doesn't guarantee truth; a low score doesn't prove falsehood
- **Context Matters**: The app can't understand context or verify actual facts
- **Human Judgment Required**: Always use critical thinking and independent research

### What This App Does NOT Do

- ❌ Verify factual accuracy of claims
- ❌ Access external databases or fact-checking services
- ❌ Provide definitive truth ratings
- ❌ Replace human critical thinking

### What This App DOES Do

- ✅ Identify propaganda techniques and linguistic patterns
- ✅ Detect potential bias and loaded language
- ✅ Provide framework for critical analysis
- ✅ Educate about common manipulation tactics
- ✅ Guide users through verification process

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Styling**: Modern CSS with responsive design
- **No Backend**: Runs entirely in the browser
- **No External APIs**: All analysis is done client-side

## Privacy

- **No Data Collection**: All analysis happens in your browser
- **No Tracking**: No analytics or user tracking
- **No Network Requests**: App works completely offline
- **No Storage**: Claims are not saved or transmitted

## Contributing

Contributions are welcome! Areas for improvement:

- Additional propaganda technique detection
- More sophisticated bias analysis
- Integration with fact-checking APIs
- Multi-language support
- Improved scoring algorithms
- Additional educational content

## License

MIT License - Feel free to use, modify, and distribute this app.

## Future Enhancements

Potential features for future versions:

- Integration with fact-checking APIs (Snopes, FactCheck.org, etc.)
- Browser extension for real-time analysis
- Historical claim tracking
- Source credibility database
- Machine learning for improved detection
- Community-driven verification
- Mobile app version

## Why This Matters

In today's information landscape:

- **Misinformation spreads rapidly** through social media
- **Propaganda techniques** are increasingly sophisticated
- **Critical thinking skills** are essential for informed citizenship
- **Media literacy** empowers individuals to make better decisions

This app aims to provide tools and education to combat misinformation and promote truth.

## Resources

### Recommended Fact-Checking Sites

- FactCheck.org
- Snopes.com
- PolitiFact.com
- Full Fact (UK)
- AFP Fact Check

### Media Literacy Organizations

- News Literacy Project
- MediaWise
- First Draft
- Center for Media Literacy

### Academic Resources

- Peer-reviewed journals
- University research databases
- Government statistics (census, CDC, etc.)
- Scientific publications

## Contact & Support

For issues, suggestions, or contributions, please open an issue in the repository.

---

**Remember**: This tool is meant to assist, not replace, your own critical thinking. Always verify important information through multiple reliable sources.
