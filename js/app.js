// Portfolio Terminal Application
// Loads data from data.json and handles all terminal interactions

let portfolioData = null;
let commandHistory = [];
let historyIndex = -1;
let swallowInput = false;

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

// --- Main Application Logic ---

// Initialize the application
async function init() {
    try {
        // Load portfolio data
        const response = await fetch('data/data.json');
        portfolioData = await response.json();

        // Initialize Virtual File System
        fs = new VirtualFileSystem(portfolioData);

        // Initialize Background Effect
        if (portfolioData.terminalConfig && portfolioData.terminalConfig.background) {
            try {
                bgEffect = new SpaceEffect('bg-canvas');
                bgEffect.setConfig(portfolioData.terminalConfig.background);
            } catch (e) {
                console.error("Failed to init background:", e);
            }
        }
    } catch (error) {
        console.error('Failed to load portfolio data:', error);
        addOutput('ERROR: Failed to load portfolio data. Please refresh the page.', 'error');
    }
}

function startTerminalSession() {
    const splash = document.getElementById('splash-screen');
    const crt = document.querySelector('.crt');
    const terminal = document.getElementById('terminal');
    const input = document.getElementById('command-input');

    // 1. Fullscreen
    try {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen();
        } else if (document.documentElement.webkitRequestFullscreen) {
            document.documentElement.webkitRequestFullscreen();
        } else if (document.documentElement.msRequestFullscreen) {
            document.documentElement.msRequestFullscreen();
        }
    } catch (e) {
        console.warn("Fullscreen request failed:", e);
    }

    // 2. Visual Effects
    splash.style.opacity = '0';
    setTimeout(() => splash.style.display = 'none', 1000);
    crt.classList.add('power-on');

    // 3. Boot Sequence
    setTimeout(() => {
        document.getElementById('boot-sequence').style.display = 'block';
        setTimeout(() => {
            document.getElementById('boot-sequence').style.display = 'none';
            terminal.style.display = 'block';
            document.getElementById('banner').textContent = buildBanner();
            input.focus();
            updatePrompt();
        }, 2200); // Sequence duration
    }, 500);
}

function updatePrompt() {
    const p = fs ? fs.getPromptPath() : '~';
    const prompts = document.querySelectorAll('.prompt');
    // Only update the LAST prompt (the input label), or all? 
    // Actually the static prompt in HTML needs to be updated dynamically or removed.
    // We'll update the label for the input.
    const inputLabel = document.getElementById('input-label');
    if (inputLabel) inputLabel.textContent = `guest@pranjal:${p}$`;
}

// Add output to terminal
function addOutput(content, className = '') {
    const output = document.getElementById('output');
    const line = document.createElement('div');
    line.className = `output-line ${className}`;
    if (typeof content === 'string') line.innerHTML = content;
    else line.appendChild(content);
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
    if (cmd) input.value = cmd;
    if (swallowInput) {
        input.value = '';
        return;
    }
    const rawCommand = input.value.trim();
    if (!rawCommand) return;

    // Parse command
    const parts = rawCommand.split(/\s+/);
    const command = parts[0].toLowerCase();
    const args = parts.slice(1);

    // Echo with current prompt state
    const currentPrompt = document.getElementById('input-label').textContent;
    addOutput(`<span class="command-echo"><span class="prompt">${currentPrompt}</span> ${rawCommand}</span>`);

    commandHistory.push(rawCommand);
    historyIndex = commandHistory.length;

    processCommand(command, args);

    input.value = '';
    input.focus();
}

