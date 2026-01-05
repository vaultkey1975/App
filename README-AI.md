# Truth Verification App - AI-Powered Version

🤖 **NEW: AI-Enhanced fact-checking with automated research and source verification**

A comprehensive web application that combines pattern-based propaganda detection with AI-powered fact-checking to help users verify claims and identify misinformation.

## Overview

This app provides a two-tier verification system:

1. **Client-Side Pattern Analysis**: Instant detection of propaganda techniques, bias, and manipulative language
2. **AI-Powered Research**: Automated web search, source evaluation, and fact verification using Claude or GPT-4

## Features

### 🎯 Client-Side Analysis (No Setup Required)

- **Propaganda Detection** - Identifies emotional language, conspiracy theories, divisive framing
- **Bias Detection** - Spots political lean, loaded language, and confirmation bias
- **Technique Identification** - Recognizes bandwagon appeals, fear mongering, ad hominem attacks, and more
- **Educational Resources** - Learn about 8 common propaganda techniques

### 🤖 AI-Powered Research (Requires API Keys)

- **Automated Source Discovery** - Searches the web for relevant fact-checking sources
- **AI Fact Verification** - Uses Claude or GPT-4 to analyze and verify claims
- **Source Credibility Scoring** - Rates sources based on reliability (0-100 scale)
- **Evidence Summary** - Provides clear summary with evidence, contradictions, and context
- **Truth Rating** - TRUE, MOSTLY_TRUE, MIXED, MOSTLY_FALSE, FALSE, or UNVERIFIABLE
- **Confidence Scoring** - Shows AI confidence level (0-100%)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd App
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure API Keys (Optional - for AI features)

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
# Choose your AI provider
AI_PROVIDER=anthropic  # or 'openai'

# Add your API key (get from https://console.anthropic.com/)
ANTHROPIC_API_KEY=sk-ant-xxxxx

# OR use OpenAI (get from https://platform.openai.com/)
# OPENAI_API_KEY=sk-xxxxx

# Add Google Custom Search (optional, for better source finding)
SEARCH_API_KEY=your_google_api_key
SEARCH_ENGINE_ID=your_search_engine_id
```

### 4. Start the Application

**With AI Features** (requires API keys):
```bash
npm start
# Server runs on http://localhost:3001
# Open http://localhost:3001 in your browser
```

**Client-Only Mode** (no API keys needed):
```bash
# Simply open index.html in your browser
# AI features will be disabled, but pattern analysis still works
```

## Getting API Keys

### Anthropic Claude API (Recommended)

1. Visit [https://console.anthropic.com/](https://console.anthropic.com/)
2. Sign up for an account
3. Go to API Keys section
4. Create a new API key
5. Add to `.env` as `ANTHROPIC_API_KEY`

**Cost**: ~$0.003 per claim verification (very affordable)

### OpenAI API (Alternative)

1. Visit [https://platform.openai.com/](https://platform.openai.com/)
2. Create an account
3. Go to API Keys
4. Create a new key
5. Add to `.env` as `OPENAI_API_KEY`

**Cost**: ~$0.01-0.02 per claim verification

### Google Custom Search API (Optional)

For better source discovery:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Custom Search API
3. Create API credentials
4. Create a Custom Search Engine at [https://programmablesearchengine.google.com/](https://programmablesearchengine.google.com/)
5. Add both keys to `.env`

**Free tier**: 100 searches/day

## How It Works

### Two-Tier Verification System

**Tier 1: Pattern Analysis (Client-Side)**
- Runs instantly in your browser
- No API keys required
- Detects linguistic patterns and propaganda techniques
- Scores claim 0-100 for propaganda risk
- Works offline

**Tier 2: AI Research (Server-Side)**
- Requires API keys
- Performs actual fact-checking
- Searches web for relevant sources
- Uses AI to analyze and verify claims
- Provides evidence-based verdict
- Shows source credibility

### The Verification Process

When you click "Verify Claim":

1. **Pattern Analysis** runs immediately
   - Scans for emotional language
   - Detects propaganda techniques
   - Identifies bias indicators
   - Displays propaganda risk score

2. **AI Research** (if enabled)
   - Searches Google for fact-checking sources
   - Finds relevant articles and reports
   - Downloads and analyzes content
   - AI evaluates evidence and contradictions
   - Rates source credibility
   - Generates truth rating with confidence score

3. **Results Displayed**
   - Pattern analysis insights
   - AI verdict (TRUE/FALSE/MIXED/etc.)
   - Evidence found
   - Contradictions noted
   - Source links with credibility scores
   - Recommendations for further verification

## Usage Examples

### Example 1: High Propaganda Claim

**Input:**
```
EVERYONE knows this is SHOCKING! Wake up sheeple!
They don't want you to know the truth about this!
```

**Client Analysis:**
- Propaganda Score: 25/100 (High Risk)
- Detected: Emotional language, conspiracy theory language, ALL CAPS, bandwagon appeal

**AI Research:**
- Rating: Likely FALSE or UNVERIFIABLE
- Finds debunking sources
- Shows lack of credible evidence

### Example 2: Factual Claim

**Input:**
```
A peer-reviewed study published in Nature found a correlation
between increased CO2 levels and ocean acidification over the
past century.
```

**Client Analysis:**
- Propaganda Score: 85/100 (Low Risk)
- Detected: Specific facts, neutral language, appeal to authority (appropriate)

**AI Research:**
- Rating: TRUE or MOSTLY_TRUE
- Finds original study
- Links to peer-reviewed research
- High credibility sources

### Example 3: Mixed Claim

**Input:**
```
Studies show that 87% of experts agree on this approach.
```

**Client Analysis:**
- Propaganda Score: 60/100 (Medium Risk)
- Detected: Possible cherry-picking, appeal to authority, vague "studies show"

**AI Research:**
- Rating: MIXED or UNVERIFIABLE
- Seeks specific studies mentioned
- Checks actual expert consensus
- Notes lack of source specificity

## Configuration Options

### Environment Variables

```env
# Server
PORT=3001                    # Server port (default: 3001)

