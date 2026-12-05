/** Compatibility for the bounded PostgreSQL query forms used by ACC services.
 * Values remain bound parameters; this is not a general SQL transpiler.
 */
export function compileMysqlQuery(source: string, parameters: any[] = []) {
  let sql = source.trim().replace(/;\s*$/, '');
  let returning: { table: string; id: any } | undefined;
  if (/\bRETURNING\s+\*\s*$/i.test(sql)) {
    sql = sql.replace(/\s+RETURNING\s+\*\s*$/i, '');
    const insert = sql.match(/^INSERT\s+INTO\s+([a-z_]+)\s*\(\s*id\s*,[\s\S]*?\)\s*VALUES\s*\(\s*\$(\d+)\s*,/i);
    const update = sql.match(/^UPDATE\s+([a-z_]+)\s+SET\s+[\s\S]*?\s+WHERE\s+id\s*=\s*\$(\d+)\s*$/i);
    const match = insert || update;
    if (!match) throw new Error('mysql_unsupported_returning_query');
    const index = Number(match[2]) - 1;
    if (index >= parameters.length || parameters[index] == null) throw new Error('mysql_missing_returning_id');
    returning = { table: match[1], id: parameters[index] };
  }

  // Only the id conflict target exists in ACC's shared service SQL.
  sql = sql.replace(/\bON\s+CONFLICT\s*\(id\)\s+DO\s+NOTHING\s*$/i, 'ON DUPLICATE KEY UPDATE id = id');
  sql = sql.replace(/\bON\s+CONFLICT\s*\(id\)\s+DO\s+UPDATE\s+SET\s+([\s\S]*)$/i,
    (_match, assignments: string) => 'ON DUPLICATE KEY UPDATE ' + assignments.replace(/\bEXCLUDED\.([a-z_]+)/gi, 'VALUES($1)'));

  const values: any[] = [];
  // Preserve quoted literals, identifiers and comments before inspecting tokens.
  sql = sql.replace(/('(?:''|\\.|[^'])*'|"(?:""|\\.|[^"])*"|`[^`]*`|--[^\n]*|\/\*[\s\S]*?\*\/)|\$(\d+)|::jsonb\b|\bILIKE\b/gi,
    (token, quoted: string | undefined, position: string | undefined) => {
      if (quoted !== undefined) return quoted;
      if (position !== undefined) {
        const index = Number(position) - 1;
        if (index < 0 || index >= parameters.length || parameters[index] === undefined) throw new Error('mysql_missing_parameter');
        values.push(parameters[index]);
        return '?';
      }
      return /^::/i.test(token) ? '' : 'COLLATE utf8mb4_unicode_ci LIKE';
    });
  return { sql, values, returning };
}
