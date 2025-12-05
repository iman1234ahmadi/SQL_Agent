import { z, type ZodSchema } from 'zod';
import type { SQLiteService } from './sqlite.js';

export const ExecuteSqlArgs = z.object({
  sql: z.string().min(1),
  params: z.array(z.any()).optional().default([]),
});

export type ExecuteSqlArgs = z.infer<typeof ExecuteSqlArgs>;

type Tool = {
  name: string;
  description: string;
  inputSchema: ZodSchema<any>;
  handler: (args: any) => Promise<any>;
};

export function makeTools(db: SQLiteService): { name: string; tools: Tool[] } {
  const tools: Tool[] = [
    {
      name: 'execute_sql',
      description: 'Execute SQL against the SQLite database. Use only validated, parameterized queries.',
      inputSchema: ExecuteSqlArgs,
      handler: async (args: ExecuteSqlArgs) => {
        const rows = db.query(args.sql, args.params);
        return Promise.resolve({ rows });
      },
    },
    {
      name: 'get_schema',
      description: 'Return the SQL schema (DDL) of the database to guide query generation.',
      inputSchema: z.object({}),
      handler: async () => Promise.resolve({ schema: db.getSchema() }),
    },
  ];

  return { name: 'db-tools', tools };
}

