import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from '@modelcontextprotocol/ext-apps/server';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';

const PORT = Number(process.env.PORT ?? 8787);
const MCP_PATH = '/mcp';
const RESOURCE_URI = 'ui://analog-select/panel-v1.2.html';
const widgetHtml = readFileSync(new URL('./public/analog-select.html', import.meta.url), 'utf8');
const catalogs = JSON.parse(readFileSync(new URL('./catalogs.json', import.meta.url), 'utf8'));

function createAnalogServer() {
  const server = new McpServer({ name: 'analog-select', version: '1.2.0' });

  registerAppResource(server, 'ANALOG SELECT panel', RESOURCE_URI, {}, async () => ({
    contents: [{ uri: RESOURCE_URI, mimeType: RESOURCE_MIME_TYPE, text: widgetHtml,
      _meta: { ui: { prefersBorder: true } } }],
  }));

  registerAppTool(server, 'open_analog_select', {
    title: 'Abrir ANALOG SELECT',
    description: 'Abre el panel interactivo ANALOG SELECT v1.2 para configurar cámara, formato, lente, película, iluminación, revelado, óptica y compilar prompts. Úsalo cuando el usuario escriba @ANALOG SELECT, pida abrir el panel o configurar una emulación fotográfica analógica.',
    inputSchema: {},
    _meta: {
      ui: { resourceUri: RESOURCE_URI },
      'openai/toolInvocation/invoking': 'Abriendo ANALOG SELECT…',
      'openai/toolInvocation/invoked': 'Panel ANALOG SELECT listo.',
      'openai/widgetDescription': 'Panel técnico de fotografía analógica con catálogo de 102 películas y compilador de prompts.',
    },
  }, async () => ({
    content: [{ type: 'text', text: 'Panel ANALOG SELECT v1.2 abierto. El usuario puede configurar los parámetros y compilar o enviar el prompt al chat.' }],
    structuredContent: { app: 'ANALOG SELECT', version: '1.2.0', filmCount: catalogs.films.length },
  }));

  server.registerTool('get_analog_catalog', {
    title: 'Consultar catálogo analógico',
    description: 'Devuelve catálogos de películas, cámaras, formatos, lentes, luces y procesos de ANALOG SELECT. Úsalo para responder preguntas técnicas sobre las opciones disponibles.',
    inputSchema: { category: z.enum(['films','cameras','formats','lenses','lights','processes']).optional() },
  }, async ({ category }) => {
    const result = category ? { [category]: catalogs[category] } : catalogs;
    return { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result };
  });

  server.registerTool('compile_analog_prompt', {
    title: 'Validar compilación ANALOG SELECT',
    description: 'Recibe los prompts ya compilados por el panel, los valida y devuelve la configuración para que ChatGPT continúe el flujo creativo. Se invoca desde el botón Enviar prompt al chat.',
    inputSchema: {
      positivePrompt: z.string().min(1).max(12000),
      negativePrompt: z.string().min(1).max(4000),
      summary: z.string().min(1).max(3000),
      audit: z.string().max(3000).optional(),
    },
  }, async (args) => ({
    content: [{ type: 'text', text: 'Configuración ANALOG SELECT recibida y validada. El prompt está listo para continuar en la conversación.' }],
    structuredContent: { ...args, validated: true, version: '1.2.0' },
  }));

  return server;
}

const httpServer = createServer(async (req, res) => {
  if (!req.url) return res.writeHead(400).end('Missing URL');
  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
  if (req.method === 'OPTIONS' && url.pathname === MCP_PATH) {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type, mcp-session-id, mcp-protocol-version',
      'Access-Control-Expose-Headers': 'Mcp-Session-Id',
    }).end();
    return;
  }
  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' })
      .end('ANALOG SELECT v1.2 MCP app is running. Connect ChatGPT to this server at /mcp.');
    return;
  }
  if (url.pathname === MCP_PATH && ['POST','GET','DELETE'].includes(req.method ?? '')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');
    const server = createAnalogServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on('close', () => { transport.close(); server.close(); });
    try {
      await server.connect(transport);
      await transport.handleRequest(req, res);
    } catch (error) {
      console.error('MCP request error:', error);
      if (!res.headersSent) res.writeHead(500).end('Internal server error');
    }
    return;
  }
  res.writeHead(404).end('Not Found');
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`ANALOG SELECT MCP server listening on http://localhost:${PORT}${MCP_PATH}`);
});
