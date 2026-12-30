# ANALOG SELECT v1.2 — ChatGPT App package

This package wraps the existing ANALOG SELECT panel in an MCP App, using the current MCP Apps UI bridge. It is deployable source, not an already-installed ChatGPT app.

## Included

- `public/analog-select.html`: interactive dark/amber panel with all 102 film options and the original controls/compiler.
- `server.mjs`: MCP server with `open_analog_select`, `get_analog_catalog`, and `compile_analog_prompt` tools.
- `catalogs.json`: 102 films plus camera, format, lens, light and process catalogs.
- `SKILL.md`: portable behavioral instructions for the ANALOG SELECT workflow.
- `Dockerfile` and `render.yaml`: deployment scaffold for a Docker-capable host such as Render.

## Requirements

- Node.js 22.6 or newer.
- A public HTTPS endpoint for the MCP server when connecting it to ChatGPT.
- A ChatGPT environment where Developer Mode / custom MCP apps are available.

## Run locally

```bash
npm install
npm start
```

The MCP endpoint listens at `http://localhost:8787/mcp`.

## Deploy

1. Put this folder in a Git repository you control.
2. Create a new Docker web service from that repository in your hosting provider.
3. Set the service's start command to the Dockerfile default; it listens on port `8787`.
4. Copy the public HTTPS service URL. The MCP connection URL is that exact URL plus `/mcp`.
5. Keep the service public so ChatGPT can reach the MCP endpoint. This app stores no user data and uses no secrets; do not add credentials to the repository.

`render.yaml` is a starting deployment blueprint. Choose the hosting plan that suits your needs; the file uses a basic starter service and may incur provider charges.

## Connect in ChatGPT

1. Open ChatGPT settings and enable Developer Mode if the account/workspace exposes it.
2. Open the Apps / Connectors area and choose the option to create or add a custom app/connector.
3. Enter the public HTTPS MCP URL ending in `/mcp`.
4. Save/connect. The app exposes **Abrir ANALOG SELECT**. The tool description is tuned for requests such as `@ANALOG SELECT` or “Abre ANALOG SELECT”.
5. If the app is edited, redeploy/restart the server and refresh the app connection.

Availability of Developer Mode and custom app connections depends on account/workspace settings. This package does not bypass those controls.

## Tools

- `open_analog_select`: renders the UI resource inside ChatGPT.
- `get_analog_catalog`: returns all catalog options or one requested category.
- `compile_analog_prompt`: accepts the panel's compiled positive/negative prompts and technical summary.

The panel compiles locally, calls the MCP validation tool, then sends the finished prompt into the conversation using the MCP Apps `ui/message` bridge.

## Validation performed in this workspace

- `server.mjs` passed `node --check`.
- `catalogs.json` parses and contains 102 films, 28 cameras, 8 formats, 17 lenses, 34 lighting options and 8 processes.
- Dependency installation was attempted but timed out in this environment, so a live server handshake was not verified here.

## Important

This source package has not been deployed to a public host or registered in the user's ChatGPT account. Final connection requires a user-controlled public HTTPS endpoint and account-level Developer Mode/custom app availability.
