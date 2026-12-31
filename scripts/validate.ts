import { readContent } from "./content-files.ts";

const { files, problems } = readContent();
for (const problem of problems) console.error(problem);
console.log(`${files.length} readings, ${problems.length} problems`);
if (problems.length > 0) process.exitCode = 1;
