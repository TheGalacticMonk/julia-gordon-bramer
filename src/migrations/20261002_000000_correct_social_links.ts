import { sql, type MigrateDownArgs, type MigrateUpArgs } from '@payloadcms/db-d1-sqlite'

// Older site data had '#' placeholders or the old seed values. Update only those known
// values, leaving any later CMS edits intact.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(
    sql`UPDATE \`site_socials\` SET \`url\` = 'https://instagram.com/jgordonbramer/' WHERE \`platform\` = 'instagram' AND \`url\` IN ('#', 'https://www.instagram.com/jgordonbramer/');`,
  )
  await db.run(
    sql`UPDATE \`site_socials\` SET \`url\` = 'https://x.com/jgordonbramer' WHERE \`platform\` = 'x' AND \`url\` IN ('#', 'https://x.com/JGordonBramer', 'https://x.com/jgordonbramer/');`,
  )
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Data fixes are intentionally retained on schema rollback.
}
