#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/18aaff85f0e01a4e0226c7ef0e9b851890cbc3489f5fbc46af381df551db8422/contract';
import endContract from '../../snapshots/18aaff85f0e01a4e0226c7ef0e9b851890cbc3489f5fbc46af381df551db8422/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/e3814526e91019f1c8ef6b140117cfe419e769b56467c8ec7bddf93de38a5dee/contract';
import startContract from '../../snapshots/e3814526e91019f1c8ef6b140117cfe419e769b56467c8ec7bddf93de38a5dee/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'RateLimit',
        columns: [
          col('count', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('key', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('windowStart', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'RateLimit',
        constraint: 'RateLimit_key_key',
        columns: ['key'],
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'RateLimit' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
