CREATE TYPE "public"."deployment_status" AS ENUM('success', 'failure');--> statement-breakpoint
CREATE TABLE "deployment_commits" (
	"deployment_id" text NOT NULL,
	"sha" text NOT NULL,
	"committed_at" timestamp with time zone NOT NULL,
	CONSTRAINT "deployment_commits_deployment_id_sha_pk" PRIMARY KEY("deployment_id","sha")
);
--> statement-breakpoint
CREATE TABLE "deployments" (
	"id" text PRIMARY KEY NOT NULL,
	"repo_full_name" text NOT NULL,
	"environment" text NOT NULL,
	"sha" text NOT NULL,
	"status" "deployment_status" NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "repositories" (
	"full_name" text PRIMARY KEY NOT NULL,
	"last_synced_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "deployment_commits" ADD CONSTRAINT "deployment_commits_deployment_id_deployments_id_fk" FOREIGN KEY ("deployment_id") REFERENCES "public"."deployments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployments" ADD CONSTRAINT "deployments_repo_full_name_repositories_full_name_fk" FOREIGN KEY ("repo_full_name") REFERENCES "public"."repositories"("full_name") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "deployments_repo_created_idx" ON "deployments" USING btree ("repo_full_name","created_at");