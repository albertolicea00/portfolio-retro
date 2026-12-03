# @albertolicea00's Portfolio Retro

Personal portfolio built like it's 1999: one plain **HTML** page, a few lines of **CSS**, white background, Times New Roman, blue links and bordered tables. No framework, no build step, no web fonts.

[![DuckDuckGo](https://img.shields.io/badge/DuckDuckGo-FF6600?logo=duckduckgo&logoColor=white)](https://duckduckgo.com/?q=albertolicea00)
[![Google](https://img.shields.io/badge/Google-4285F4?logo=google&logoColor=white)](https://www.google.com/search?q=albertolicea00)
[![Brave](https://img.shields.io/badge/Brave-FB542B?logo=brave&logoColor=white)](https://search.brave.com/search?q=albertolicea00)
[![Bing](https://img.shields.io/badge/Bing-008373?logo=bing&logoColor=white)](https://www.bing.com/search?q=albertolicea00)
[![Yahoo](https://img.shields.io/badge/Yahoo-6001D2?logo=yahoo&logoColor=white)](https://search.yahoo.com/search?p=albertolicea00)
[![Yandex](https://img.shields.io/badge/Yandex-E00000?logo=yandex&logoColor=white)](https://yandex.com/search/?text=albertolicea00)
[![Baidu](https://img.shields.io/badge/Baidu-2932E1?logo=baidu&logoColor=white)](https://www.baidu.com/s?wd=albertolicea00)

## 📼 Why Retro?

This is the **current** version of my portfolio, live at https://albertolicea00.vercel.app/. It replaces the modern one ([albertolicea00/portfolio](https://github.com/albertolicea00/portfolio)), which is kept as the previous version at https://albertolicea00-v1.vercel.app/. [See how it looked](https://github.com/albertolicea00/portfolio/blob/main/docs/screenshot-v1.jpg).

The big problem with UX today has nothing to do with AI: we've reached a point where the standards are so settled that every website follows the same rules and looks the same. Around 2010 every page was unique. Ugly, sure, but unique. Same with apps: Winamp skins, media player themes, everyone had their own look.

If everyone builds the same polished portfolio, why should I? To show the same work as everybody else I could just ask an AI to generate a new one. So I went the other way: a raw, plain HTML page, like the web used to be.

## ✨ Features

- 📼 **90s Look:** Browser-default styling, `<hr>` separators and `border="1"` tables
- 📄 **Content in the HTML:** Everything ships in `index.html`, so crawlers index it without running JavaScript
- 🔎 **SEO:** Semantic structure (`header`, `nav`, `main`, `section`, `footer`), Open Graph, Twitter cards, JSON-LD, canonical, `robots.txt`, `sitemap.xml` and `llms.txt`
- ✉️ **Contact Form:** Plain HTML form (submit + reset) handled by a serverless function that sends the message to Telegram and answers with an HTML page
- 🛡️ **Spam Protection:** Honeypot field and Cloudflare Turnstile verification
- 🕵️ **DevTools Easter Egg:** A welcome message for whoever opens the console
- 📱 **Responsive:** Fits phone screens without horizontal scrolling

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (JavaScript only for the console easter egg, analytics and Turnstile)
- **Backend (Serverless):** Node.js (Vercel Functions)
- **Messaging:** Telegram Bot API
- **Analytics:** Microsoft Clarity

## 📁 Project Structure

```bash
├── index.html              # The whole site
├── style.css               # Minimal 90s styling
├── console.js              # DevTools welcome message / easter egg
├── api/
│   └── contact.mjs         # Contact form handler (form POST -> Telegram -> HTML page)
├── img/                    # Avatar and project screenshots
├── pdf/                    # CV
├── robots.txt / sitemap.xml    # SEO
├── llms.txt                # Guidance for language-model crawlers
├── .env.example            # Environment variables for the contact form
├── LICENSE                 # MIT License
└── README.md
```

## 🔄 Updating Content

All content lives in `index.html`. Edit the matching section directly:

1. **Projects:** add or remove a `<tr>` in the `#projects` table (screenshot goes in `img/`).
2. **Experience:** add or remove a `<tr>` in the `#experience` table.
3. **Languages & Tech:** edit the rows of the `#skills` table.
4. **CV:** replace the PDF in `pdf/` and update the link in the navigation.

`processRequest` in `api/contact.mjs` is copied from the modern portfolio's `api/contact.mjs`. If you change the validation in one, update the other.

## 💻 Local Preview

Open `index.html` directly in the browser. The contact form needs the serverless function, so test it with the Vercel CLI:

```bash
vercel dev
```

Cloudflare Turnstile only renders on hostnames allowed for the site key, so it will show an error on `localhost` unless you add it in the Cloudflare dashboard.

## 🚀 Deployment

Deploy to [Vercel](https://vercel.com/). It serves the static files and picks up `api/contact.mjs` automatically.

### 🔑 Contact Form Environment Variables

- `TELEGRAM_BOT_TOKEN`: Your Telegram Bot API token (from [@BotFather](https://t.me/botfather)).
- `TELEGRAM_CHAT_ID`: Your Telegram numeric Chat ID (use `@userinfobot` to find yours).
- `TURNSTILE_SECRET_KEY`: Your Cloudflare Turnstile Secret Key.

*(The Turnstile Site Key goes in `index.html` inside the `<div class="cf-turnstile">` element, and the site's domain must be allowed for that key in Cloudflare.)*