// Process the command
function processCommand(cmd, args) {
    if (!portfolioData || !fs) {
        addOutput('System loading...', 'error');
        return;
    }

    switch (cmd) {
        case 'help': showHelp(); break;

        // Linux Commands
        case 'ls': addOutput(fs.ls(args)); break;
        case 'cd':
            const cdRes = fs.cd(args[0]);
            if (cdRes) addOutput(cdRes, 'error');
            updatePrompt();
            break;
        case 'pwd': addOutput(fs.pwd()); break;
        case 'cat': addOutput(fs.cat(args[0])); break;
        case 'mkdir': addOutput(fs.mkdir(args[0])); break;
        case 'touch': addOutput(fs.touch(args[0])); break;
        case 'sudo': addOutput(fs.sudo()); break;
        case 'rm': addOutput(fs.rm(args[0])); break;
        case 'whoami': addOutput('guest'); break;
        case 'date': addOutput(new Date().toString()); break;
        case 'echo': addOutput(args.join(' ')); break;

        // Funny Commands
        case 'exit': addOutput('There is no escape. >:)', 'error'); break;
        case 'vi':
        case 'vim':
        case 'nano': addOutput(`Cannot open text editor. (User not cool enough)`, 'error'); break;
        case 'coffee':
        case 'make_coffee': addOutput('Error 418: I\'m a teapot.', 'error'); break;

        // Portfolio Navigation (Aliases)
        case 'about':
            addOutput(fs.cat('about.md'));
            break;
        case 'experience':
        case 'work':
            // Alias to: cd ~/experience; ls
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

        case 'clear':
            document.getElementById('output').innerHTML = '';
            break;
        case 'banner':
            addOutput(`<pre>${buildBanner()}</pre>`);
            break;

        // External Links
        case 'email': window.location.href = `mailto:${portfolioData.personal.email}`; addOutput('Opening mail...'); break;
        case 'github': window.open(`https://github.com/${portfolioData.personal.github}`, '_blank'); addOutput('Opening GitHub...'); break;
        case 'linkedin': window.open(`https://linkedin.com/in/${portfolioData.personal.linkedin}`, '_blank'); addOutput('Opening LinkedIn...'); break;
        case 'twitter': window.open(`https://x.com/${portfolioData.personal.twitter}`, '_blank'); addOutput('Opening Twitter...'); break;
        case 'resume':
            if (portfolioData.personal.resume) {
                window.open(portfolioData.personal.resume, '_blank');
                addOutput('Opening resume...');
            } else {
                addOutput('Resume link not available in configuration.', 'error');
            }
            break;

        default:
            addOutput(`bash: ${cmd}: command not found. Type 'help' for available commands.`, 'error');
    }
}

// Command implementations
function showHelp() {
    let output = '';

    // Priority Commands: About Me
    output += '<div class="section-title">>> About Me</div><div class="section-content">';
    output += '<ul>';
    const priorityCommands = {
        'about': 'Learn about me',
        'experience': 'View my work experience',
        'projects': 'See my projects',
        'skills': 'View my technical skills',
        'education': 'Educational background',
        'achievements': 'Awards and achievements',
        'contact': 'Get my contact information',
        'email': 'Send me an email',
        'github': 'Visit my GitHub profile',
        'linkedin': 'Visit my LinkedIn profile',
        'twitter': 'Visit my Twitter (X) profile',
        'resume': 'Download my resume'
    };
    for (const [c, d] of Object.entries(priorityCommands)) {
        output += `<li><span style="color: var(--secondary-color)">${c}</span> - ${d}</li>`;
    }
    output += '</ul></div><br>';

    // Low Priority Commands: System/Linux
    output += '<div class="section-title">$_ Terminal Commands</div><div class="section-content">';
    output += '<ul>';
    const systemCommands = {
        'help': 'Show available commands',
        'ls [dir]': 'List directory contents',
        'cd [dir]': 'Change directory',
        'cat [file]': 'Display file content',
        'pwd': 'Print working directory',
        'whoami': 'Display current user',
        'date': 'Display current date and time',
        'echo [text]': 'Display a line of text',
        'clear': 'Clear the terminal',
        'banner': 'Show welcome banner'
    };
    for (const [c, d] of Object.entries(systemCommands)) {
        output += `<li><span style="color: var(--secondary-color)">${c}</span> - ${d}</li>`;
    }
    output += '</ul></div>';

    addOutput(output);
}

function showAbout() { addOutput(fs.cat('about.md')); } // Using cat logic for consistency

