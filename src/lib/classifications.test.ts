import { describe, expect, it } from "vitest";
import {
  assertNotUnrestrictedDispense,
  canEnterUnrestrictedCheckout,
  deriveClassificationFlags,
  requiresPrescription,
  searchMatches,
} from "./classifications";

const enquiryMode = {
  onlineDispensingEnabled: false,
  enquiryFirstMode: true,
};

const liveOtc = {
  classification: "OTC" as const,
  requiresPrescription: false,
  scheduleH1RecordRequired: false,
  scheduleXControls: false,
  checkoutAllowed: true,
};

const scheduleH = {
  classification: "SCHEDULE_H" as const,
  requiresPrescription: true,
  scheduleH1RecordRequired: false,
  scheduleXControls: false,
  checkoutAllowed: true,
};

describe("regulatory controls", () => {
  it("marks restricted schedules as prescription-only", () => {
    expect(requiresPrescription("SCHEDULE_H")).toBe(true);
    expect(requiresPrescription("SCHEDULE_H1")).toBe(true);
    expect(requiresPrescription("SCHEDULE_X")).toBe(true);
    expect(requiresPrescription("WELLNESS")).toBe(false);
  });

  it("blocks checkout while enquiry-first mode is on", () => {
    expect(canEnterUnrestrictedCheckout(liveOtc, enquiryMode)).toBe(false);
  });

  it("never allows Schedule H into unrestricted checkout", () => {
    expect(
      canEnterUnrestrictedCheckout(scheduleH, {
        onlineDispensingEnabled: true,
        enquiryFirstMode: false,
      }),
    ).toBe(false);
    expect(() =>
      assertNotUnrestrictedDispense(scheduleH, {
        onlineDispensingEnabled: true,
        enquiryFirstMode: false,
      }),
    ).toThrow(/Restricted medicines/);
  });

  it("derives H1 and X flags from classification", () => {
    expect(deriveClassificationFlags("SCHEDULE_H1")).toMatchObject({
      requiresPrescription: true,
      scheduleH1RecordRequired: true,
      checkoutAllowed: false,
    });
    expect(deriveClassificationFlags("SCHEDULE_X").scheduleXControls).toBe(true);
  });

  it("matches catalogue search by name, brand and SKU", () => {
    const product = {
      name: "Vitamin D3 Capsules",
      sku: "WEL-D3-60",
      brandName: "Nourish Labs (demo)",
    };
    expect(searchMatches("d3", product)).toBe(true);
    expect(searchMatches("WEL-D3-60", product)).toBe(true);
    expect(searchMatches("nourish", product)).toBe(true);
    expect(searchMatches("amoxicillin", product)).toBe(false);
  });
});
