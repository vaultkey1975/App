// Truth Verification App - AI-Enhanced Version
// This file contains both client-side analysis and AI-powered research

const API_URL = 'http://localhost:3001/api';
let aiResearchEnabled = false;

document.addEventListener('DOMContentLoaded', async () => {
    const claimInput = document.getElementById('claimInput');
    const verifyBtn = document.getElementById('verifyBtn');
    const aiToggle = document.getElementById('aiToggle');
    const resultsSection = document.getElementById('resultsSection');

    // Check if AI backend is available
    await checkAIAvailability();

    verifyBtn.addEventListener('click', () => {
        const claim = claimInput.value.trim();
        if (claim) {
            analyzeClaim(claim);
        } else {
            alert('Please enter a claim to verify');
        }
    });

    claimInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            verifyBtn.click();
        }
    });

    if (aiToggle) {
        aiToggle.addEventListener('change', (e) => {
            aiResearchEnabled = e.target.checked;
            updateAIStatus();
        });
    }
});

async function checkAIAvailability() {
    try {
        const response = await fetch(`${API_URL}/health`, { timeout: 3000 });
        const data = await response.json();

        aiResearchEnabled = data.status === 'ok';
        updateAIStatus(data);

        return data;
    } catch (error) {
        console.warn('AI backend not available:', error.message);
        aiResearchEnabled = false;
        updateAIStatus({ status: 'offline' });
        return null;
    }
}

function updateAIStatus(status = null) {
    const statusElement = document.getElementById('aiStatus');
    const aiToggle = document.getElementById('aiToggle');

    if (!statusElement) return;

    if (aiResearchEnabled && status && status.status === 'ok') {
        const hasAI = status.hasAIKey;
        const hasSearch = status.hasSearchKey;

        if (hasAI && hasSearch) {
            statusElement.innerHTML = '✓ AI Research: <span class="status-active">Fully Configured</span>';
            statusElement.className = 'ai-status active';
        } else if (hasAI || hasSearch) {
            statusElement.innerHTML = '⚠ AI Research: <span class="status-partial">Partially Configured</span>';
            statusElement.className = 'ai-status partial';
        } else {
            statusElement.innerHTML = '○ AI Research: <span class="status-demo">Demo Mode</span>';
            statusElement.className = 'ai-status demo';
        }
    } else {
        statusElement.innerHTML = '✗ AI Research: <span class="status-offline">Offline</span>';
        statusElement.className = 'ai-status offline';
    }

    if (aiToggle) {
        aiToggle.checked = aiResearchEnabled;
    }
}

async function analyzeClaim(claim) {
    const resultsSection = document.getElementById('resultsSection');
    const verifyBtn = document.getElementById('verifyBtn');

    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Show loading state
    verifyBtn.disabled = true;
    verifyBtn.innerHTML = '<span class="loading"></span> Analyzing...';

    try {
        // Always run client-side analysis
        const clientAnalysis = {
            propagandaScore: calculatePropagandaScore(claim),
            biasIndicators: detectBias(claim),
            propagandaTechniques: identifyPropagandaTechniques(claim),
            verificationTips: generateVerificationTips(claim),
            perspectives: generatePerspectives(claim)
        };

        // Run AI research if enabled
        let aiResearch = null;
        if (aiResearchEnabled) {
            try {
                aiResearch = await performAIResearch(claim);
            } catch (error) {
                console.error('AI research failed:', error);
                showNotification('AI research unavailable, showing pattern analysis only', 'warning');
            }
        }

        displayResults(clientAnalysis, claim, aiResearch);

    } finally {
        verifyBtn.disabled = false;
        verifyBtn.innerHTML = 'Verify Claim';
    }
}

async function performAIResearch(claim) {
    const response = await fetch(`${API_URL}/research`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ claim }),
        timeout: 60000 // 60 second timeout for AI research
    });

    if (!response.ok) {
        throw new Error(`AI research failed: ${response.statusText}`);
    }

    return await response.json();
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// [Include all the original analysis functions from app.js]
// I'll keep them here but won't duplicate the entire file content
// These functions remain the same:
// - calculatePropagandaScore
// - detectBias
// - identifyPropagandaTechniques
// - generateVerificationTips
// - generatePerspectives

