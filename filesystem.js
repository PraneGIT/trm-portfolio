// Virtual File System Class
// Handles directory structure, navigation, and file reading.

class VirtualFileSystem {
    constructor(data) {
        this.root = {
            type: 'dir',
            name: '/',
            children: {
                'home': {
                    type: 'dir',
                    name: 'home',
                    children: {
                        'guest': {
                            type: 'dir',
                            name: 'guest',
                            children: {}
                        },
                        'pranjal': {
                            type: 'dir',
                            name: 'pranjal',
                            children: {
                                'secrets.txt': { type: 'file', content: 'Nice try! Access Denied.' },
                                '.config': { type: 'dir', children: {} }
                            }
                        }
                    }
                },
                'bin': { type: 'dir', name: 'bin', children: {} },
                'etc': { type: 'dir', name: 'etc', children: { 'passwd': { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\nguest:x:1000:1000:guest:/home/guest:/bin/bash' } } },
                'tmp': { type: 'dir', name: 'tmp', children: {} }
            }
        };
        this.currentPath = ['home', 'guest'];
        this.currentDir = this.root.children['home'].children['guest'];
        this.data = data;
        this.init();
    }

    init() {
        const home = this.currentDir.children;

        // --- Content Mapping ---

        // Projects
        home['projects'] = { type: 'dir', name: 'projects', children: {} };
        if (this.data.projects) {
            this.data.projects.forEach(p => {
                const fileName = p.name.toLowerCase().replace(/\s+/g, '-') + '.txt';
                home['projects'].children[fileName] = {
                    type: 'file',
                    name: fileName,
                    content: this.formatProject(p)
                };
            });
        }

        // Skills
        home['skills'] = { type: 'dir', name: 'skills', children: {} };
        if (this.data.skills) {
            Object.keys(this.data.skills).forEach(category => {
                home['skills'].children[category + '.txt'] = {
                    type: 'file',
                    name: category + '.txt',
                    content: this.formatSkills(category, this.data.skills[category])
                };
            });
        }

        // Experience
        home['experience'] = { type: 'dir', name: 'experience', children: {} };
        if (this.data.experience) {
            this.data.experience.forEach(exp => {
                const fileName = exp.company.toLowerCase().replace(/\s+/g, '-') + '.txt';
                home['experience'].children[fileName] = {
                    type: 'file',
                    name: fileName,
                    content: this.formatExperience(exp)
                };
            });
        }

        // Regular Files
        home['about.md'] = { type: 'file', name: 'about.md', content: this.formatAbout(this.data.personal) };
        home['contact.txt'] = { type: 'file', name: 'contact.txt', content: this.formatContact(this.data.personal) };
        home['resume.pdf'] = { type: 'file', name: 'resume.pdf', content: '<span style="color:var(--highlight)">[Binary File]</span><br>Use "download resume" to get the actual file (coming soon).' };

        // --- Custom/Configuration Files ---
        if (this.data.terminalConfig && this.data.terminalConfig.files) {
            Object.keys(this.data.terminalConfig.files).forEach(fileName => {
                home[fileName] = {
                    type: 'file',
                    name: fileName,
                    content: this.data.terminalConfig.files[fileName]
                };
            });
        }


    }

    // --- Formatters ---
    formatProject(p) {
        let out = `<div class="item-title" style="color: #e5c07b">${p.name}</div>`; // Yellow title
        out += `<div class="item-meta"><span style="color: #c678dd">Tech:</span> ${p.technologies.map(t => `<span style="color: #98c379">${t}</span>`).join(', ')}</div>`; // Purple label, Green tech
        if (p.github) out += `<div class="item-meta">GitHub: <a href="${p.github}" target="_blank" class="link" style="color: #61afef">${p.github}</a></div>`;
        out += `<p style="color: #abb2bf">${p.description}</p><br>`;
        p.highlights.forEach(h => out += `<div class="highlight" style="color: #d19a66">• ${h}</div>`); // Orange bullets
        return out;
    }

    formatSkills(cat, items) {
        return `<div class="item-title" style="color: #c678dd">${cat.charAt(0).toUpperCase() + cat.slice(1)}</div><p>${items.map(i => `<span style="color: #56b6c2">${i}</span>`).join(' • ')}</p>`; // Cyan skills
    }

    formatExperience(exp) {
        let out = `<div class="item-title" style="color: #61afef">${exp.title} <span style="color: #abb2bf">@</span> <span style="color: #e5c07b">${exp.company}</span></div>`;
        out += `<div class="item-meta" style="color: #abb2bf">${exp.duration} | <span style="color: #98c379">${exp.location}</span></div>`;
        out += `<div class="item-meta"><span style="color: #c678dd">Tech:</span> ${exp.technologies.map(t => `<span style="color: #56b6c2">${t}</span>`).join(', ')}</div><br>`;
        exp.highlights.forEach(h => out += `<div class="highlight" style="color: #d19a66">• ${h}</div>`);
        return out;
    }

    formatAbout(p) {
        return `<span style="color: #c678dd">Name:</span> <span style="color: #e5c07b">${p.name}</span>\n` +
            `<span style="color: #c678dd">Title:</span> <span style="color: #61afef">${p.title}</span>\n` +
            `<span style="color: #c678dd">Location:</span> <span style="color: #98c379">${p.location}</span>\n\n` +
            `[E] ${p.email}\n[T] ${p.mobile}\n[X] @${p.twitter}`;
    }

    formatContact(p) {
        return `<span style="color: #e06c75">[E] Email:</span> <a href="mailto:${p.email}" style="color: #61afef">${p.email}</a>\n` +
            `<span style="color: #e06c75">[T] Mobile:</span> <span style="color: #98c379">${p.mobile}</span>\n` +
            `<span style="color: #e06c75">[G] GitHub:</span> <a href="https://github.com/${p.github}" target="_blank" style="color: #61afef">github.com/${p.github}</a>\n` +
            `<span style="color: #e06c75">[L] LinkedIn:</span> <a href="https://linkedin.com/in/${p.linkedin}" target="_blank" style="color: #61afef">linkedin.com/in/${p.linkedin}</a>\n` +
            `<span style="color: #e06c75">[X] Twitter:</span> <a href="https://x.com/${p.twitter}" target="_blank" style="color: #61afef">x.com/${p.twitter}</a>`;
    }

    // --- Commands ---

    ls(args) {
        const target = args && args[0] ? this.resolvePath(args[0]) : this.currentDir;
        if (!target) return `ls: cannot access '${args[0]}': No such file or directory`;
        if (target.type !== 'dir') return target.name;

        const items = Object.values(target.children).map(c => {
            if (c.name.startsWith('.')) return ''; // Hide hidden files
            return c.type === 'dir' ? `<span style="color: #61afef">${c.name}/</span>` : c.name;
        }).filter(Boolean);

        // Show hidden if -a
        if (args && args.includes('-a')) {
            Object.values(target.children).forEach(c => {
                if (c.name.startsWith('.') && !items.includes(c.name)) items.push(c.type === 'dir' ? `<span style="color: #61afef">${c.name}/</span>` : c.name);
            });
        }

        return items.join('&nbsp;&nbsp;   ');
    }

    cd(path) {
        if (!path || path === '~') {
            this.currentPath = ['home', 'guest'];
            this.currentDir = this.root.children['home'].children['guest'];
            return '';
        }
        if (path === '..') {
            if (this.currentPath.length > 0) {
                this.currentPath.pop();
                // Re-traverse from root to find object
                let curr = this.root;
                for (const p of this.currentPath) {
                    curr = curr.children[p];
                }
                this.currentDir = curr;
            }
            return '';
        }
        if (path === '.') return '';
        if (path === '/') {
            this.currentPath = [];
            this.currentDir = this.root;
            return '';
        }

        const target = this.resolveChild(path);
        if (target && target.type === 'dir') {
            if (target.name === 'pranjal') return `-bash: cd: pranjal: Permission denied (It's a secret)`;
            this.currentPath.push(target.name);
            this.currentDir = target;
            return '';
        }
        return `-bash: cd: ${path}: No such file or directory`;
    }

    pwd() {
        return '/' + this.currentPath.join('/');
    }

    cat(file) {
        if (!file) return 'usage: cat [file]';
        const target = this.resolveChild(file);
        if (!target) return `cat: ${file}: No such file or directory`;
        if (target.type === 'dir') return `cat: ${file}: Is a directory`;

        // Funny response for binary files
        if (file.endsWith('.exe') || file.endsWith('.bin')) {
            return this.getMessage('binary') || 'Error: Binary file... just kidding, it\'s empty.';
        }

        return target.content;
    }

    mkdir(dir) {
        if (!dir) return 'usage: mkdir [directory]';
        const msg = this.getMessage('mkdir') || "mkdir: cannot create directory '{dir}': Permission denied";
        return msg.replace('{dir}', dir);
    }

    touch(file) {
        if (!file) return 'usage: touch [file]';
        const msg = this.getMessage('touch') || "touch: cannot touch '{file}': Permission denied";
        return msg.replace('{file}', file);
    }

    sudo(cmd) {
        return this.getMessage('sudo') || `[sudo] password for guest: <br><span style="color:red">Authentication failed.</span>`;
    }

    rm(file) {
        if (!file) return 'usage: rm [file]';
        if (file === '/' || file === '*') return 'I can\'t let you do that, Dave.';
        const msg = this.getMessage('rm') || "rm: cannot remove '{file}': Permission denied.";
        return msg.replace('{file}', file);
    }

    getMessage(key) {
        if (this.data.terminalConfig && this.data.terminalConfig.messages && this.data.terminalConfig.messages[key]) {
            return this.data.terminalConfig.messages[key];
        }
        return null;
    }

    // Helpers
    resolveChild(name) {
        if (name && name.length > 1 && name.endsWith('/')) {
            name = name.slice(0, -1);
        }
        return this.currentDir.children[name];
    }

    resolvePath(pathStr) {
        // Simple resolver for now (only supports child, .., ~)
        if (pathStr === '~') return this.root.children['home'].children['guest'];

        if (pathStr && pathStr.length > 1 && pathStr.endsWith('/')) {
            pathStr = pathStr.slice(0, -1);
        }
        return this.currentDir.children[pathStr];
    }

    getPromptPath() {
        const p = this.currentPath.join('/');
        if (p === 'home/guest') return '~';
        if (p.startsWith('home/guest/')) return '~/' + p.substring(11);
        return '/' + p;
    }
}
