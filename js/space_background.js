class SpaceEffect {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        // Configuration
        this.stars = [];
        this.starCount = 200;
        this.speed = 2.0; // Base speed
        this.warpSpeed = 0; // Additional speed from interaction
        this.maxWarpSpeed = 20.0;
        this.chars = ['.', '*', '+', 'o', 'x'];
        this.warpDuration = 0;
        this.hyperdriveThreshold = 5000; // 5 seconds
        this.isHyperdriveTriggered = false;

        // Mouse/Focus
        this.mouseX = this.width / 2;
        this.mouseY = this.height / 2;

        // Initialize
        this.resize();
        this.initStars();

        // Bind events
        window.addEventListener('resize', () => this.resize());
        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });
        window.addEventListener('mousedown', () => this.warpSpeed = this.maxWarpSpeed);
        window.addEventListener('mouseup', () => this.warpSpeed = 0);

        // Touch support
        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.mouseX = e.touches[0].clientX;
                this.mouseY = e.touches[0].clientY;
            }
        });
        window.addEventListener('touchstart', () => this.warpSpeed = this.maxWarpSpeed);
        window.addEventListener('touchend', () => this.warpSpeed = 0);

        // Start loop
        this.animate();
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;
        this.canvas.width = this.width;
        this.canvas.height = this.height;
        this.centerX = this.width / 2;
        this.centerY = this.height / 2;
    }

    initStars() {
        this.stars = [];
        for (let i = 0; i < this.starCount; i++) {
            this.stars.push(this.createStar());
        }
    }

    createStar() {
        return {
            x: (Math.random() - 0.5) * this.width * 2, // Wider spread for warp
            y: (Math.random() - 0.5) * this.height * 2,
            z: Math.random() * 2000, // Depth
            char: this.chars[Math.floor(Math.random() * this.chars.length)]
        };
    }

    animate() {
        // Clear background with semi-transparent black for trails (optional) -- using solid for clear ASCII
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Calculate warp offset based on mouse
        // Mouse moves the "focal point" or destination
        const warpX = (this.mouseX - this.centerX) * 0.5;
        const warpY = (this.mouseY - this.centerY) * 0.5;

        const currentSpeed = this.speed + this.warpSpeed;

        // Track hyperdrive duration
        if (this.warpSpeed >= this.maxWarpSpeed && !this.isHyperdriveTriggered) {
            if (!this.warpStartTime) {
                this.warpStartTime = Date.now();
            } else {
                this.warpDuration = Date.now() - this.warpStartTime;
                if (this.warpDuration >= this.hyperdriveThreshold) {
                    this.isHyperdriveTriggered = true;
                    this.triggerHyperdrive();
                }
            }
        } else {
            this.warpStartTime = null;
            this.warpDuration = 0;
        }

        this.ctx.fillStyle = '#00ff41'; // Matrix Green
        this.ctx.font = '14px monospace';

        this.stars.forEach(star => {
            // Move star towards camera (decrease z)
            star.z -= currentSpeed;

            // Adjust X/Y based on warp (simple parallax)
            star.x -= warpX * 0.05 * (2000 / star.z);
            star.y -= warpY * 0.05 * (2000 / star.z);

            // Reset if passes camera
            if (star.z <= 0) {
                Object.assign(star, this.createStar());
                star.z = 2000;
            }

            // Project to 2D
            const scale = 500 / star.z; // FOV
            const sx = this.centerX + star.x * scale;
            const sy = this.centerY + star.y * scale;

            // Draw if within bounds
            if (sx > 0 && sx < this.width && sy > 0 && sy < this.height) {
                // Size/Opacity based on depth relative to Z
                const opacity = 1 - (star.z / 2000);
                this.ctx.globalAlpha = opacity;

                // Optional: Different size for closer stars
                const fontSize = Math.floor(10 + (scale * 2));
                this.ctx.font = `${Math.min(fontSize, 24)}px monospace`;

                this.ctx.fillText(star.char, sx, sy);
            }
        });

        this.ctx.globalAlpha = 1.0;

        requestAnimationFrame(() => this.animate());
    }

    setConfig(config) {
        if (config.style === 'space') {
            if (config.starCount) this.starCount = config.starCount;
            if (config.baseSpeed) this.speed = config.baseSpeed;
            if (config.warpSpeed) this.maxWarpSpeed = config.warpSpeed;
            this.initStars(); // Re-init with new count
        }
    }

    triggerHyperdrive() {
        // Dispatch custom event to be caught by app.js
        const event = new CustomEvent('hyperdriveTriggered');
        window.dispatchEvent(event);
    }
}