// Enhanced displayResults function that shows both client analysis and AI research
function displayResults(clientAnalysis, claim, aiResearch = null) {
    // Display client-side Truth Score
    displayTruthScore(clientAnalysis.propagandaScore);

    // Display AI Research Results if available
    if (aiResearch) {
        displayAIResearch(aiResearch);
    }

    // Display Bias Analysis
    displayBiasAnalysis(clientAnalysis.biasIndicators);

    // Display Propaganda Techniques
    displayPropagandaTechniques(clientAnalysis.propagandaTechniques);

    // Display Perspectives
    displayPerspectives(clientAnalysis.perspectives);

    // Display Verification Tips
    displayVerificationTips(clientAnalysis.verificationTips);
}

function displayAIResearch(aiResearch) {
    const container = document.getElementById('aiResearchResults');
    if (!container) return;

    container.classList.remove('hidden');

    // Display AI Verdict
    const verdictElement = document.getElementById('aiVerdict');
    if (verdictElement && aiResearch.verdict) {
        const rating = aiResearch.verdict.rating;
        const confidence = aiResearch.verdict.confidence;
        const ratingClass = getRatingClass(rating);

        verdictElement.innerHTML = `
            <div class="verdict-badge ${ratingClass}">
                <div class="verdict-rating">${formatRating(rating)}</div>
                <div class="verdict-confidence">Confidence: ${confidence}%</div>
            </div>
            <p class="verdict-recommendation">${aiResearch.verdict.recommendation}</p>
        `;
    }

    // Display AI Analysis Summary
    const summaryElement = document.getElementById('aiSummary');
    if (summaryElement && aiResearch.aiAnalysis) {
        const analysis = aiResearch.aiAnalysis;

        let summaryHTML = `<p><strong>Summary:</strong> ${analysis.summary}</p>`;

        if (analysis.evidence && analysis.evidence.length > 0) {
            summaryHTML += '<div class="evidence-section"><strong>Evidence Found:</strong><ul>';
            analysis.evidence.forEach(ev => {
                summaryHTML += `<li>${ev}</li>`;
            });
            summaryHTML += '</ul></div>';
        }

        if (analysis.contradictions && analysis.contradictions.length > 0) {
            summaryHTML += '<div class="contradiction-section"><strong>Contradictions:</strong><ul>';
            analysis.contradictions.forEach(con => {
                summaryHTML += `<li>${con}</li>`;
            });
            summaryHTML += '</ul></div>';
        }

        if (analysis.context) {
            summaryHTML += `<div class="context-section"><strong>Context:</strong><p>${analysis.context}</p></div>`;
        }

        if (analysis.redFlags && analysis.redFlags.length > 0) {
            summaryHTML += '<div class="redflag-section"><strong>Red Flags:</strong><ul>';
            analysis.redFlags.forEach(flag => {
                summaryHTML += `<li class="warning-indicator">${flag}</li>`;
            });
            summaryHTML += '</ul></div>';
        }

        summaryElement.innerHTML = summaryHTML;
    }

    // Display Sources Found
    const sourcesElement = document.getElementById('aiSources');
    if (sourcesElement && aiResearch.sources) {
        let sourcesHTML = '';

        aiResearch.sources.forEach(source => {
            const credScore = source.credibilityScore?.score || 0;
            const credClass = credScore > 70 ? 'high-cred' :
                            credScore > 40 ? 'medium-cred' : 'low-cred';

            sourcesHTML += `
                <div class="source-card ${credClass}">
                    <div class="source-header">
                        <h4><a href="${source.url}" target="_blank" rel="noopener noreferrer">${source.title}</a></h4>
                        <span class="credibility-badge">${credScore}/100</span>
                    </div>
                    <p class="source-snippet">${source.snippet}</p>
                    <div class="source-meta">
                        <span class="source-domain">${source.source}</span>
                        ${source.credibilityScore?.factors?.map(f =>
                            `<span class="cred-factor">${f}</span>`
                        ).join('') || ''}
                    </div>
                </div>
            `;
        });

        sourcesElement.innerHTML = sourcesHTML || '<p class="text-muted">No sources found</p>';
    }
}

function getRatingClass(rating) {
    switch(rating) {
        case 'TRUE': return 'rating-true';
        case 'MOSTLY_TRUE': return 'rating-mostly-true';
        case 'MIXED': return 'rating-mixed';
        case 'MOSTLY_FALSE': return 'rating-mostly-false';
        case 'FALSE': return 'rating-false';
        default: return 'rating-unverifiable';
    }
}

