import fs from 'node:fs';
import path from 'node:path';

for (const name of ['schema.sql', 'schema.mysql.sql']) {
  const source = path.resolve('src/db', name);
  const target = path.resolve('dist/db', name);

  if (!fs.existsSync(source)) {
    console.error(`ACC schema source missing: ${source}`);
    process.exit(1);
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(source, target);
  console.log(`ACC schema packaged: ${target}`);
}
