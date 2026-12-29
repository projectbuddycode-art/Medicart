import { describe, expect, it } from "vitest";
import { matchesPrescriptionSignature } from "./validations";

const bytes = (...values: number[]) => new Uint8Array(values);
const text = (value: string) => new TextEncoder().encode(value);

describe("prescription file signatures", () => {
  it("accepts real PDF, JPG and PNG openings", () => {
    expect(matchesPrescriptionSignature(text("%PDF-1.7\n"), "application/pdf")).toBe(true);
    expect(matchesPrescriptionSignature(bytes(0xff, 0xd8, 0xff, 0xe0), "image/jpeg")).toBe(true);
    expect(
      matchesPrescriptionSignature(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a), "image/png"),
    ).toBe(true);
  });

  it("rejects a file whose contents do not match its claimed type", () => {
    expect(matchesPrescriptionSignature(text("<html><script>"), "image/png")).toBe(false);
    expect(matchesPrescriptionSignature(text("%PDF-1.7\n"), "image/jpeg")).toBe(false);
  });

  it("rejects unknown types and empty files", () => {
    expect(matchesPrescriptionSignature(text("<html>"), "text/html")).toBe(false);
    expect(matchesPrescriptionSignature(bytes(), "application/pdf")).toBe(false);
  });

  it("falls back to the filename when the browser sends no type", () => {
    expect(matchesPrescriptionSignature(text("%PDF-1.7\n"), "", "scan.pdf")).toBe(true);
    expect(matchesPrescriptionSignature(text("<html>"), "", "scan.pdf")).toBe(false);
  });
});
