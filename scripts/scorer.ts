import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const MODEL = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';

type Item = { question: string; expectedSql: string };

async function main() {
  const file = path.resolve(process.cwd(), 'scripts', 'dataset.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8')) as Item[];
  const results = [] as any[];
  for (const item of data) {
    const prompt = `Rate the SQL for this question.\nQuestion: ${item.question}\nExpected SQL: ${item.expectedSql}\nOutput JSON: {score: number between 0 and 1, reason: string}`;
    const resp = await groq.chat.completions.create({
      model: MODEL,
      messages: [ { role: 'user', content: prompt } ],
      temperature: 0,
      response_format: { type: 'json_object' },
    });
    const parsed = JSON.parse(resp.choices[0]?.message?.content || '{}');
    results.push({ ...item, ...parsed });
  }
  console.log(JSON.stringify(results, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

