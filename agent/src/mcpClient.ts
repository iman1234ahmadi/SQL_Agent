import { WebSocket } from 'ws';

type RpcRequest = { id: string; method: string; params?: any };
type RpcResponse = { id?: string; result?: any; error?: any };

export class McpClient {
  private ws!: WebSocket;
  private inflight = new Map<string, (res: any, err?: any) => void>();

  constructor(private url: string) {}

  async connect(): Promise<void> {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) return;
    this.ws = new WebSocket(this.url);
    await new Promise<void>((resolve, reject) => {
      this.ws.once('open', () => resolve());
      this.ws.once('error', (e) => reject(e));
    });
    this.ws.on('message', (raw) => {
      const msg: RpcResponse = JSON.parse(raw.toString());
      if (!msg.id) return;
      const resolver = this.inflight.get(msg.id);
      if (resolver) {
        this.inflight.delete(msg.id);
        resolver(msg.result, msg.error);
      }
    });
  }

  async call(method: string, params?: any): Promise<any> {
    const id = Math.random().toString(36).slice(2);
    const req: RpcRequest = { id, method, params };
    await this.connect();
    const p = new Promise<any>((resolve, reject) => {
      this.inflight.set(id, (res, err) => (err ? reject(err) : resolve(res)));
    });
    this.ws.send(JSON.stringify(req));
    return p;
  }

  async getSchema(): Promise<string> {
    const { schema } = await this.call('get_schema', {});
    return schema as string;
  }

  async executeSql(sql: string, params: any[] = []): Promise<any> {
    const { rows } = await this.call('execute_sql', { sql, params });
    return rows;
  }
}

