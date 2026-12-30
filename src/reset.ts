import { openDatabase } from "./db/connection.js";
import { databaseFile } from "./db/file.js";
import { resetToSampleData } from "./db/sample-data.js";
import { checkNodeVersion } from "./node-version.js";

try {
  checkNodeVersion(process.versions.node);
  const db = openDatabase(databaseFile);
  resetToSampleData(db, new Date());
  db.close();
  console.log(`Replaced everything in ${databaseFile} with sample data.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