# AI Provider
AI_PROVIDER=anthropic        # 'anthropic' or 'openai'

# API Keys
ANTHROPIC_API_KEY=           # Your Anthropic key
OPENAI_API_KEY=              # Your OpenAI key
SEARCH_API_KEY=              # Google Custom Search key
SEARCH_ENGINE_ID=            # Google CSE ID
```

### Running Modes

1. **Full Mode** (AI + Pattern Analysis)
   - All API keys configured
   - Complete fact-checking
   - Best results

2. **AI-Only Mode**
   - AI key configured, no search key
   - AI analysis without source search
   - Still very effective

3. **Pattern-Only Mode**
   - No API keys
   - Client-side analysis only
   - Good for offline use

## API Endpoints

If you want to integrate with other services:

### `GET /api/health`
Check server status and configuration

**Response:**
```json
{
  "status": "ok",
  "aiProvider": "anthropic",
  "hasAIKey": true,
  "hasSearchKey": true
}
```

### `POST /api/research`
Perform AI-powered fact-checking

**Request:**
```json
{
  "claim": "Your claim text here"
}
```

**Response:**
```json
{
  "claim": "Your claim text",
  "sources": [...],
  "aiAnalysis": {
    "truthRating": "TRUE|MOSTLY_TRUE|MIXED|MOSTLY_FALSE|FALSE|UNVERIFIABLE",
    "confidence": 85,
    "summary": "...",
    "evidence": [...],
    "contradictions": [...],
    "context": "...",
    "redFlags": [...],
    "recommendations": [...]
  },
  "verdict": {
    "rating": "TRUE",
    "confidence": 85,
    "sourceQuality": 78,
    "recommendation": "..."
  },
  "timestamp": "2024-01-01T12:00:00Z"
}
```

## Architecture

```
┌─────────────────┐
│   Browser       │
│  (index.html)   │
│                 │
│  ┌──────────┐   │
│  │Client-   │   │  Pattern Analysis
│  │Side JS   │◄──┼─────────────────
│  │          │   │  (No API needed)
│  └────┬─────┘   │
│       │         │
└───────┼─────────┘
        │ HTTP POST
        │ /api/research
        ▼
