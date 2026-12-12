import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

// "In the Press" entries can now be links to an article, with its headline. The quote column
// stays NOT NULL on purpose: SQLite can only relax it by rebuilding the table, and dropping
// press_quotes would cascade-delete the homepage's references to it. The collection's
// beforeChange hook stores '' for a mention with no quote instead.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`press_quotes\` ADD \`headline\` text;`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`press_quotes\` DROP COLUMN \`headline\`;`)
}