function formatRating(rating) {
    return rating.replace(/_/g, ' ');
}

// Original functions from app.js (keeping them for client-side analysis)
function calculatePropagandaScore(claim) {
    const claimLower = claim.toLowerCase();
    let score = 100;
    let reasons = [];

    const emotionalWords = [
        'shocking', 'outrageous', 'devastating', 'incredible', 'unbelievable',
        'terrifying', 'amazing', 'disgusting', 'horrifying', 'sensational',
        'stunning', 'explosive', 'alarming', 'catastrophic', 'miracle'
    ];
    const emotionalCount = emotionalWords.filter(word => claimLower.includes(word)).length;
    if (emotionalCount > 0) {
        score -= emotionalCount * 10;
        reasons.push(`Contains ${emotionalCount} emotional trigger word(s)`);
    }

    const absoluteWords = [
        'always', 'never', 'everyone', 'nobody', 'all', 'none',
        'everything', 'nothing', 'only', 'totally', 'completely'
    ];
    const absoluteCount = absoluteWords.filter(word => claimLower.includes(word)).length;
    if (absoluteCount > 1) {
        score -= absoluteCount * 8;
        reasons.push(`Uses ${absoluteCount} absolute term(s) - reality is usually more nuanced`);
    }

    const exclamations = (claim.match(/!/g) || []).length;
    if (exclamations > 2) {
        score -= exclamations * 5;
        reasons.push(`Excessive exclamation marks (${exclamations}) - appeals to emotion`);
    }

    const capsWords = claim.match(/\b[A-Z]{3,}\b/g) || [];
    if (capsWords.length > 0) {
        score -= capsWords.length * 7;
        reasons.push(`Contains ${capsWords.length} word(s) in ALL CAPS - may be sensationalizing`);
    }

    const hasNumbers = /\d/.test(claim);
    const hasSpecificDetails = claim.length > 100;
    if (!hasNumbers && !hasSpecificDetails) {
        score -= 15;
        reasons.push('Lacks specific facts, numbers, or detailed information');
    }

    const conspiracyWords = [
        'they don\'t want you to know', 'wake up', 'sheeple', 'mainstream media',
        'cover-up', 'hidden truth', 'they\'re hiding', 'secret agenda'
    ];
    const conspiracyCount = conspiracyWords.filter(phrase => claimLower.includes(phrase)).length;
    if (conspiracyCount > 0) {
        score -= conspiracyCount * 15;
        reasons.push('Contains conspiracy theory language');
    }

    const divisiveWords = ['them', 'they', 'those people', 'enemies', 'traitors'];
    const divisiveCount = divisiveWords.filter(word => claimLower.includes(word)).length;
    if (divisiveCount > 1) {
        score -= divisiveCount * 8;
        reasons.push('Uses divisive "us vs them" framing');
    }

    score = Math.max(0, Math.min(100, score));
    return { score, reasons };
}

function detectBias(claim) {
    const claimLower = claim.toLowerCase();
    const biases = [];

    const leftLeaningTerms = ['progressive', 'social justice', 'inequality', 'corporate greed'];
    const rightLeaningTerms = ['traditional values', 'free market', 'liberal agenda', 'freedom'];

    const leftCount = leftLeaningTerms.filter(term => claimLower.includes(term)).length;
    const rightCount = rightLeaningTerms.filter(term => claimLower.includes(term)).length;

    if (leftCount > rightCount && leftCount > 0) {
        biases.push({
            type: 'Political Lean',
            description: 'Statement appears to have progressive/left-leaning framing',
            severity: 'medium'
        });
    } else if (rightCount > leftCount && rightCount > 0) {
        biases.push({
            type: 'Political Lean',
            description: 'Statement appears to have conservative/right-leaning framing',
            severity: 'medium'
        });
    }

    const balanceIndicators = ['however', 'although', 'on the other hand', 'while', 'but'];
    const hasBalance = balanceIndicators.some(indicator => claimLower.includes(indicator));

    if (!hasBalance && claim.length > 50) {
        biases.push({
            type: 'Confirmation Bias',
            description: 'May be presenting only one perspective without acknowledging alternatives',
            severity: 'high'
        });
    }

    const loadedTerms = [
        'corrupt', 'evil', 'dangerous', 'radical', 'extremist',
        'hero', 'patriot', 'genius', 'brilliant', 'perfect'
    ];
    const loadedCount = loadedTerms.filter(term => claimLower.includes(term)).length;

    if (loadedCount > 0) {
        biases.push({
            type: 'Loaded Language',
            description: `Uses ${loadedCount} emotionally charged term(s) instead of neutral language`,
            severity: 'high'
        });
    }

    const cherryPickingPhrases = ['only', 'just', 'simply', 'merely', 'studies show'];
    const cherryPickingCount = cherryPickingPhrases.filter(phrase => claimLower.includes(phrase)).length;

    if (cherryPickingCount > 1) {
        biases.push({
            type: 'Possible Cherry-Picking',
            description: 'May be selecting specific examples while ignoring broader context',
            severity: 'medium'
        });
    }

    if (biases.length === 0) {
        biases.push({
            type: 'Low Bias Detected',
            description: 'Statement appears relatively neutral, but always verify with multiple sources',
            severity: 'low'
        });
    }

    return biases;
}

