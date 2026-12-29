import { describe, expect, it } from "vitest";

import * as sponsorship from "@/data/sponsorship";

describe("sponsorship content", () => {
  it("states no prices", () => {
    const content = JSON.stringify(Object.values(sponsorship));
    expect(content).not.toMatch(/\$|price/i);
  });
});
