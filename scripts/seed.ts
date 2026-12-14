// Loads demo data into the DB as a fake repo so /repos works locally without GitHub.
// Usage: pnpm db:seed [owner/repo]
import { getDb } from "../src/lib/db";
import { saveSync } from "../src/lib/db/store";
import { generateDemoData } from "../src/lib/demo/generate";

const DAY = 86_400_000;

async function main() {
  const fullName = process.argv[2] ?? "local/seeded-repo";
  // Shift demo data so it ends today.
  const end = new Date();
  const demo = generateDemoData(7, { from: new Date(end.getTime() - 90 * DAY), to: end });
  // Deployment ids are global (like GitHub's), so namespace them per repo.
  const data = {
    ...demo,
    deployments: demo.deployments.map((d) => ({ ...d, id: `${fullName}#${d.id}` })),
  };
  await saveSync(getDb(), fullName, data);
  console.log(
    `Seeded ${fullName}: ${data.deployments.length} deploys, ${data.commits.length} commits`,
  );
}

main().then(
  () => process.exit(0),
  (e: unknown) => {
    console.error(e);
    process.exit(1);
  },
);