function identifyPropagandaTechniques(claim) {
    const claimLower = claim.toLowerCase();
    const techniques = [];

    if (claimLower.includes('everyone') || claimLower.includes('everybody') ||
        claimLower.includes('most people') || claimLower.includes('studies show')) {
        techniques.push({
            name: 'Bandwagon Appeal',
            description: 'Appeals to popularity - "everyone believes this" doesn\'t make it true',
            example: 'Look for phrases like "everyone knows" or "most people agree"',
            severity: 'warning'
        });
    }

    const fearWords = ['danger', 'threat', 'risk', 'destroy', 'collapse', 'catastrophe'];
    if (fearWords.some(word => claimLower.includes(word))) {
        techniques.push({
            name: 'Fear Mongering',
            description: 'Uses fear to influence rather than inform with facts',
            example: 'Creates anxiety to prevent rational analysis',
            severity: 'danger'
        });
    }

    if ((claimLower.includes('either') && claimLower.includes('or')) ||
        claimLower.includes('only two')) {
        techniques.push({
            name: 'False Dichotomy',
            description: 'Presents only two options when more exist',
            example: '"You\'re either with us or against us" ignores middle ground',
            severity: 'warning'
        });
    }

    const attackWords = ['stupid', 'idiot', 'fool', 'ignorant', 'moron', 'corrupt'];
    if (attackWords.some(word => claimLower.includes(word))) {
        techniques.push({
            name: 'Ad Hominem Attack',
            description: 'Attacks people instead of addressing arguments',
            example: 'Focuses on character rather than facts',
            severity: 'danger'
        });
    }

    if (claimLower.includes('expert') || claimLower.includes('scientist') ||
        claimLower.includes('doctor') || claimLower.includes('study')) {
        techniques.push({
            name: 'Appeal to Authority',
            description: 'References authority figures - verify their credentials and the actual evidence',
            example: 'Check if experts are named and qualified in the relevant field',
            severity: 'caution'
        });
    }

    if ((claimLower.includes('all') || claimLower.includes('every')) &&
        !claimLower.includes('not all')) {
        techniques.push({
            name: 'Hasty Generalization',
            description: 'Draws broad conclusions from limited examples',
            example: 'One example doesn\'t prove a universal truth',
            severity: 'warning'
        });
    }

    if (techniques.length === 0) {
        techniques.push({
            name: 'No Obvious Propaganda Techniques',
            description: 'No common propaganda techniques detected in this statement',
            example: 'Still verify facts from multiple independent sources',
            severity: 'safe'
        });
    }

    return techniques;
}

function generateVerificationTips(claim) {
    return [
        {
            icon: '🔍',
            tip: 'Check at least 3 independent sources',
            detail: 'Verify this claim across multiple unrelated news sources or databases'
        },
        {
            icon: '📅',
            tip: 'Verify the date and context',
            detail: 'Ensure information is current and hasn\'t been taken out of historical context'
        },
        {
            icon: '👤',
            tip: 'Research the source\'s credibility',
            detail: 'Investigate who is making this claim and their potential motivations'
        },
        {
            icon: '🔬',
            tip: 'Look for primary sources',
            detail: 'Find the original research, document, or statement rather than interpretations'
        },
        {
            icon: '📊',
            tip: 'Check the methodology',
            detail: 'If data is cited, examine how it was collected and analyzed'
        },
        {
            icon: '⚖️',
            tip: 'Consider alternative explanations',
            detail: 'Look for perspectives that challenge or provide context to this claim'
        }
    ];
}

