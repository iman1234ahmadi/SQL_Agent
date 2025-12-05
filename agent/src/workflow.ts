export type QueryPlan = {
  sql: string;
  params: any[];
  rationale: string;
};

export function redactRows(rows: any[], maxRows: number = 3): { preview: any[]; meta: { rowCount: number; columns: string[] } } {
  const preview = rows.slice(0, maxRows).map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, String(v).slice(0, 64)])));
  const columns = rows[0] ? Object.keys(rows[0]) : [];
  return { preview, meta: { rowCount: rows.length, columns } };
}

export function buildJudgePrompt(question: string, expectedSql: string, actualSql: string, resultMeta: { rowCount: number; columns: string[] }) {
  return `Evaluate the SQL response quality.
Question: ${question}
Expected SQL (reference if provided): ${expectedSql}
Actual SQL: ${actualSql}
Result meta: rows=${resultMeta.rowCount}, columns=${resultMeta.columns.join(',')}
Criteria: correctness, completeness, and clarity.
Score 0-1 with brief reason.`;
}

