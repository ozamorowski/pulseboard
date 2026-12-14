import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SetupSteps } from "./setup-steps";

describe("SetupSteps", () => {
  it("marks set and missing env vars without showing values", () => {
    render(<SetupSteps present={{ DATABASE_URL: true, GITHUB_TOKEN: false }} />);
    expect(screen.getByText("DATABASE_URL").parentElement).toHaveTextContent("(set)");
    expect(screen.getByText("GITHUB_TOKEN").parentElement).toHaveTextContent("(missing)");
  });
});
