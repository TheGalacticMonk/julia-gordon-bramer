import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

// Press quotes become drag-to-reorder in the CMS (like Books) and Julia can add/remove them.
// Existing quotes get an order matching what the homepage showed before (newest first), so the
// site doesn't change on deploy. Leaving _order empty breaks dragging — see
// 20260926_231500_fix_essay_and_book_order.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`press_quotes\` ADD \`_order\` text;`)
  await db.run(sql`CREATE INDEX \`press_quotes__order_idx\` ON \`press_quotes\` (\`_order\`);`)
  await db.run(sql`UPDATE \`press_quotes\` SET \`_order\` = 'a' || printf('%06d', (SELECT COUNT(*) FROM \`press_quotes\` q WHERE q.\`created_at\` > \`press_quotes\`.\`created_at\` OR (q.\`created_at\` = \`press_quotes\`.\`created_at\` AND q.\`id\` > \`press_quotes\`.\`id\`)));`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`press_quotes__order_idx\`;`)
  await db.run(sql`ALTER TABLE \`press_quotes\` DROP COLUMN \`_order\`;`)
}
