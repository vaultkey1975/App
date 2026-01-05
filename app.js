// Truth Verification App - Main Logic

document.addEventListener('DOMContentLoaded', () => {
    const claimInput = document.getElementById('claimInput');
    const verifyBtn = document.getElementById('verifyBtn');
    const resultsSection = document.getElementById('resultsSection');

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
});

function analyzeClaim(claim) {
    const resultsSection = document.getElementById('resultsSection');
    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Analyze the claim for various propaganda and bias indicators
    const analysis = {
        propagandaScore: calculatePropagandaScore(claim),
        biasIndicators: detectBias(claim),
        propagandaTechniques: identifyPropagandaTechniques(claim),
        verificationTips: generateVerificationTips(claim),
        perspectives: generatePerspectives(claim)
    };

    displayResults(analysis, claim);
}

function calculatePropagandaScore(claim) {
    const claimLower = claim.toLowerCase();
    let score = 100;
    let reasons = [];

    // Emotional language indicators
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

    // Absolute statements without nuance
    const absoluteWords = [
        'always', 'never', 'everyone', 'nobody', 'all', 'none',
        'everything', 'nothing', 'only', 'totally', 'completely'
    ];
    const absoluteCount = absoluteWords.filter(word => claimLower.includes(word)).length;
    if (absoluteCount > 1) {
        score -= absoluteCount * 8;
        reasons.push(`Uses ${absoluteCount} absolute term(s) - reality is usually more nuanced`);
    }

    // Exclamation marks (excessive emotion)
    const exclamations = (claim.match(/!/g) || []).length;
    if (exclamations > 2) {
        score -= exclamations * 5;
        reasons.push(`Excessive exclamation marks (${exclamations}) - appeals to emotion`);
    }

    // ALL CAPS (shouting)
    const capsWords = claim.match(/\b[A-Z]{3,}\b/g) || [];
    if (capsWords.length > 0) {
        score -= capsWords.length * 7;
        reasons.push(`Contains ${capsWords.length} word(s) in ALL CAPS - may be sensationalizing`);
    }

    // Lack of specific facts or numbers
    const hasNumbers = /\d/.test(claim);
    const hasSpecificDetails = claim.length > 100;
    if (!hasNumbers && !hasSpecificDetails) {
        score -= 15;
        reasons.push('Lacks specific facts, numbers, or detailed information');
    }

    // Conspiracy language
    const conspiracyWords = [
        'they don\'t want you to know', 'wake up', 'sheeple', 'mainstream media',
        'cover-up', 'hidden truth', 'they\'re hiding', 'secret agenda'
    ];
    const conspiracyCount = conspiracyWords.filter(phrase => claimLower.includes(phrase)).length;
    if (conspiracyCount > 0) {
        score -= conspiracyCount * 15;
        reasons.push('Contains conspiracy theory language');
    }

    // Us vs them language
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

    // Political bias indicators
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

    // Confirmation bias (presenting only one side)
    const balanceIndicators = ['however', 'although', 'on the other hand', 'while', 'but'];
    const hasBalance = balanceIndicators.some(indicator => claimLower.includes(indicator));

    if (!hasBalance && claim.length > 50) {
        biases.push({
            type: 'Confirmation Bias',
            description: 'May be presenting only one perspective without acknowledging alternatives',
            severity: 'high'
        });
    }

    // Loaded language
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

    // Selection bias (cherry-picking)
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

    // Bandwagon
    if (claimLower.includes('everyone') || claimLower.includes('everybody') ||
        claimLower.includes('most people') || claimLower.includes('studies show')) {
        techniques.push({
            name: 'Bandwagon Appeal',
            description: 'Appeals to popularity - "everyone believes this" doesn\'t make it true',
            example: 'Look for phrases like "everyone knows" or "most people agree"',
            severity: 'warning'
        });
    }

    // Fear mongering
    const fearWords = ['danger', 'threat', 'risk', 'destroy', 'collapse', 'catastrophe'];
    if (fearWords.some(word => claimLower.includes(word))) {
        techniques.push({
            name: 'Fear Mongering',
            description: 'Uses fear to influence rather than inform with facts',
            example: 'Creates anxiety to prevent rational analysis',
            severity: 'danger'
        });
    }

    // False dichotomy
    if ((claimLower.includes('either') && claimLower.includes('or')) ||
        claimLower.includes('only two')) {
        techniques.push({
            name: 'False Dichotomy',
            description: 'Presents only two options when more exist',
            example: '"You\'re either with us or against us" ignores middle ground',
            severity: 'warning'
        });
    }

    // Ad hominem
    const attackWords = ['stupid', 'idiot', 'fool', 'ignorant', 'moron', 'corrupt'];
    if (attackWords.some(word => claimLower.includes(word))) {
        techniques.push({
            name: 'Ad Hominem Attack',
            description: 'Attacks people instead of addressing arguments',
            example: 'Focuses on character rather than facts',
            severity: 'danger'
        });
    }

    // Appeal to authority without evidence
    if (claimLower.includes('expert') || claimLower.includes('scientist') ||
        claimLower.includes('doctor') || claimLower.includes('study')) {
        techniques.push({
            name: 'Appeal to Authority',
            description: 'References authority figures - verify their credentials and the actual evidence',
            example: 'Check if experts are named and qualified in the relevant field',
            severity: 'caution'
        });
    }

    // Hasty generalization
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
    const tips = [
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

    return tips;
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

function displayResults(analysis, claim) {
    // Display Truth Score
    const truthScore = document.getElementById('truthScore');
    const truthExplanation = document.getElementById('truthExplanation');

    const score = analysis.propagandaScore.score;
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

    let explanationHTML = '<p><strong>Analysis:</strong></p><ul>';
    if (analysis.propagandaScore.reasons.length > 0) {
        analysis.propagandaScore.reasons.forEach(reason => {
            explanationHTML += `<li>${reason}</li>`;
        });
    } else {
        explanationHTML += '<li>No major propaganda indicators detected</li>';
    }
    explanationHTML += '</ul>';
    explanationHTML += '<p><em>Note: This is an automated analysis. Always verify claims with reliable sources.</em></p>';
    truthExplanation.innerHTML = explanationHTML;

    // Display Bias Analysis
    const biasAnalysis = document.getElementById('biasAnalysis');
    let biasHTML = '';
    analysis.biasIndicators.forEach(bias => {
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

    // Display Propaganda Techniques
    const propagandaIndicators = document.getElementById('propagandaIndicators');
    let propagandaHTML = '';
    analysis.propagandaTechniques.forEach(technique => {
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

    // Display Perspectives
    const perspectives = document.getElementById('perspectives');
    let perspectivesHTML = '';
    analysis.perspectives.forEach(persp => {
        perspectivesHTML += `
            <div class="perspective-item">
                <strong>${persp.perspective}</strong>
                <p><em>${persp.question}</em></p>
                <p>→ ${persp.action}</p>
            </div>
        `;
    });
    perspectives.innerHTML = perspectivesHTML;

    // Display Verification Tips
    const verificationTips = document.getElementById('verificationTips');
    let tipsHTML = '';
    analysis.verificationTips.forEach(tip => {
        tipsHTML += `
            <div class="tip-item">
                <strong>${tip.icon} ${tip.tip}</strong>
                <p>${tip.detail}</p>
            </div>
        `;
    });
    verificationTips.innerHTML = tipsHTML;
}
