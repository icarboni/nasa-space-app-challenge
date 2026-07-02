import { describe, it, expect } from "vitest";

import { ValueObject } from "./value-object";
import { StringValueObject } from "./string-value-object";
import { IntValueObject } from "./int-value-object";
import { InvalidArgumentError } from "../errors/invalid-argument-error";

class DummyName extends StringValueObject {}
class OtherName extends StringValueObject {}
class DummyCount extends IntValueObject {}

describe("ValueObject", () => {
  it("exposes the wrapped value", () => {
    expect(new DummyName("Earth").value).toBe("Earth");
    expect(new DummyCount(42).value).toBe(42);
  });

  it("throws when the value is null or undefined", () => {
    expect(() => new DummyName(null as unknown as string)).toThrow(
      InvalidArgumentError
    );
    expect(() => new DummyName(undefined as unknown as string)).toThrow(
      InvalidArgumentError
    );
  });

  it("considers two instances equal when class and value match", () => {
    expect(new DummyName("Mars").equals(new DummyName("Mars"))).toBe(true);
  });

  it("considers instances different when values differ", () => {
    expect(new DummyName("Mars").equals(new DummyName("Venus"))).toBe(false);
  });

  it("considers instances different when classes differ", () => {
    const other: ValueObject<string> = new OtherName("Mars");
    expect(new DummyName("Mars").equals(other)).toBe(false);
  });

  it("converts to string", () => {
    expect(new DummyCount(7).toString()).toBe("7");
  });
});
