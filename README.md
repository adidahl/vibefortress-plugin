# Vibefortress

Security that keeps up with vibe coding. Vibefortress scans your project on your own computer for leaked secrets, vulnerable packages, common code mistakes and risky configuration. It explains each finding in plain language and fixes it on a new branch when you say so. It never blocks a commit or a push. The quick local check needs no account; the deep scan uses the Vibefortress service and asks you to sign in with GitHub the first time.

This one repository is the plugin for every tool below: one shared set of skills, agents, hooks and settings, with a small manifest for each tool.

## Install

One command installs the plugin in every supported tool it finds on your computer: Claude Code, Codex, Grok Build CLI, Kimi Code, GitHub Copilot CLI, VS Code.

```
npx plugins add adidahl/vibefortress-plugin
```

`plugins` is an open-source installer from Vercel Labs, not ours. It sends anonymous install statistics unless you switch that off: put `DISABLE_TELEMETRY=1` in front of the command. `npx plugins discover adidahl/vibefortress-plugin` only shows what it would install.

Then open a project and say **check my app**.

### DeepSeek Harness

In the app open **Plugins**, choose **Add plugin**, paste this address, then **Install** and **Enable now**:

```
github:adidahl/vibefortress-plugin
```

Vibefortress then shows under Plugins > Installed with two parts: its three skills (`/vibefortress`, `/vibefortress-start`, `/vibefortress-nudges`) and the local scanner. The scanner runs on the app's own runtime, so you do not need Node. Local scanner only: DeepSeek Harness cannot sign in to the hosted service yet. The app's package installer may ask before it installs a package that was published very recently.

### Grok Build CLI (the terminal tool, `grok`)

```
grok plugin install adidahl/vibefortress-plugin#plugins/vibefortress --trust
```

This is grok's own command: it installs the plugin from this repository with its skills, helper agent, reminders and both servers. Then run `grok mcp login vibefortress` once: it opens your browser, you sign in with GitHub, and the terminal says the server is ready. The scanner runs on your computer and needs Node 20 or newer. It sits beside the Claude Code and Codex plugins: grok also shows what Claude Code installed, so a computer that already has the Claude Code plugin needs nothing more. `npx vibefortress` sets up Claude Code, Codex and grok in one run. To remove it: `grok plugin uninstall vibefortress`.

### Grok Build (the Cursor desktop app)

First link your Grok account to GitHub once: at the bottom of the app's sidebar, under Getting Started, click **Connect GitHub** and approve it (without it the import below adds nothing and shows no error). Then open **Customize**, then **Plugins**, click **Add** and choose **From GitHub Repository**. Paste this address, keep the scope on User and click **Import**:

```
https://github.com/adidahl/vibefortress-plugin
```

Then click **Browse Marketplace**, search for **vibefortress** and click **Add**. Vibefortress shows on the Plugins page with two servers: `vibefortress-local` (the scanner, 12 tools, runs on your computer and needs Node 20 or newer) and `vibefortress` (the hosted service). The hosted one says **Needs Authentication**: click **Sign In** and sign in with GitHub in your browser, then allow the browser to open Grok Build. You also get the three skills, the helper agent and the reminders. To remove it, open Vibefortress on the Plugins page and choose **Uninstall**. The app reads the folder `plugins/vibefortress-cursor` of this repository.

### Our own installer

```
npx vibefortress
```

It sets up Claude Code and Codex with the same plugin, and adds the two Vibefortress connections to Cursor, VS Code, Windsurf (Devin Desktop) and Gemini CLI. It shows its plan and asks before it changes anything; `npx vibefortress --dry-run` only looks, and `npx vibefortress uninstall` removes what it added. Use it for Windsurf and Gemini CLI, which the command above does not cover.

### Claude Code by hand

```
/plugin marketplace add adidahl/vibefortress-plugin
/plugin install vibefortress@vibefortress
/reload-plugins
```

Then open a project and say **check my app**, or run `/vibefortress:start`.

## Codex desktop

Run `npx vibefortress --client codex`. Setup registers this repository's Codex marketplace and installs the full plugin, including its three skills, advisory hooks and both MCP servers. It prints the sign-in command after verifying installation. Review and trust hooks in Codex, then start a new chat. The standalone public OpenAI directory listing is a different, restricted package.

In a script, non-interactive `codex exec` refuses MCP tools such as Vibefortress unless you start it with `--approve-for-me` (interactive Codex asks before each tool instead); and when you ask for a hosted deep review that way, say in your prompt that uploading its metadata to Vibefortress is allowed, or the approval reviewer may refuse the upload.

## What this plugin contains, and what it downloads

This repository holds the plugin's instructions for the assistant (three skills and two agents: one fixes findings on a branch, one reviews the findings of a deep scan independently), its hooks and its settings. It holds three short program files that you can read in a minute: `plugins/vibefortress/hooks/run.mjs` starts the hooks, and `dsh/skills.js` and `dsh/scanner.js` offer the skills and start the scanner in DeepSeek Harness. The scanner itself is not in this repository.

The plugin connects two servers: `vibefortress-local`, the scanner on your computer, and `vibefortress`, the hosted service at `https://www.vibefortress.com/mcp` that runs the deep scan. Your code stays on your computer: the local scanner sends the service file names, sizes, tool results with secrets masked, and package names and versions; Claude reads the code itself. You can turn either server off in `/mcp`.

The scanner itself is the npm package [`vibefortress`](https://www.npmjs.com/package/vibefortress). The plugin starts it with `npx -y vibefortress@0.1.93 mcp`, always at this one exact version (in DeepSeek Harness the app installs that same version beside the plugin and starts it directly), and its hooks use a copy of the same version that is fetched once into the plugin's own data folder (`npm install --ignore-scripts`, no other packages). The package has no dependencies. Each release is signed, and the scanner checks its own files against that signature when it starts.

On first use the scanner downloads three open-source tools (gitleaks, OSV-Scanner, Opengrep) and checks each against a fixed SHA-256 value before running it.

What leaves your computer, besides the hosted service above: the package names and exact versions of your project are looked up in the public OSV vulnerability database (osv.dev), and for some package files (a `requirements.txt`, for example) the OSV-Scanner also asks Google's open package service (api.deps.dev) which indirect packages they pull in, again names and versions only; the push warning asks GitHub whether the repository you push to is public (the owner and repository name only, through your own `gh` login or one anonymous request); the first-use downloads above and the one-time download of the pinned `vibefortress` package from npm. Nothing else is sent to any other service.

Needs Node 20 or newer on your PATH (not in DeepSeek Harness).

## What the hooks do

- When a session starts: one short line that offers a quick check.
- After a `git commit` run by Claude: scans the files in that commit and says in one line if something serious was added.
- Before a `git push` run by Claude: warns when a live-looking secret is about to reach a public repository. It warns; it does not stop the push.
- When Claude finishes a task: at most a short reminder about open findings.

Every hook ends quietly when Node or the package is missing.

## What stays on your computer

Your code, always. Only if you sign in and turn sync on does a short summary per finding (no code, no secret values) go to your Vibefortress workspace.

## Privacy

What the plugin and the hosted service handle, how long, and who to ask: [vibefortress.com/privacy](https://vibefortress.com/privacy).

## Licence

Proprietary, all rights reserved. See [LICENSE](LICENSE). Vibefortress is an independent product and is not made by Anthropic, OpenAI, DeepSeek, Vercel or any other tool maker named here.
