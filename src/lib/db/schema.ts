import { index, integer, pgEnum, pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core";

export const deploymentStatus = pgEnum("deployment_status", ["success", "failure"]);

export const repositories = pgTable("repositories", {
  fullName: text("full_name").primaryKey(),
  lastSyncedAt: timestamp("last_synced_at", { withTimezone: true }),
});

export const deployments = pgTable(
  "deployments",
  {
    id: text("id").primaryKey(),
    repoFullName: text("repo_full_name")
      .notNull()
      .references(() => repositories.fullName, { onDelete: "cascade" }),
    environment: text("environment").notNull(),
    sha: text("sha").notNull(),
    status: deploymentStatus("status").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    prNumber: integer("pr_number"),
    prTitle: text("pr_title"),
    prAuthor: text("pr_author"),
    prUrl: text("pr_url"),
  },
  (t) => [index("deployments_repo_created_idx").on(t.repoFullName, t.createdAt)],
);

export const deploymentCommits = pgTable(
  "deployment_commits",
  {
    deploymentId: text("deployment_id")
      .notNull()
      .references(() => deployments.id, { onDelete: "cascade" }),
    sha: text("sha").notNull(),
    committedAt: timestamp("committed_at", { withTimezone: true }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.deploymentId, t.sha] })],
);
