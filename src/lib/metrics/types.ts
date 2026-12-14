export type DeploymentStatus = "success" | "failure";

export interface PullRequest {
  number: number;
  title: string;
  author: string;
  url: string;
}

export interface Deployment {
  id: string;
  createdAt: Date;
  status: DeploymentStatus;
  /** Commit SHAs shipped by this deployment. */
  commitShas: string[];
  environment: string;
  /** PR that introduced the deployed head commit, if any. */
  pullRequest?: PullRequest;
}

export interface Commit {
  sha: string;
  committedAt: Date;
}

export interface DateRange {
  from: Date;
  to: Date;
}

export type DoraLevel = "elite" | "high" | "medium" | "low";
