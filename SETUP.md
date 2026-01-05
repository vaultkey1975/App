# Quick Setup Guide

## Option 1: Client-Only Mode (No Setup Required)

**Perfect for:** Trying out the propaganda detection features immediately

1. Simply open `index.html` in any web browser
2. Start verifying claims instantly
3. Get pattern-based propaganda detection
4. No API keys or server needed

**Features available:**
- ✅ Propaganda pattern detection
- ✅ Bias analysis
- ✅ Propaganda technique identification
- ✅ Educational resources
- ❌ AI-powered fact checking (requires server)

## Option 2: Full AI-Powered Mode (Recommended)

**Perfect for:** Complete fact-checking with AI research

### Step-by-Step Setup (5 minutes)

#### 1. Install Node.js
- Download from [nodejs.org](https://nodejs.org/)
- Version 16+ required

#### 2. Install Dependencies
```bash
npm install
```

#### 3. Get API Keys

**Anthropic Claude** (Recommended - $5 free credit):
1. Visit [console.anthropic.com](https://console.anthropic.com/)
2. Sign up for free account
3. Go to "API Keys"
4. Click "Create Key"
5. Copy the key (starts with `sk-ant-`)

**Google Custom Search** (Optional - 100 free searches/day):
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project
3. Enable "Custom Search API"
4. Create credentials → API Key
5. Go to [programmablesearchengine.google.com](https://programmablesearchengine.google.com/)
6. Create new search engine
7. Get the Search Engine ID

#### 4. Configure Environment
```bash
# Copy the example file
cp .env.example .env

# Edit .env file:
nano .env  # or use any text editor
```

**Add your keys:**
```env
AI_PROVIDER=anthropic
ANTHROPIC_API_KEY=sk-ant-your-key-here
SEARCH_API_KEY=your-google-key-here
SEARCH_ENGINE_ID=your-engine-id-here
```

#### 5. Start the Server
```bash
npm start
```

#### 6. Open in Browser
Navigate to: `http://localhost:3001`

### Verify It's Working

You should see:
- ✅ AI Research: **Fully Configured** (if both keys added)
- OR
- ⚠ AI Research: **Partially Configured** (if only AI key added)

Try this test claim:
```
SHOCKING! EVERYONE knows this is a SCANDAL!
They don't want you to know the truth!
```

You should get:
1. **Pattern Analysis**: Low score (high propaganda risk)
2. **AI Research**: Sources and fact-checking results

## Option 3: AI Without Search

**Setup:**
1. Follow steps 1-3 from Option 2
2. Only add `ANTHROPIC_API_KEY` to `.env`
3. Skip Google Search API

**Features:**
- ✅ Pattern analysis
- ✅ AI analysis (without web search)
- ✅ Demo sources shown
- ⚠️ Limited real-time source finding

## Troubleshooting

### "Cannot find module" error
```bash
npm install
```

### "API key invalid" error
- Check your key in `.env`
- Make sure there are no extra spaces
- Verify the key is active in Anthropic console

### "Port 3001 already in use"
```bash
# Change PORT in .env
PORT=3002
```

### AI Research shows "Offline"
- Make sure server is running (`npm start`)
- Check browser console for errors
- Verify `.env` file exists and has keys

### Search not finding sources
- This is OK if you don't have Google API key
- App will still work with AI analysis
- Demo sources will be shown

## Development Mode

For development with auto-reload:
```bash
npm install -g nodemon  # Install nodemon globally
npm run dev            # Start with auto-reload
```

## Using Different AI Providers

### Switch to OpenAI

1. Get API key from [platform.openai.com](https://platform.openai.com/)
2. Edit `.env`:
```env
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your-openai-key
```

**Costs:**
- Claude: ~$0.003 per verification
- GPT-4: ~$0.01-0.02 per verification

## Next Steps

1. Read [README-AI.md](README-AI.md) for full documentation
2. Try different types of claims
3. Explore the educational sections
4. Learn about propaganda techniques
5. Share the app with friends!

## Support

- **Issues**: [GitHub Issues](https://github.com/...)
- **Questions**: Check README-AI.md first
- **Updates**: Star the repo for updates

---

**Remember**: This tool helps identify propaganda patterns and verify claims, but always use your own critical thinking!
