import 'dotenv/config';
import express from 'express';
import pino from 'pino';
import Groq from 'groq-sdk';
import { McpClient } from './mcpClient.js';
import { redactRows, buildJudgePrompt, type QueryPlan } from './workflow.js';

const logger = pino({ transport: { target: 'pino-pretty' } });

const PORT = parseInt(process.env.AGENT_PORT || '3000', 10);
const MCP_URL = process.env.MCP_URL || 'ws://mcp-server:3001';
const MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const mcp = new McpClient(MCP_URL);

async function planQuery(question: string, schema: string): Promise<QueryPlan> {
  const sys = `You are a senior SQL engineer. Given a question and a SQLite schema, produce a safe parameterized SQL query and params. Only output JSON with keys sql, params, rationale.`;
  const user = `Schema:\n${schema}\nQuestion: ${question}`;
  const resp = await groq.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: user },
    ],
    temperature: 0,
    response_format: { type: 'json_object' },
  });
  const content = resp.choices[0]?.message?.content || '{}';
  const parsed = JSON.parse(content);
  return { sql: parsed.sql, params: parsed.params || [], rationale: parsed.rationale || '' };
}

const app = express();
app.use(express.json());

// Human-in-the-loop: optional approval step
app.post('/ask', async (req, res) => {
  try {
    const { question, approve } = req.body as { question: string; approve?: boolean };
    // if (!question) return res.status(400).json({ error: 'question required' });
    const schema = await mcp.getSchema();
    const plan = await planQuery(question, schema);

    if (!approve) {
      return res.json({ step: 'review', plan });
    }

    const rows = await mcp.executeSql(plan.sql, plan.params);
    const redacted = redactRows(rows);
    // LLM explanation without raw data
    const explain = await groq.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: 'Explain the result to a user briefly and clearly without fabricating data.' },
        { role: 'user', content: `Question: ${question}\nResult meta: ${JSON.stringify(redacted.meta)}\nPreview: ${JSON.stringify(redacted.preview)}` },
      ],
      temperature: 0.2,
    });
    const answer = explain.choices[0]?.message?.content ?? '';
    return res.json({ plan, meta: redacted.meta, preview: redacted.preview, answer });
  } catch (e: any) {
    logger.error(e);
    return res.status(500).json({ error: e.message || 'internal error' });
  }
});

app.post('/score', async (req, res) => {
  try {
    const { question, expectedSql, actualSql, resultMeta } = req.body as any;
    const prompt = buildJudgePrompt(question, expectedSql, actualSql, resultMeta);
    const judge = await groq.chat.completions.create({
      model: MODEL,
      messages: [ { role: 'user', content: prompt } ],
      temperature: 0,
    });
    res.json({ judgement: judge.choices[0]?.message?.content });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
}); 

app.listen(PORT, () => {
  logger.info({ PORT }, 'Agent server listening');
});

