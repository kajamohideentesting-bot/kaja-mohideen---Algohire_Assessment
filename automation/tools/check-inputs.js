const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { parse } = require('pgsql-parser');
const { Collection, VariableScope } = require('postman-collection');

async function main() {
  const root = path.resolve(__dirname, '../..');
  const read = file => fs.readFile(path.join(root, file), 'utf8');
  const tree = await parse(await read('sql/seed.sql'));
  const ddl = tree.stmts.filter(({ stmt }) => stmt.CreateStmt);
  const inserts = tree.stmts.filter(({ stmt }) => stmt.InsertStmt);
  assert.equal(tree.stmts.length, 10);
  assert.equal(ddl.length, 5);
  assert.equal(inserts.length, 5);
  const rows = inserts.map(({ stmt }) => stmt.InsertStmt.selectStmt.SelectStmt.valuesLists.length);
  assert.deepEqual(rows, [7, 8, 11, 9, 4]);
  console.log('PostgreSQL grammar accepted the seed: 5 CREATE TABLE, 5 INSERT, 39 tuples. No SQL executed.');
  const collection = new Collection(JSON.parse(await read('api/collection.json')));
  const scope = new VariableScope(JSON.parse(await read('api/environment.json')));
  assert.equal(collection.items.count(), 4);
  const total = collection.items.all().reduce((n, folder) => n + folder.items.count(), 0);
  assert.equal(total, 22);
  for (const key of ['username', 'password', 'token', 'bookingId']) assert.equal(scope.get(key), '');
  for (const key of ['apiBaseUrl', 'webBaseUrl']) assert.equal(new URL(scope.get(key)).protocol, 'https:');
  console.log('Postman SDK loaded 4 folders and 22 requests. Exported credentials and runtime IDs are blank.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
