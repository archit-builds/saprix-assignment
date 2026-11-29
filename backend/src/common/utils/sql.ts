import { Prisma } from '@prisma/client';

/**
 * Timestamps are stored as UTC in `timestamp without time zone` columns.
 * Binding them as plain text and casting to `timestamp` keeps raw SQL
 * independent of the database session's TimeZone setting.
 */
export function sqlTimestamp(date: Date): Prisma.Sql {
  const utc = date.toISOString().replace('T', ' ').replace('Z', '');
  return Prisma.sql`${utc}::timestamp`;
}

export function sqlUuid(id: string): Prisma.Sql {
  return Prisma.sql`${id}::uuid`;
}
