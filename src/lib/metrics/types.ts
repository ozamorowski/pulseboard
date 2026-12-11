export type DeploymentStatus = "success" | "failure";

export interface Deployment {
  id: string;
  createdAt: Date;
  status: DeploymentStatus;
  /** Commit SHAs shipped by this deployment. */
  commitShas: string[];
  environment: string;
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
