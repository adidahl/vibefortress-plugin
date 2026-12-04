# Vibefortress in DeepSeek Harness

Vibefortress checks the project you are working on for leaked secrets, vulnerable packages, common code mistakes and risky configuration. It runs on this computer. Your code is not uploaded.

## How to use it

Open a project and say **check my app**, or type `/vibefortress-start`.

## What this plugin adds

- **Vibefortress skills.** Three skills for the assistant: `/vibefortress` (check, explain, fix), `/vibefortress-start` (first run) and `/vibefortress-nudges` (quiet the reminders).
- **Vibefortress local scanner.** The scanner, connected as the MCP server `vibefortress-local`. It is the signed npm package `vibefortress` at the same version as this plugin and runs on the app's own runtime, so you do not need Node.

Turning the plugin off stops the scanner and removes the skills. Uninstall removes both.

## Good to know

- Local scanner only. The hosted Vibefortress service (deeper review, dashboard) is not connected here, because DeepSeek Harness cannot sign in to it yet.
- On first use the scanner downloads three open-source tools (gitleaks, OSV-Scanner, Opengrep) and checks each against a fixed SHA-256 value before running it.
- What leaves your computer: the package names and exact versions of your project are looked up in the public OSV vulnerability database (osv.dev), for some package files (a `requirements.txt`, for example) the OSV-Scanner also asks Google's open package service (api.deps.dev) which indirect packages they pull in (names and versions only), and the downloads named above are fetched. Your code is not sent anywhere.
- Privacy: https://www.vibefortress.com/privacy
