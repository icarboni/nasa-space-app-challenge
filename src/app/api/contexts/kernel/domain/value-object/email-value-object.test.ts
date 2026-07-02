import { describe, it, expect } from "vitest";

import { EmailValueObject } from "./email-value-object";
import { InvalidArgumentError } from "../errors/invalid-argument-error";

class UserEmail extends EmailValueObject {}

describe("EmailValueObject", () => {
  it("accepts a valid email", () => {
    expect(new UserEmail("astronaut@nasa.gov").value).toBe(
      "astronaut@nasa.gov"
    );
  });

  it.each(["not-an-email", "missing@tld", "@nodomain.com", "spaces in@it.com"])(
    "rejects invalid email %s",
    (invalid) => {
      expect(() => new UserEmail(invalid)).toThrow(InvalidArgumentError);
    }
  );
});
