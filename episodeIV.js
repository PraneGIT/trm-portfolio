class StarWarsPlayer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.frames = [];
        this.currentFrame = 0;
        this.isPlaying = false;
        this.timer = null;
        this.url = 'https://raw.githubusercontent.com/itome/emacs-starwars/master/sw1.txt?t=' + Date.now();
    }

    async load() {
        try {
            const response = await fetch(this.url);
            const text = await response.text();
            this.parse(text);
            return true;
        } catch (error) {
            console.error('Failed to load Star Wars ASCII:', error);
            return false;
        }
    }

    parse(text) {
        const lines = text.split('\n');
        let i = 0;
        while (i < lines.length) {
            const duration = parseInt(lines[i]);
            if (isNaN(duration)) break;

            const frameLines = lines.slice(i + 1, i + 14);
            this.frames.push({
                duration: duration,
                content: frameLines.join('\n')
            });
            i += 14;
        }
    }

    start() {
        if (this.frames.length === 0) return;
        this.isPlaying = true;
        this.container.classList.add('active');
        this.playNextFrame();
    }

    playNextFrame() {
        if (!this.isPlaying) return;

        const frame = this.frames[this.currentFrame];
        this.container.textContent = frame.content;

        this.currentFrame = (this.currentFrame + 1) % this.frames.length;

        // Duration is in frames (approx 1/15th second per unit)
        const delay = frame.duration * (1000 / 15);

        this.timer = setTimeout(() => this.playNextFrame(), delay);
    }

    stop() {
        this.isPlaying = false;
        clearTimeout(this.timer);
        this.container.classList.remove('active');
    }
}
