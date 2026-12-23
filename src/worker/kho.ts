/**
 * Kho dữ liệu: SQLite nằm trong Durable Object `PhongTrucTiep` (ADR-0006), cách gọi giống D1. Mỗi lần gọi là một giao dịch:
 * một lệnh hỏng thì huỷ cả lô.
 */
import type { PhongTrucTiep } from './phong-truc-tiep';

export type GiaTri = string | number | null;
export type Dong = Record<string, GiaTri>;

export interface CauLenh {
  sql: string;
  ts: GiaTri[];
}

export interface KetQua<T = Dong> {
  results: T[];
}

export class Lenh implements CauLenh {
  constructor(
    private readonly chay: (ds: CauLenh[]) => Promise<Dong[][]>,
    readonly sql: string,
    readonly ts: GiaTri[] = [],
  ) {}

  bind(...ts: GiaTri[]): Lenh {
    return new Lenh(this.chay, this.sql, ts);
  }

  async all<T = Dong>(): Promise<KetQua<T>> {
    const [results] = await this.chay([{ sql: this.sql, ts: this.ts }]);
    return { results: results as T[] };
  }

  async run(): Promise<void> {
    await this.all();
  }

  /** Dòng đầu, hoặc một cột của dòng đầu; không có dòng nào thì null. */
  async first<T = Dong>(cot?: string): Promise<T | null> {
    const dong = (await this.all()).results[0];
    if (!dong) return null;
    return (cot === undefined ? dong : (dong[cot] ?? null)) as T | null;
  }
}

export class Kho {
  constructor(private readonly chay: (ds: CauLenh[]) => Promise<Dong[][]>) {}

  prepare(sql: string): Lenh {
    return new Lenh(this.chay, sql);
  }

  async batch<T = Dong>(ds: Lenh[]): Promise<KetQua<T>[]> {
    const kq = await this.chay(ds.map(({ sql, ts }) => ({ sql, ts })));
    return kq.map((results) => ({ results: results as T[] }));
  }
}

interface CoPhong {
  PHONG: DurableObjectNamespace<PhongTrucTiep>;
}

/** Một phòng duy nhất cho cả website: giữ dữ liệu, đếm người xem và phát tin. */
export const phong = (env: CoPhong) => env.PHONG.getByName('chinh', { locationHint: 'apac' });

export const kho = (env: CoPhong): Kho => new Kho(async (ds) => (await phong(env).chayLenh(ds)) as Dong[][]);
