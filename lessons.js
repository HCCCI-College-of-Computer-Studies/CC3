// ================================================
// CCS: Computer Programming 2 - Interactive Features
// ================================================

// Quiz functionality
function checkAnswer(questionId, correctAnswer) {
    const question = document.getElementById(questionId);
    const options = question.querySelectorAll('.quiz-options label');
    const selected = question.querySelector('input[type="radio"]:checked');
    const feedback = question.querySelector('.feedback');
    
    if (!selected) {
        alert('Please select an answer.');
        return;
    }
    
    const selectedValue = selected.value;
    
    // Reset all options
    options.forEach(option => {
        option.classList.remove('correct', 'incorrect');
    });
    
    // Mark correct and incorrect
    options.forEach(option => {
        const input = option.querySelector('input');
        if (input.value === correctAnswer) {
            option.classList.add('correct');
        } else if (input.checked) {
            option.classList.add('incorrect');
        }
    });
    
    // Show feedback
    if (selectedValue === correctAnswer) {
        feedback.className = 'feedback correct';
        feedback.textContent = '✓ Correct! Well done.';
    } else {
        feedback.className = 'feedback incorrect';
        feedback.textContent = '✗ Incorrect. The correct answer is highlighted above.';
    }
}

// Predict output functionality
function checkPrediction(inputId, expectedOutput, feedbackId) {
    const input = document.getElementById(inputId);
    const feedback = document.getElementById(feedbackId);
    const userAnswer = input.value.trim();
    
    if (!userAnswer) {
        alert('Please enter your prediction.');
        return;
    }
    
    // Normalize both answers for comparison
    const normalizedUser = userAnswer.replace(/\s+/g, ' ').trim();
    const normalizedExpected = expectedOutput.replace(/\s+/g, ' ').trim();
    
    if (normalizedUser === normalizedExpected) {
        feedback.className = 'feedback correct';
        feedback.innerHTML = '✓ Correct! The output is:<br><code>' + expectedOutput + '</code>';
    } else {
        feedback.className = 'feedback incorrect';
        feedback.innerHTML = '✗ Not quite. The expected output is:<br><code>' + expectedOutput + '</code>';
    }
}

// Show answer functionality
function showAnswer(answerId) {
    const answer = document.getElementById(answerId);
    if (answer.style.display === 'none' || answer.style.display === '') {
        answer.style.display = 'block';
    } else {
        answer.style.display = 'none';
    }
}

// Tab functionality
function openTab(evt, tabName) {
    const tabcontent = document.getElementsByClassName('tab-content');
    for (let i = 0; i < tabcontent.length; i++) {
        tabcontent[i].classList.remove('active');
    }
    
    const tablinks = document.getElementsByClassName('tab-btn');
    for (let i = 0; i < tablinks.length; i++) {
        tablinks[i].classList.remove('active');
    }
    
    document.getElementById(tabName).classList.add('active');
    evt.currentTarget.classList.add('active');
}

// Collapsible functionality
document.addEventListener('DOMContentLoaded', function() {
    const collapsibles = document.querySelectorAll('.collapsible-header');
    
    collapsibles.forEach(header => {
        header.addEventListener('click', function() {
            this.parentElement.classList.toggle('active');
        });
    });
    
    // Progress bar
    updateProgressBar();
    window.addEventListener('scroll', updateProgressBar);
    
    // Auto-highlight unhighlighted code blocks (must run before copy buttons alter labels)
    try { autoHighlightCode(); } catch(e) { console.error('autoHighlightCode:', e); }
    
    // Add copy buttons to code examples
    try { addCopyButtons(); } catch(e) { console.error('addCopyButtons:', e); }
    
    // Add line numbers to code blocks
    try { addLineNumbers(); } catch(e) { console.error('addLineNumbers:', e); }
});

function updateProgressBar() {
    const progressBar = document.querySelector('.progress-bar .progress');
    if (progressBar) {
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight - windowHeight;
        const scrolled = window.scrollY;
        const progress = (scrolled / documentHeight) * 100;
        progressBar.style.width = progress + '%';
    }
}

