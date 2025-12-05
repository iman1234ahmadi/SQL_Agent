## SQL MCP Agent (Mastra + MCP + SQLite)

### Features
- Natural language to SQL using Groq models (tool-calling style)
- MCP-like WebSocket SQL server (execute_sql, get_schema)
- SQLite schema with realistic relations and seed data
- Data redaction: only metadata/preview goes to LLM
- Human-in-the-loop approval of SQL plan
- Optional scorer (LLM-as-a-Judge)
- Docker Compose for one-command run

### Requirements
- Node.js 18+ and Docker
- `GROQ_API_KEY` environment variable

### Run with Docker
1. Set environment variable before starting: `set GROQ_API_KEY=your_key`
2. `docker compose up --build`
3. Agent REST API at `http://localhost:3000`

### API Usage
- Plan only (HITL):
  POST /ask
  { "question": "مجموع مبلغ سفارش‌های مشتری Ali Reza چقدر است؟" }

- Approve and execute:
  POST /ask
  { "question": "...", "approve": true }

Response includes: SQL plan, redacted preview, and LLM explanation.

### Monorepo
- `mcp-server`: WebSocket server with SQLite
- `agent`: REST agent that talks to Groq and MCP server
- `db/`: schema and seed
- `scripts/`: scorer and dataset