┌─────────────────┐
│   Backend       │
│  (server.js)    │
│                 │
│  ┌──────────┐   │
│  │Source    │   │
│  │Search    │◄──┼── Google Custom Search API
│  └────┬─────┘   │
│       │         │
│  ┌────▼─────┐   │
│  │AI        │   │
│  │Analysis  │◄──┼── Anthropic/OpenAI API
│  └────┬─────┘   │
│       │         │
│  ┌────▼─────┐   │
│  │Credibility│   │
│  │Scoring   │   │
│  └──────────┘   │
└─────────────────┘
```

## Security & Privacy

### Data Handling

- **Client Analysis**: All data stays in your browser
- **AI Research**: Claims sent to backend server
- **API Calls**: Claims sent to AI providers (Anthropic/OpenAI)
- **No Storage**: Claims are never saved or logged
- **No Tracking**: No analytics or user tracking
- **HTTPS**: Use HTTPS in production

### Best Practices

1. **Self-Host**: Run on your own server for maximum privacy
2. **API Keys**: Keep `.env` file secure, never commit to git
3. **Rate Limiting**: Consider adding rate limits for public deployments
4. **CORS**: Configure CORS appropriately for your use case

## Limitations

### What This App DOES

✅ Detects propaganda patterns and manipulative language
✅ Searches for fact-checking sources
✅ Uses AI to analyze and verify claims
✅ Rates source credibility
✅ Provides evidence-based verdicts
✅ Educates about propaganda techniques

### What This App CANNOT Do

❌ Guarantee 100% accuracy (AI can make mistakes)
❌ Access paywalled content
❌ Verify claims about future events
❌ Replace human critical thinking
❌ Fact-check images or videos (text only)
❌ Provide legal or medical advice

### Known Issues

- Search API has daily limits (100/day on free tier)
- AI analysis costs money (small amounts)
- Some sources may be behind paywalls
- Non-English claims may have reduced accuracy
- Very recent events may lack sources

## Development

### Project Structure

```
App/
├── index.html              # Main UI
├── app-enhanced.js         # Frontend logic with AI integration
├── app.js                  # Original client-only version
├── styles.css              # Styling
├── server.js               # Backend API
├── package.json            # Dependencies
├── .env.example            # Environment template
├── .env                    # Your configuration (git-ignored)
└── README-AI.md            # This file
```

### Scripts

```bash
npm start       # Start backend server
npm run dev     # Start with auto-reload (nodemon)
npm run client  # Serve frontend only (no AI)
```

### Adding New Features

Want to contribute? Here are some ideas:

- [ ] Image and video analysis
- [ ] Multi-language support
- [ ] Fact-checking history
- [ ] Chrome extension
- [ ] Mobile app
- [ ] Real-time monitoring of social media
- [ ] Community-driven verification
- [ ] Integration with more fact-checking APIs

## Troubleshooting

### "AI Research: Offline"

**Problem**: Backend server not running
**Solution**: Run `npm start` to start the server

### "Demo Mode" Message

**Problem**: API keys not configured
**Solution**: Add API keys to `.env` file

### Search Not Finding Sources

**Problem**: No search API configured
**Solution**: Add Google Custom Search API keys or use demo mode

### AI Analysis Slow

**Problem**: AI processing takes time (10-30 seconds)
**Solution**: This is normal, wait for results

### "Invalid API Key" Error

**Problem**: API key incorrect or expired
**Solution**: Check your API key in `.env` file

### CORS Errors

**Problem**: Frontend and backend on different domains
**Solution**: Update CORS configuration in `server.js`

## Cost Analysis

### Typical Usage Costs

**Per Claim Verification:**
- Anthropic Claude: ~$0.003-0.005
- OpenAI GPT-4: ~$0.01-0.02
- Google Search: Free (100/day limit)

**Monthly Costs (100 claims/month):**
- With Claude: ~$0.30-0.50
- With GPT-4: ~$1-2
- Very affordable for personal use!

### Free Tier Options

- **Pattern Analysis**: Completely free, unlimited
- **Google Search**: 100 searches/day free
- **AI**: Pay-as-you-go (no subscription needed)

## Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - feel free to use, modify, and distribute.

## Acknowledgments

- **Anthropic** for Claude AI
- **OpenAI** for GPT models
- **Google** for Custom Search API
- **Fact-checking organizations** for inspiration

## Support & Contact

- **Issues**: Open an issue on GitHub
- **Discussions**: Use GitHub Discussions
- **Security**: Email security issues privately

---

## Quick Start Guide

**Just want to try it? Here's the fastest path:**

1. `git clone <repo> && cd App`
2. `npm install`
3. `cp .env.example .env`
4. Add `ANTHROPIC_API_KEY` to `.env` (get free trial at console.anthropic.com)
5. `npm start`
6. Open `http://localhost:3001`
7. Try: "EVERYONE knows vaccines cause autism!" (spoiler: they don't)
8. See both pattern analysis AND AI fact-checking in action!

**No API keys?** Just open `index.html` in your browser for pattern analysis mode.

---

Remember: This tool assists your judgment, it doesn't replace it. Always think critically and verify important information through multiple sources.