// Simple code runner simulation (displays expected output)
function runCode(codeAreaId, outputAreaId, expectedOutput) {
    const output = document.getElementById(outputAreaId);
    output.innerHTML = '<span style="color: #888;">Running...</span>';
    
    setTimeout(() => {
        output.innerHTML = expectedOutput;
    }, 500);
}

// Copy code functionality
function copyCode(buttonElement) {
    const codeExample = buttonElement.closest('.code-example');
    const content = codeExample.querySelector('.line-numbers-content') || codeExample.querySelector('pre');
    const code = content.textContent;
    
    navigator.clipboard.writeText(code).then(() => {
        buttonElement.innerHTML = '<span class="copy-icon">✓</span> Copied!';
        buttonElement.classList.add('copied');
        setTimeout(() => {
            buttonElement.innerHTML = '<span class="copy-icon">⎘</span> Copy';
            buttonElement.classList.remove('copied');
        }, 2000);
    }).catch(() => {
        const textArea = document.createElement('textarea');
        textArea.value = code;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        buttonElement.innerHTML = '<span class="copy-icon">✓</span> Copied!';
        buttonElement.classList.add('copied');
        setTimeout(() => {
            buttonElement.innerHTML = '<span class="copy-icon">⎘</span> Copy';
            buttonElement.classList.remove('copied');
        }, 2000);
    });
}

// Add copy buttons to all code examples
function addCopyButtons() {
    const codeExamples = document.querySelectorAll('.code-example');
    
    codeExamples.forEach(example => {
        // Skip if already has a copy button
        if (example.querySelector('.code-copy-btn')) return;
        
        // Create copy button
        const copyBtn = document.createElement('button');
        copyBtn.className = 'code-copy-btn';
        copyBtn.innerHTML = '<span class="copy-icon">⎘</span> Copy';
        copyBtn.title = 'Copy code to clipboard';
        copyBtn.setAttribute('aria-label', 'Copy code to clipboard');
        copyBtn.onclick = function() { copyCode(this); };
        
        // Insert button after the code-label
        const label = example.querySelector('.code-label');
        if (label) {
            label.style.position = 'relative';
            label.appendChild(copyBtn);
        } else {
            example.style.position = 'relative';
            example.insertBefore(copyBtn, example.firstChild);
        }
    });
}

