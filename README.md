# 📟 Terminal Portfolio

A retro-styled, interactive CLI (Command Line Interface) terminal portfolio. Built with vanilla JavaScript, CSS, and a dash of nostalgia.

##  Features
- **Interactive Terminal**: Full-featured CLI experience in your browser.
- **Virtual Filesystem**: Navigate through `projects/` and `experience/` using [ls](cci:1://file:///c:/Users/pranj/Documents/code/go/portfolio/js/app.js:353:0-364:1), `cd`, and [cat](cci:1://file:///c:/Users/pranj/Documents/code/go/portfolio/js/app.js:366:0-375:1).
- **Autocompletion**: Tab-based completion for commands and file paths.
...

##  Customization & Setup

You can easily adapt this portfolio for yourself by following these steps:

1.  **Fork this repository** to your own account.
2.  **Clone it** to your local machine:
    ```bash
    git clone https://github.com/YOUR_USERNAME/trm-portfolio.git
    ```
3.  **Customize the Data**: Open `data/data.json` and replace the placeholder information with your own (name, social links, experience, projects, achievements, etc.).
4.  **Test Locally**: Run a simple local server to see your changes:
    ```bash
    # If you have Python installed:
    python -m http.server 3000
    ```
5.  **Push and Deploy**:
    - Commit and push your changes to your `main` branch.
    - Go to **Settings > Pages** in your GitHub repo and set the build source to the `main` branch.

Everything is data-driven, so you won't need to touch the core logic unless you want to add new terminal commands or change the styles!
