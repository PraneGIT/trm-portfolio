// Portfolio Terminal Application
// Loads data from data.json and handles all terminal interactions

let portfolioData = null;
let commandHistory = [];
let historyIndex = -1;

// ASCII Font Definition is now loaded from font.js

// Builder for dynamic ASCII banners
class AsciiBannerBuilder {
    constructor() {
        this.fontMap = BANNER_FONT;
    }

    build(text) {
        if (!text) return '';

        const chars = text.toUpperCase().replace(/[^A-Z ]/g, '').split('');
        const numLines = 6; // Standard font height

        // Initialize result array with empty strings
        let result = new Array(numLines).fill('');

        // Iterate through each character in the text
        for (const char of chars) {
            const charLines = this.fontMap[char] || this.fontMap[' '];

            // Find the maximum width for this specific character
            let maxWidth = 0;
            for (const line of charLines) {
                if (line.length > maxWidth) maxWidth = line.length;
            }

            // Append each line of the character to the corresponding result row
            // padding with spaces if necessary to maintain alignment
            for (let i = 0; i < numLines; i++) {
                const linePart = charLines[i] || '';
                result[i] += linePart + ' '.repeat(maxWidth - linePart.length);
            }
        }

        return '\n' + result.join('\n') + '\n';
    }
}

// Build ASCII banner dynamically from JSON data
function buildBanner() {
    if (!portfolioData || !portfolioData.banner) {
        return 'Welcome to the Terminal Portfolio!';
    }

    const b = portfolioData.banner;
    let bannerContent = '';

    // 1. Generate ASCII Art
    if (b.text) {
        // Use the Builder if text and fontMap are present
        const builder = new AsciiBannerBuilder();
        bannerContent += builder.build(b.text);
    } else if (b.ascii && Array.isArray(b.ascii)) {
        // Fallback to static array
        bannerContent += '\n' + b.ascii.join('\n') + '\n';
    } else {
        bannerContent += '\nWelcome\n';
    }

    bannerContent += '\n';

    // 2. Add Subtitle
    if (b.subtitle) {
        bannerContent += ' ' + b.subtitle + '\n';
    }

    // 3. Add Separator
    if (b.separator) {
        bannerContent += ' ' + b.separator + '\n';
    }

    bannerContent += '\n';

    // 4. Add Hints
    if (b.hints && Array.isArray(b.hints)) {
        b.hints.forEach(hint => {
            bannerContent += ' ' + hint + '\n';
        });
    }

    return bannerContent;
}

// Initialize the application
async function init() {
    try {
        // Load portfolio data
        const response = await fetch('data.json');
        portfolioData = await response.json();

        // Show boot sequence, then terminal
        setTimeout(() => {
            document.getElementById('boot-sequence').style.display = 'none';
            document.getElementById('terminal').style.display = 'block';
            document.getElementById('banner').textContent = buildBanner();
            document.getElementById('command-input').focus();
        }, 2500);

    } catch (error) {
        console.error('Failed to load portfolio data:', error);
        addOutput('ERROR: Failed to load portfolio data. Please refresh the page.', 'error');
    }
}

// Add output to terminal
function addOutput(content, className = '') {
    const output = document.getElementById('output');
    const line = document.createElement('div');
    line.className = `output-line ${className}`;

    if (typeof content === 'string') {
        line.innerHTML = content;
    } else {
        line.appendChild(content);
    }

    output.appendChild(line);
    scrollToBottom();
}

// Scroll to bottom of terminal
function scrollToBottom() {
    const container = document.querySelector('.terminal-container');
    container.scrollTop = container.scrollHeight;
}

// Execute command (called by buttons and input)
function executeCommand(cmd) {
    const input = document.getElementById('command-input');

    if (cmd) {
        input.value = cmd;
    }

    const command = input.value.trim().toLowerCase();

    if (!command) return;

    // Echo command
    addOutput(`<span class="command-echo"><span class="prompt">guest@pranjal:~$</span> ${command}</span>`);

    // Add to history
    commandHistory.push(command);
    historyIndex = commandHistory.length;

    // Process command
    processCommand(command);

    // Clear input
    input.value = '';
    input.focus();
}