// Auto-highlight code blocks that have no existing syntax spans
function detectLanguage(label, code) {
    // 1. Try label text first
    if (label.includes('python') || label === 'py') return 'python';
    if (label.includes('javascript') || label === 'js' || label.includes('.js')) return 'javascript';
    if (label.includes('java') && !label.includes('javascript')) return 'java';
    if (label.includes('php')) return 'php';
    if (label.includes('sql') || label.includes('mysql')) return 'sql';
    if (label.includes('html') || label.includes('blade') || label.includes('css')) return 'html';

    // 2. Fallback: detect from code content
    if (code.match(/&lt;\?php|(\$_(?:POST|GET|SESSION|REQUEST|SERVER))/)) return 'php';
    if (code.match(/\bdef\b.*:|\bimport\b.*\bfrom\b|\bprint\s*\(/)) return 'python';
    if (code.match(/\bconst\b|\blet\b|\b=&gt;\b|\bconsole\./)) return 'javascript';
    if (code.match(/&lt;!DOCTYPE|&lt;html|&lt;div|&lt;form/i)) return 'html';
    if (code.match(/\bSELECT\b.*\bFROM\b|\bCREATE\s+TABLE\b/i)) return 'sql';
    if (code.match(/\bpublic\s+(?:static\s+)?(?:void|int|String|class)\b/)) return 'java';

    return 'generic';
}

function autoHighlightCode() {
    const codeExamples = document.querySelectorAll('.code-example');
    
    codeExamples.forEach(example => {
        const pre = example.querySelector('pre');
        if (!pre) return;
        
        // Skip if already has highlighting spans
        if (pre.querySelector('.keyword, .string, .comment, .method, .type, .number, .kw')) return;
        
        const label = example.querySelector('.code-label');
        const lang = label ? label.childNodes[0].textContent.trim().toLowerCase() : '';
        
        // Use textContent to get raw code, then escape HTML entities
        let html = escapeHtml(pre.textContent);
        
        // Detect language from label or code content
        const detectedLang = detectLanguage(lang, html);
        
        if (detectedLang === 'python') {
            html = highlightPython(html);
        } else if (detectedLang === 'java') {
            html = highlightJava(html);
        } else if (detectedLang === 'javascript') {
            html = highlightJavaScript(html);
        } else if (detectedLang === 'php') {
            html = highlightPHP(html);
        } else if (detectedLang === 'sql') {
            html = highlightSQL(html);
        } else if (detectedLang === 'html') {
            html = highlightHTML(html);
        } else {
            html = highlightGeneric(html);
        }
        
        pre.innerHTML = html;
    });
}

function escapeHtml(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function highlightPython(html) {
    const keywords = 'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|try|while|with|yield|True|False';
    const builtins = 'print|input|len|range|int|float|str|list|dict|tuple|set|type|isinstance|enumerate|zip|map|filter|sorted|reversed|abs|max|min|sum|round|open|super|self';
    
    // Process line by line to handle comments correctly
    return html.split('\n').map(line => {
        // Check if line has a comment
        const commentIdx = findCommentStart(line);
        let code = commentIdx >= 0 ? line.substring(0, commentIdx) : line;
        let comment = commentIdx >= 0 ? line.substring(commentIdx) : '';
        
        // Highlight strings in code portion
        code = code.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, '<span class="string">$1</span>');
        
        // Keywords
        code = code.replace(new RegExp('\\b(' + keywords + ')\\b(?![^<]*<\\/span>)', 'g'), '<span class="keyword">$1</span>');
        
        // Builtins (followed by parenthesis)
        code = code.replace(new RegExp('\\b(' + builtins + ')\\s*(?=\\()', 'g'), '<span class="method">$1</span>');
        
        // Numbers
        code = code.replace(/\b(\d+\.?\d*)\b(?![^<]*<\/span>)/g, '<span class="number">$1</span>');
        
        // Decorators
        code = code.replace(/(@\w+)/g, '<span class="decorator">$1</span>');
        
        // f-string prefix
        code = code.replace(/\bf(?=<span class="string">)/g, '<span class="keyword">f</span>');
        
        // Wrap comment
        if (comment) {
            comment = '<span class="comment">' + comment + '</span>';
        }
        
        return code + comment;
    }).join('\n');
}

// Find the start of a # comment that's not inside a string
function findCommentStart(line) {
    let inString = false;
    let stringChar = '';
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (inString) {
            if (ch === '\\') { i++; continue; }
            if (ch === stringChar) inString = false;
        } else {
            if (ch === '"' || ch === "'") { inString = true; stringChar = ch; }
            else if (ch === '#') return i;
        }
    }
    return -1;
}

