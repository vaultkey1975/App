const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Configuration
const AI_PROVIDER = process.env.AI_PROVIDER || 'anthropic'; // 'anthropic' or 'openai'
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const SEARCH_API_KEY = process.env.SEARCH_API_KEY; // Google Custom Search or SerpAPI
const SEARCH_ENGINE_ID = process.env.SEARCH_ENGINE_ID;

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        aiProvider: AI_PROVIDER,
        hasAIKey: !!(ANTHROPIC_API_KEY || OPENAI_API_KEY),
        hasSearchKey: !!SEARCH_API_KEY
    });
});

// Main research endpoint
app.post('/api/research', async (req, res) => {
    try {
        const { claim } = req.body;

        if (!claim) {
            return res.status(400).json({ error: 'Claim is required' });
        }

        console.log(`Researching claim: ${claim.substring(0, 100)}...`);

        // Step 1: Search for sources
        const sources = await searchForSources(claim);

        // Step 2: Analyze sources with AI
        const aiAnalysis = await analyzeWithAI(claim, sources);

        // Step 3: Assess source credibility
        const credibilityScores = assessSourceCredibility(sources);

        // Step 4: Generate final verdict
        const verdict = generateVerdict(aiAnalysis, credibilityScores);

        res.json({
            claim,
            sources: sources.map((source, idx) => ({
                ...source,
                credibilityScore: credibilityScores[idx]
            })),
            aiAnalysis,
            verdict,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Research error:', error);
        res.status(500).json({
            error: 'Research failed',
            message: error.message
        });
    }
});

// Search for sources about the claim
async function searchForSources(claim) {
    const sources = [];

    try {
        // Try Google Custom Search API
        if (SEARCH_API_KEY && SEARCH_ENGINE_ID) {
            const searchResults = await googleSearch(claim);
            sources.push(...searchResults);
        } else {
            // Fallback to mock sources with guidance
            console.warn('No search API configured. Using example sources.');
            sources.push(...getMockSources(claim));
        }
    } catch (error) {
        console.error('Search error:', error);
        sources.push(...getMockSources(claim));
    }

    return sources.slice(0, 10); // Limit to top 10 sources
}

// Google Custom Search implementation
async function googleSearch(query) {
    try {
        const url = 'https://www.googleapis.com/customsearch/v1';
        const response = await axios.get(url, {
            params: {
                key: SEARCH_API_KEY,
                cx: SEARCH_ENGINE_ID,
                q: `fact check ${query}`,
                num: 10
            },
            timeout: 10000
        });

        return response.data.items?.map(item => ({
            title: item.title,
            url: item.link,
            snippet: item.snippet,
            source: new URL(item.link).hostname
        })) || [];
    } catch (error) {
        console.error('Google search error:', error.message);
        return [];
    }
}

// Mock sources for when API is not configured
function getMockSources(claim) {
    return [
        {
            title: 'Fact-checking resources available',
            url: 'https://www.factcheck.org',
            snippet: 'For live fact-checking, please configure API keys. See README.md',
            source: 'factcheck.org',
            isMock: true
        },
        {
            title: 'Snopes - Fact Checking',
            url: 'https://www.snopes.com',
            snippet: 'Configure SEARCH_API_KEY to enable real-time source searching',
            source: 'snopes.com',
            isMock: true
        },
        {
            title: 'PolitiFact',
            url: 'https://www.politifact.com',
            snippet: 'Configure AI_API_KEY to enable AI-powered analysis',
            source: 'politifact.com',
            isMock: true
        }
    ];
}

// Analyze sources with AI
async function analyzeWithAI(claim, sources) {
    if (!ANTHROPIC_API_KEY && !OPENAI_API_KEY) {
        return getMockAIAnalysis(claim, sources);
    }

    const prompt = buildAnalysisPrompt(claim, sources);

    try {
        if (AI_PROVIDER === 'anthropic' && ANTHROPIC_API_KEY) {
            return await analyzeWithAnthropic(prompt);
        } else if (OPENAI_API_KEY) {
            return await analyzeWithOpenAI(prompt);
        }
    } catch (error) {
        console.error('AI analysis error:', error);
        return getMockAIAnalysis(claim, sources);
    }
}

// Build prompt for AI analysis
function buildAnalysisPrompt(claim, sources) {
    const sourcesText = sources
        .filter(s => !s.isMock)
        .map((s, idx) => `Source ${idx + 1}: ${s.title}\n${s.snippet}\nURL: ${s.url}`)
        .join('\n\n');

    return `You are a fact-checking expert. Analyze the following claim and sources:

CLAIM: "${claim}"

SOURCES FOUND:
${sourcesText || 'No sources available yet. Please provide general analysis based on the claim.'}

Provide a structured analysis in JSON format with the following fields:
{
    "truthRating": "TRUE" | "MOSTLY_TRUE" | "MIXED" | "MOSTLY_FALSE" | "FALSE" | "UNVERIFIABLE",
    "confidence": 0-100,
    "summary": "2-3 sentence summary of findings",
    "evidence": ["array of key evidence points found"],
    "contradictions": ["array of contradicting information found"],
    "context": "important context or nuance",
    "redFlags": ["any propaganda techniques or bias detected"],
    "recommendations": ["specific steps to verify this claim"]
}

Be thorough, objective, and focus on factual accuracy.`;
}

// Anthropic Claude API
async function analyzeWithAnthropic(prompt) {
    try {
        const response = await axios.post(
            'https://api.anthropic.com/v1/messages',
            {
                model: 'claude-3-5-sonnet-20241022',
                max_tokens: 2000,
                messages: [{
                    role: 'user',
                    content: prompt
                }]
            },
            {
                headers: {
                    'x-api-key': ANTHROPIC_API_KEY,
                    'anthropic-version': '2023-06-01',
                    'content-type': 'application/json'
                },
                timeout: 30000
            }
        );

        const content = response.data.content[0].text;
        // Try to extract JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        return {
            truthRating: 'UNVERIFIABLE',
            confidence: 50,
            summary: content.substring(0, 500),
            evidence: [],
            contradictions: [],
            context: '',
            redFlags: [],
            recommendations: []
        };
    } catch (error) {
        console.error('Anthropic API error:', error.message);
        throw error;
    }
}

// OpenAI API
async function analyzeWithOpenAI(prompt) {
    try {
        const response = await axios.post(
            'https://api.openai.com/v1/chat/completions',
            {
                model: 'gpt-4o',
                messages: [{
                    role: 'system',
                    content: 'You are a fact-checking expert that provides structured analysis in JSON format.'
                }, {
                    role: 'user',
                    content: prompt
                }],
                response_format: { type: 'json_object' }
            },
            {
                headers: {
                    'Authorization': `Bearer ${OPENAI_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            }
        );

        return JSON.parse(response.data.choices[0].message.content);
    } catch (error) {
        console.error('OpenAI API error:', error.message);
        throw error;
    }
}

// Mock AI analysis for demo/testing
function getMockAIAnalysis(claim, sources) {
    return {
        truthRating: 'UNVERIFIABLE',
        confidence: 0,
        summary: 'AI analysis requires API configuration. Please add ANTHROPIC_API_KEY or OPENAI_API_KEY to your .env file. This is a demonstration of how the AI analysis would appear.',
        evidence: [
            'Configure API keys to enable real-time fact checking',
            'See .env.example for required configuration',
            'The app will search multiple sources and use AI to verify claims'
        ],
        contradictions: [],
        context: 'To enable AI-powered research: 1) Copy .env.example to .env, 2) Add your API keys, 3) Restart the server',
        redFlags: [],
        recommendations: [
            'Set up API keys for full functionality',
            'Manually verify claims at factcheck.org, snopes.com, and politifact.com',
            'Check multiple independent sources',
            'Look for primary sources and original research'
        ]
    };
}

// Assess credibility of sources
function assessSourceCredibility(sources) {
    return sources.map(source => {
        if (source.isMock) {
            return { score: 0, factors: ['Demo mode - configure API keys'] };
        }

        let score = 50; // Base score
        const factors = [];

        // Trusted fact-checking sites
        const trustedDomains = [
            'factcheck.org', 'snopes.com', 'politifact.com',
            'apnews.com', 'reuters.com', 'bbc.com', 'bbc.co.uk',
            'npr.org', 'pbs.org', 'propublica.org',
            'fullfact.org', 'channel4.com/news/factcheck'
        ];

        const domain = source.source.toLowerCase().replace('www.', '');

        if (trustedDomains.includes(domain)) {
            score += 30;
            factors.push('Established fact-checking organization');
        }

        // Academic or government sources
        if (domain.endsWith('.edu') || domain.endsWith('.gov')) {
            score += 20;
            factors.push('Academic or government source');
        }

        // Peer-reviewed or research
        if (source.title.toLowerCase().includes('study') ||
            source.title.toLowerCase().includes('research')) {
            score += 15;
            factors.push('Contains research or study');
        }

        // Negative indicators
        if (source.url.includes('blog') || source.url.includes('wordpress')) {
            score -= 10;
            factors.push('Personal blog - verify independently');
        }

        return {
            score: Math.max(0, Math.min(100, score)),
            factors
        };
    });
}

// Generate final verdict
function generateVerdict(aiAnalysis, credibilityScores) {
    const avgCredibility = credibilityScores.reduce((sum, c) => sum + c.score, 0) /
                          credibilityScores.length;

    return {
        rating: aiAnalysis.truthRating,
        confidence: aiAnalysis.confidence,
        sourceQuality: avgCredibility,
        recommendation: getRecommendation(aiAnalysis.truthRating, aiAnalysis.confidence, avgCredibility)
    };
}

function getRecommendation(rating, confidence, sourceQuality) {
    if (confidence < 30) {
        return 'Insufficient information to verify. Seek additional sources.';
    }

    if (sourceQuality < 40) {
        return 'Low quality sources found. Verify with established fact-checkers.';
    }

    switch (rating) {
        case 'TRUE':
            return confidence > 80 ? 'Claim appears to be true based on reliable sources.' :
                                    'Likely true, but verify with additional sources.';
        case 'MOSTLY_TRUE':
            return 'Claim is mostly accurate but may lack context or contain minor errors.';
        case 'MIXED':
            return 'Claim contains both true and false elements. Context is important.';
        case 'MOSTLY_FALSE':
            return 'Claim is largely inaccurate. Check fact-checking sources for details.';
        case 'FALSE':
            return confidence > 80 ? 'Claim has been debunked by reliable sources.' :
                                    'Likely false based on available evidence.';
        default:
            return 'Unable to verify. More research needed.';
    }
}

app.listen(PORT, () => {
    console.log(`\n🔍 Truth Verification Server running on port ${PORT}`);
    console.log(`\nConfiguration status:`);
    console.log(`- AI Provider: ${AI_PROVIDER}`);
    console.log(`- AI API Key: ${(ANTHROPIC_API_KEY || OPENAI_API_KEY) ? '✓ Configured' : '✗ Not configured'}`);
    console.log(`- Search API: ${SEARCH_API_KEY ? '✓ Configured' : '✗ Not configured'}`);
    console.log(`\n${!(ANTHROPIC_API_KEY || OPENAI_API_KEY || SEARCH_API_KEY) ?
        '⚠️  Running in demo mode. Configure API keys for full functionality.\n' :
        '✓ APIs configured. Ready for fact-checking!\n'}`);
});
