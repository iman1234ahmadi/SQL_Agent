import 'dotenv/config';
import { WebSocketServer, WebSocket } from 'ws';
import pino from 'pino';
import path from 'node:path';
import { SQLiteService } from './sqlite.js';
import { makeTools } from './tools.js';

const logger = pino({ transport: { target: 'pino-pretty' } });

const PORT = parseInt(process.env.MCP_PORT || '3001', 10);
const DB_PATH = process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'app.sqlite');
const SCHEMA_PATH = process.env.SCHEMA_PATH || path.resolve(process.cwd(), '..', 'db', 'schema.sql');
// const SEED_PATH = process.env.SEED_PATH || path.resolve(process.cwd(), '..', 'db', 'seed.sql');

const db = new SQLiteService(DB_PATH);
db.migrate(SCHEMA_PATH);
// db.seed(SEED_PATH);

const { tools } = makeTools(db);

// Simple JSON-RPC over WebSocket tailored for MCP-like tool calls
const wss = new WebSocketServer({ port: PORT });
logger.info({ PORT }, 'MCP SQL server started');

wss.on('connection', (socket: WebSocket) => {
  logger.info('Client connected');

  socket.on('message', async (raw: Buffer) => {
    try {
      const msg = JSON.parse(raw.toString());
      const { id, method, params } = msg;

      const tool = tools.find((t) => t.name === method);
      if (!tool) {
        socket.send(JSON.stringify({ id, error: `Unknown method: ${method}` }));
        return;
      }
      const parsed: any = tool.inputSchema.parse(params || {});
      const result: any = await tool.handler(parsed);
      socket.send(JSON.stringify({ id, result }));
    } catch (e: any) {
      logger.error(e);
      socket.send(JSON.stringify({ error: e.message || 'Internal error' }));
    }
  });
});