function highlightJava(html) {
    const keywords = 'abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while';
    const types = 'String|Integer|Double|Float|Boolean|ArrayList|HashMap|List|Map|Set|Object|Scanner|System|Math|Arrays|Collections';
    
    // Comments
    html = html.replace(/(\/\/.*?)(\n|$)/g, '<span class="comment">$1</span>$2');
    html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$1</span>');
    
    // Strings
    html = html.replace(/("(?:[^"\\]|\\.)*")(?![^<]*<\/span>)/g, '<span class="string">$1</span>');
    html = html.replace(/('(?:[^'\\]|\\.)')(?![^<]*<\/span>)/g, '<span class="string">$1</span>');
    
    // Keywords
    html = html.replace(new RegExp('\\b(' + keywords + ')\\b(?![^<]*<\\/span>)', 'g'), '<span class="keyword">$1</span>');
    
    // Types
    html = html.replace(new RegExp('\\b(' + types + ')\\b(?![^<]*<\\/span>)', 'g'), '<span class="type">$1</span>');
    
    // Method calls
    html = html.replace(/\.(\w+)\s*\(/g, '.<span class="method">$1</span>(');
    
    // Numbers
    html = html.replace(/\b(\d+\.?\d*[fFdDlL]?)\b(?![^<]*<\/span>)/g, '<span class="number">$1</span>');
    
    return html;
}

function highlightJavaScript(html) {
    const keywords = 'async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|with|yield';
    const builtins = 'console|document|window|fetch|JSON|Math|Array|Object|Promise|setTimeout|setInterval|parseInt|parseFloat';
    
    // Comments
    html = html.replace(/(\/\/.*?)(\n|$)/g, '<span class="comment">$1</span>$2');
    html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$1</span>');
    
    // Template literals
    html = html.replace(/(`(?:[^`\\]|\\.)*`)/g, '<span class="string">$1</span>');
    
    // Strings
    html = html.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')(?![^<]*<\/span>)/g, '<span class="string">$1</span>');
    
    // Keywords
    html = html.replace(new RegExp('\\b(' + keywords + ')\\b(?![^<]*<\\/span>)', 'g'), '<span class="keyword">$1</span>');
    
    // Builtins
    html = html.replace(new RegExp('\\b(' + builtins + ')\\b(?![^<]*<\\/span>)', 'g'), '<span class="type">$1</span>');
    
    // Numbers
    html = html.replace(/\b(\d+\.?\d*)\b(?![^<]*<\/span>)/g, '<span class="number">$1</span>');
    
    // true/false/null/undefined
    html = html.replace(/\b(true|false|null|undefined|NaN)\b(?![^<]*<\/span>)/g, '<span class="keyword">$1</span>');
    
    return html;
}

function highlightPHP(html) {
    const keywords = 'abstract|and|as|break|callable|case|catch|class|clone|const|continue|declare|default|do|echo|else|elseif|empty|enddeclare|endfor|endforeach|endif|endswitch|endwhile|extends|final|finally|for|foreach|function|global|goto|if|implements|include|include_once|instanceof|insteadof|interface|isset|list|match|namespace|new|or|print|private|protected|public|readonly|require|require_once|return|static|switch|throw|trait|try|unset|use|var|while|xor|yield';
    
    // Comments
    html = html.replace(/(\/\/.*?)(\n|$)/g, '<span class="comment">$1</span>$2');
    html = html.replace(/(#.*?)(\n|$)/g, '<span class="comment">$1</span>$2');
    html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$1</span>');
    
    // Strings
    html = html.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')(?![^<]*<\/span>)/g, '<span class="string">$1</span>');
    
    // Variables
    html = html.replace(/(\$\w+)(?![^<]*<\/span>)/g, '<span class="variable">$1</span>');
    
    // Keywords
    html = html.replace(new RegExp('\\b(' + keywords + ')\\b(?![^<]*<\\/span>)', 'g'), '<span class="keyword">$1</span>');
    
    // Numbers
    html = html.replace(/\b(\d+\.?\d*)\b(?![^<]*<\/span>)/g, '<span class="number">$1</span>');
    
    return html;
}

function highlightSQL(html) {
    const keywords = 'SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|ALTER|DROP|INDEX|JOIN|INNER|LEFT|RIGHT|OUTER|ON|AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|AS|ORDER|BY|GROUP|HAVING|LIMIT|OFFSET|UNION|ALL|DISTINCT|COUNT|SUM|AVG|MAX|MIN|PRIMARY|KEY|FOREIGN|REFERENCES|AUTO_INCREMENT|DEFAULT|CONSTRAINT|CASCADE|VARCHAR|INT|INTEGER|TEXT|DATE|DATETIME|BOOLEAN|FLOAT|DOUBLE|DECIMAL';
    
    // Comments
    html = html.replace(/(--.*?)(\n|$)/g, '<span class="comment">$1</span>$2');
    html = html.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="comment">$1</span>');
    
    // Strings
    html = html.replace(/('(?:[^'\\]|\\.)*')(?![^<]*<\/span>)/g, '<span class="string">$1</span>');
    
    // Keywords (case-insensitive)
    html = html.replace(new RegExp('\\b(' + keywords + ')\\b(?![^<]*<\\/span>)', 'gi'), '<span class="keyword">$1</span>');
    
    // Numbers
    html = html.replace(/\b(\d+\.?\d*)\b(?![^<]*<\/span>)/g, '<span class="number">$1</span>');
    
    return html;
}

function highlightHTML(html) {
    // Tags (already escaped as &lt; and &gt;)
    html = html.replace(/(&amp;lt;|&lt;)(\/?)([\w-]+)/g, '$1$2<span class="keyword">$3</span>');
    
    // Attribute names
    html = html.replace(/([\w-]+)(=)(?=")/g, '<span class="type">$1</span>$2');
    
    // Strings (attribute values)
    html = html.replace(/("(?:[^"\\]|\\.)*")(?![^<]*<\/span>)/g, '<span class="string">$1</span>');
    
    // Comments
    html = html.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="comment">$1</span>');
    
    return html;
}

function highlightGeneric(html) {
    // Comments
    html = html.replace(/(\/\/.*?)(\n|$)/g, '<span class="comment">$1</span>$2');
    html = html.replace(/(#.*?)(\n|$)/g, '<span class="comment">$1</span>$2');
    
    // Strings
    html = html.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')(?![^<]*<\/span>)/g, '<span class="string">$1</span>');
    
    // Numbers
    html = html.replace(/\b(\d+\.?\d*)\b(?![^<]*<\/span>)/g, '<span class="number">$1</span>');
    
    return html;
}

// Add line numbers to code blocks with 4+ lines
function addLineNumbers() {
    const codeExamples = document.querySelectorAll('.code-example pre');
    
    codeExamples.forEach(pre => {
        if (pre.classList.contains('line-numbers')) return;
        
        const code = pre.innerHTML;
        const lines = code.split('\n');
        
        // Skip small snippets
        if (lines.length < 4) return;
        
        // Remove leading/trailing empty lines
        while (lines.length && lines[0].trim() === '') lines.shift();
        while (lines.length && lines[lines.length - 1].trim() === '') lines.pop();
        
        const gutter = document.createElement('div');
        gutter.className = 'line-numbers-gutter';
        gutter.setAttribute('aria-hidden', 'true');
        gutter.innerHTML = lines.map((_, i) => `<div>${i + 1}</div>`).join('');
        
        const content = document.createElement('div');
        content.className = 'line-numbers-content';
        content.innerHTML = lines.join('\n');
        
        pre.classList.add('line-numbers');
        pre.innerHTML = '';
        pre.appendChild(gutter);
        pre.appendChild(content);
    });
}

// Reset quiz
function resetQuiz(questionId) {
    const question = document.getElementById(questionId);
    const options = question.querySelectorAll('.quiz-options label');
    const radios = question.querySelectorAll('input[type="radio"]');
    const feedback = question.querySelector('.feedback');
    
    options.forEach(option => {
        option.classList.remove('correct', 'incorrect');
    });
    
    radios.forEach(radio => {
        radio.checked = false;
    });
    
    feedback.className = 'feedback';
    feedback.style.display = 'none';
}

// Knowledge check score
function calculateScore(formId) {
    const form = document.getElementById(formId);
    const questions = form.querySelectorAll('.quiz-question');
    let correct = 0;
    let total = questions.length;
    
    questions.forEach((question, index) => {
        const correctAnswer = question.dataset.correct;
        const selected = question.querySelector('input[type="radio"]:checked');
        
        if (selected && selected.value === correctAnswer) {
            correct++;
        }
    });
    
    const percentage = Math.round((correct / total) * 100);
    const resultDiv = document.getElementById('quiz-result');
    
    if (percentage >= 80) {
        resultDiv.innerHTML = `<div class="feedback correct">Excellent! You scored ${correct}/${total} (${percentage}%). You have a solid understanding of this topic.</div>`;
    } else if (percentage >= 60) {
        resultDiv.innerHTML = `<div class="feedback" style="background: #fefcbf; color: #744210; display: block;">Good effort! You scored ${correct}/${total} (${percentage}%). Review the topics you missed.</div>`;
    } else {
        resultDiv.innerHTML = `<div class="feedback incorrect">You scored ${correct}/${total} (${percentage}%). Consider reviewing this lesson before moving on.</div>`;
    }
}

// ================================================
// Back to Top Button
// ================================================
document.addEventListener('DOMContentLoaded', () => {
    const backToTopBtn = document.getElementById('backToTop');
    if (!backToTopBtn) return;

    const scrollThreshold = 400;

    window.addEventListener('scroll', () => {
        if (window.scrollY > scrollThreshold) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});