function showExperience() {
    let output = '<div class="section-title">Work Experience</div>';

    portfolioData.experience.forEach((exp, index) => {
        output += `<div class="section-content">`;
        output += fs.formatExperience(exp);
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
        output += fs.formatProject(project);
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
    if (portfolioData.skills) {
        Object.keys(portfolioData.skills).forEach(k => {
            output += fs.formatSkills(k, portfolioData.skills[k]) + '<br>';
        });
    }
    output += `</div>`;
    addOutput(output);
}

function showEducation() {
    const edu = portfolioData.education;
    let output = `<div class="section-title">Education</div><div class="section-content">`;
    output += `<div class="item-title">${edu.institution}</div><div class="item-meta">${edu.degree} | ${edu.duration}</div>`;
    output += `<div class="item-meta">CGPA: ${edu.cgpa}</div><br>`;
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
    addOutput(fs.formatContact(portfolioData.personal));
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    init();

    const splash = document.getElementById('splash-screen');
    if (splash) {
        // Any click or keypress triggers the boot
        const triggerBoot = (e) => {
            splash.removeEventListener('click', triggerBoot);
            window.removeEventListener('keydown', triggerBoot);
            startTerminalSession();
        };

        splash.addEventListener('click', triggerBoot);
        window.addEventListener('keydown', triggerBoot);
    }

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

    // Hyperdrive Easter Egg Trigger
    window.addEventListener('hyperdriveTriggered', async () => {
        if (swallowInput) return;
        swallowInput = true;

        const terminalContainer = document.querySelector('.terminal-container');

        addOutput('<br><span class="success">HYPERDRIVE ENGAGED.</span>');
        addOutput('<span class="success">SIGNAL INTERCEPTED: towel.blinkenlights.nl</span>');
        addOutput('Establishing telnet connection...');

        setTimeout(async () => {
            terminalContainer.classList.add('fade-out');

            // Load and start Star Wars
            const player = new StarWarsPlayer('star-wars-overlay');
            const loaded = await player.load();
            if (loaded) {
                setTimeout(() => {
                    player.start();
                }, 2000); // Wait for fade out
            } else {
                addOutput('Connection lost. (Failed to load movie)', 'error');
                terminalContainer.classList.remove('fade-out');
                swallowInput = false;
            }
        }, 2000);
    });
});

// Simple autocomplete
// Enhanced autocomplete
function autocomplete(input) {
    const rawValue = input.value;
    const parts = rawValue.split(/\s+/);
    const lastPart = parts[parts.length - 1]; // What we are actively typing

    // 1. Command Autocomplete (if only one part and not ending with space)
    if (parts.length === 1) {
        const commands = [
            'help', 'ls', 'cd', 'cat', 'pwd', 'about', 'projects', 'experience',
            'skills', 'education', 'achievements', 'contact', 'clear', 'whoami',
            'date', 'echo', 'email', 'github', 'linkedin', 'twitter', 'banner', 'resume'
        ];

        const matches = commands.filter(cmd => cmd.startsWith(lastPart.toLowerCase()));

        if (matches.length === 1) {
            input.value = matches[0] + ' '; // Add space for next argument
        } else if (matches.length > 1) {
            addOutput(`Possible commands: ${matches.join(', ')}`, 'success');
        }
    }
    // 2. File/Directory Autocomplete (if command is present)
    else {
        // Get current directory children from fs
        if (!fs || !fs.currentDir || !fs.currentDir.children) return;

        const currentFiles = Object.keys(fs.currentDir.children);
        // Add special navigation items if appropriate
        currentFiles.push('..');

        const matches = currentFiles.filter(f => f.toLowerCase().startsWith(lastPart.toLowerCase()));

        if (matches.length === 1) {
            // Replace the last part with the full match
            parts[parts.length - 1] = matches[0];
            input.value = parts.join(' ');

            // If it's a directory, maybe add a slash? 
            // For now, let's keep it simple.
            if (fs.currentDir.children[matches[0]] && fs.currentDir.children[matches[0]].type === 'dir') {
                input.value += '/';
            }
        } else if (matches.length > 1) {
            addOutput(`Possible files: ${matches.join(', ')}`, 'success');
        }
    }
}