// Process the command
function processCommand(command) {
    if (!portfolioData) {
        addOutput('System not ready. Please wait...', 'error');
        return;
    }

    switch (command) {
        case 'help':
            showHelp();
            break;
        case 'about':
        case 'whoami':
            showAbout();
            break;
        case 'experience':
        case 'work':
            showExperience();
            break;
        case 'projects':
            showProjects();
            break;
        case 'skills':
        case 'tech':
            showSkills();
            break;
        case 'education':
            showEducation();
            break;
        case 'achievements':
            showAchievements();
            break;
        case 'contact':
            showContact();
            break;
        case 'email':
            window.location.href = `mailto:${portfolioData.personal.email}`;
            addOutput(`Opening email client...`, 'success');
            break;
        case 'github':
            window.open(`https://github.com/${portfolioData.personal.github}`, '_blank');
            addOutput(`Opening GitHub profile...`, 'success');
            break;
        case 'linkedin':
            window.open(`https://linkedin.com/in/${portfolioData.personal.linkedin}`, '_blank');
            addOutput(`Opening LinkedIn profile...`, 'success');
            break;
        case 'clear':
            document.getElementById('output').innerHTML = '';
            break;
        case 'banner':
            addOutput(`<pre>${buildBanner()}</pre>`);
            break;
        case 'resume':
            addOutput('Resume download feature coming soon! Use "contact" to get in touch.', 'success');
            break;
        default:
            addOutput(`Command not found: ${command}. Type 'help' for available commands.`, 'error');
    }
}

// Command implementations
function showHelp() {
    let output = '<div class="section-title">Available Commands</div><div class="section-content">';
    output += '<ul>';

    const commands = {
        'help': 'Display this help message',
        'about / whoami': 'Learn about me',
        'experience / work': 'View my work experience',
        'projects': 'See my projects',
        'skills / tech': 'View my technical skills',
        'education': 'Educational background',
        'achievements': 'Awards and achievements',
        'contact': 'Get my contact information',
        'email': 'Send me an email',
        'github': 'Visit my GitHub profile',
        'linkedin': 'Visit my LinkedIn profile',
        'clear': 'Clear the terminal',
        'banner': 'Show welcome banner'
    };

    for (const [cmd, desc] of Object.entries(commands)) {
        output += `<li><span style="color: var(--secondary-color)">${cmd}</span> - ${desc}</li>`;
    }

    output += '</ul></div>';
    addOutput(output);
}

function showAbout() {
    const p = portfolioData.personal;
    let output = `<div class="section-title">About ${p.name}</div>`;
    output += `<div class="section-content">`;
    output += `<p>👋 Hi! I'm ${p.name}, a ${p.title} based in ${p.location}.</p><br>`;
    output += `<p>I'm passionate about building scalable systems, contributing to open source, and solving complex problems with elegant code.</p><br>`;
    output += `<p>Currently working at <strong>${portfolioData.experience[0].company}</strong>, where I build scalable infrastructure and developer tools.</p><br>`;
    output += `<p>📧 Email: <a href="mailto:${p.email}" class="link">${p.email}</a></p>`;
    output += `<p>📱 Mobile: ${p.mobile}</p>`;
    output += `<p>💻 GitHub: <a href="https://github.com/${p.github}" target="_blank" class="link">${p.github}</a></p>`;
    output += `<p>💼 LinkedIn: <a href="https://linkedin.com/in/${p.linkedin}" target="_blank" class="link">${p.linkedin}</a></p>`;
    output += `</div>`;
    addOutput(output);
}

function showExperience() {
    let output = '<div class="section-title">Work Experience</div>';

    portfolioData.experience.forEach((exp, index) => {
        output += `<div class="section-content">`;
        output += `<div class="item-title">${exp.title} @ ${exp.company}</div>`;
        output += `<div class="item-meta">${exp.duration} | ${exp.location}</div>`;
        output += `<div class="item-meta">Tech: ${exp.technologies.join(', ')}</div><br>`;

        exp.highlights.forEach(highlight => {
            output += `<div class="highlight">• ${highlight}</div>`;
        });

        if (index < portfolioData.experience.length - 1) {
            output += `<br>`;
        }
        output += `</div>`;
    });

    addOutput(output);
}

function showProjects() {
    let output = '<div class="section-title">Projects</div>';

    portfolioData.projects.forEach((project, index) => {
        output += `<div class="section-content">`;
        output += `<div class="item-title">${project.name}</div>`;
        output += `<div class="item-meta">Tech: ${project.technologies.join(', ')}</div>`;
        if (project.github) {
            output += `<div class="item-meta">GitHub: <a href="${project.github}" target="_blank" class="link">${project.github}</a></div>`;
        }
        output += `<p>${project.description}</p><br>`;

        project.highlights.forEach(highlight => {
            output += `<div class="highlight">• ${highlight}</div>`;
        });

        if (index < portfolioData.projects.length - 1) {
            output += `<br>`;
        }
        output += `</div>`;
    });

    addOutput(output);
}