function generatePerspectives(claim) {
    return [
        {
            perspective: 'Scientific/Evidence-Based View',
            question: 'What does peer-reviewed research say about this claim?',
            action: 'Search academic databases and scientific journals'
        },
        {
            perspective: 'Historical Context',
            question: 'How has this issue been understood or addressed in the past?',
            action: 'Research the historical background and evolution of this topic'
        },
        {
            perspective: 'Multiple Stakeholder Views',
            question: 'Who is affected by this, and what are their perspectives?',
            action: 'Seek out voices from different groups impacted by this issue'
        },
        {
            perspective: 'Expert Analysis',
            question: 'What do qualified experts in relevant fields say?',
            action: 'Find analysis from credentialed experts with no conflicts of interest'
        },
        {
            perspective: 'Data and Statistics',
            question: 'What do reliable statistics and data show?',
            action: 'Check government databases, research institutions, and verified statistics'
        }
    ];
}

// Display functions
function displayTruthScore(propagandaScore) {
    const truthScore = document.getElementById('truthScore');
    const truthExplanation = document.getElementById('truthExplanation');

    const score = propagandaScore.score;
    let scoreClass = 'score-low';
    let scoreText = 'High Propaganda Risk';

    if (score >= 70) {
        scoreClass = 'score-high';
        scoreText = 'Low Propaganda Risk';
    } else if (score >= 40) {
        scoreClass = 'score-medium';
        scoreText = 'Medium Propaganda Risk';
    }

    truthScore.className = `truth-score ${scoreClass}`;
    truthScore.innerHTML = `${score}/100 - ${scoreText}`;

    let explanationHTML = '<p><strong>Pattern Analysis:</strong></p><ul>';
    if (propagandaScore.reasons.length > 0) {
        propagandaScore.reasons.forEach(reason => {
            explanationHTML += `<li>${reason}</li>`;
        });
    } else {
        explanationHTML += '<li>No major propaganda indicators detected</li>';
    }
    explanationHTML += '</ul>';
    explanationHTML += '<p><em>Note: This is pattern-based analysis. See AI research results for fact verification.</em></p>';
    truthExplanation.innerHTML = explanationHTML;
}

function displayBiasAnalysis(biasIndicators) {
    const biasAnalysis = document.getElementById('biasAnalysis');
    let biasHTML = '';
    biasIndicators.forEach(bias => {
        const severityClass = bias.severity === 'high' ? 'warning-indicator' :
                             bias.severity === 'medium' ? 'caution-indicator' : 'safe-indicator';
        biasHTML += `
            <div class="indicator-item ${severityClass}">
                <strong>${bias.type}</strong>
                <p>${bias.description}</p>
            </div>
        `;
    });
    biasAnalysis.innerHTML = biasHTML;
}

function displayPropagandaTechniques(propagandaTechniques) {
    const propagandaIndicators = document.getElementById('propagandaIndicators');
    let propagandaHTML = '';
    propagandaTechniques.forEach(technique => {
        const severityClass = technique.severity === 'danger' ? 'warning-indicator' :
                             technique.severity === 'warning' ? 'caution-indicator' : 'safe-indicator';
        propagandaHTML += `
            <div class="indicator-item ${severityClass}">
                <strong>${technique.name}</strong>
                <p>${technique.description}</p>
                <small><em>${technique.example}</em></small>
            </div>
        `;
    });
    propagandaIndicators.innerHTML = propagandaHTML;
}

function displayPerspectives(perspectives) {
    const perspectivesElement = document.getElementById('perspectives');
    let perspectivesHTML = '';
    perspectives.forEach(persp => {
        perspectivesHTML += `
            <div class="perspective-item">
                <strong>${persp.perspective}</strong>
                <p><em>${persp.question}</em></p>
                <p>→ ${persp.action}</p>
            </div>
        `;
    });
    perspectivesElement.innerHTML = perspectivesHTML;
}

function displayVerificationTips(verificationTips) {
    const tipsElement = document.getElementById('verificationTips');
    let tipsHTML = '';
    verificationTips.forEach(tip => {
        tipsHTML += `
            <div class="tip-item">
                <strong>${tip.icon} ${tip.tip}</strong>
                <p>${tip.detail}</p>
            </div>
        `;
    });
    tipsElement.innerHTML = tipsHTML;
}
