# Browser Automation Stack

Workspace default for web research, scraping, and browser automation.

## Routing rule

Use the lightest reliable layer first:

1. **Tavily / web search** — discover sources, trends, competing products, and current references.
2. **`web_fetch` / Scrapling-style extraction** — extract readable content or structured data from known URLs when static HTML is enough.
3. **OpenClaw browser** — one-off interactive browsing during a chat: inspect pages, verify login state, click around, take quick screenshots.
4. **Puppeteer Core** — repeatable automation that should become an asset: scheduled checks, form filling, landing-page QA, screenshots, JS-rendered scraping, and workflows that need versioned scripts.

Short form: **search with Tavily → extract with Scrapling/fetch → interact once with OpenClaw browser → automate repeats with Puppeteer**.

## Puppeteer local setup

- Package installed in workspace: `puppeteer-core`
- Chromium executable: `/snap/bin/chromium`
- Default launch snippet:

```js
import puppeteer from 'puppeteer-core';

const browser = await puppeteer.launch({
  executablePath: '/snap/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
```

## Policy

- Do not use Puppeteer for simple static pages when `web_fetch` or API access is enough.
- Use Puppeteer when JavaScript rendering, login/session state, clicks, uploads, screenshots, or repeated browser workflows are required.
- For external/public actions such as final form submission, posting, purchasing, or messaging, stop before the irreversible step unless the user explicitly approved it.