function showSkills() {
    const skills = portfolioData.skills;
    let output = '<div class="section-title">Technical Skills</div>';
    output += `<div class="section-content">`;

    output += `<div class="item-title">Languages</div>`;
    output += `<p>${skills.languages.join(' • ')}</p><br>`;

    output += `<div class="item-title">Frameworks & Libraries</div>`;
    output += `<p>${skills.frameworks.join(' • ')}</p><br>`;

    output += `<div class="item-title">Databases</div>`;
    output += `<p>${skills.databases.join(' • ')}</p><br>`;

    output += `<div class="item-title">Tools & Technologies</div>`;
    output += `<p>${skills.tools.join(' • ')}</p>`;

    output += `</div>`;
    addOutput(output);
}

function showEducation() {
    const edu = portfolioData.education;
    let output = '<div class="section-title">Education</div>';
    output += `<div class="section-content">`;
    output += `<div class="item-title">${edu.institution}</div>`;
    output += `<div class="item-meta">${edu.degree}</div>`;
    output += `<div class="item-meta">${edu.duration} | CGPA: ${edu.cgpa}</div><br>`;
    output += `<div class="item-title">Relevant Coursework</div>`;
    output += `<p>${edu.coursework.join(' • ')}</p>`;
    output += `</div>`;
    addOutput(output);
}

function showAchievements() {
    let output = '<div class="section-title">Achievements & Awards</div>';
    output += `<div class="section-content"><ul>`;

    portfolioData.achievements.forEach(achievement => {
        output += `<li>${achievement}</li>`;
    });

    output += `</ul></div>`;
    addOutput(output);
}

function showContact() {
    const p = portfolioData.personal;
    let output = '<div class="section-title">📧 Contact Me</div>';
    output += `<div class="section-content">`;
    output += `<p style="font-size: 1.1rem; margin-bottom: 1rem;">I'd love to hear from you! Feel free to reach out through any of these channels:</p>`;
    output += `<br>`;
    output += `<div class="item-title">📧 Email (Preferred)</div>`;
    output += `<p><a href="mailto:${p.email}" class="link" style="font-size: 1.1rem;">${p.email}</a></p>`;
    output += `<p style="font-size: 0.9rem; opacity: 0.8;">Click to open your email client, or type 'email' command</p><br>`;

    output += `<div class="item-title">📱 Phone</div>`;
    output += `<p><a href="tel:${p.mobile}" class="link">${p.mobile}</a></p><br>`;

    output += `<div class="item-title">💻 GitHub</div>`;
    output += `<p><a href="https://github.com/${p.github}" target="_blank" class="link">github.com/${p.github}</a></p>`;
    output += `<p style="font-size: 0.9rem; opacity: 0.8;">Type 'github' to open in new tab</p><br>`;

    output += `<div class="item-title">💼 LinkedIn</div>`;
    output += `<p><a href="https://linkedin.com/in/${p.linkedin}" target="_blank" class="link">linkedin.com/in/${p.linkedin}</a></p>`;
    output += `<p style="font-size: 0.9rem; opacity: 0.8;">Type 'linkedin' to open in new tab</p>`;

    output += `</div>`;
    addOutput(output);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    init();

    const input = document.getElementById('command-input');

    // Handle Enter key
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            executeCommand();
        }
        // Command history navigation
        else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                input.value = commandHistory[historyIndex];
            }
        }
        else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex < commandHistory.length - 1) {
                historyIndex++;
                input.value = commandHistory[historyIndex];
            } else {
                historyIndex = commandHistory.length;
                input.value = '';
            }
        }
        // Tab autocomplete
        else if (e.key === 'Tab') {
            e.preventDefault();
            autocomplete(input);
        }
    });

    // Keep input focused
    document.addEventListener('click', () => {
        input.focus();
    });
});

// Simple autocomplete
function autocomplete(input) {
    const value = input.value.toLowerCase();
    if (!value) return;

    const commands = ['help', 'about', 'whoami', 'experience', 'work', 'projects',
        'skills', 'tech', 'education', 'achievements', 'contact',
        'email', 'github', 'linkedin', 'clear', 'banner', 'resume'];

    const matches = commands.filter(cmd => cmd.startsWith(value));

    if (matches.length === 1) {
        input.value = matches[0];
    } else if (matches.length > 1) {
        addOutput(`Possible commands: ${matches.join(', ')}`, 'success');
    }
}
