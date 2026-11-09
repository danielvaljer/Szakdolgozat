import { describe, expect, it } from "vitest";
import {
  formatInventoryCode,
  isValidTypeCode,
  nextInventoryCode,
  slugify,
  splitInventoryCode,
} from "./code";

describe("splitInventoryCode", () => {
  it("szétválasztja a típust és a sorszámot", () => {
    expect(splitInventoryCode("ING-0042")).toEqual({ typeCode: "ING", sequence: 42 });
  });

  it("kisbetűt és szóközt is elfogad", () => {
    expect(splitInventoryCode(" mel-0007 ")).toEqual({ typeCode: "MEL", sequence: 7 });
  });

  it("érvénytelen kódra null-t ad", () => {
    expect(splitInventoryCode("ING")).toBeNull();
    expect(splitInventoryCode("ING-42")).toBeNull();
    expect(splitInventoryCode("ing-0042-x")).toBeNull();
  });
});

describe("nextInventoryCode", () => {
  it("a legnagyobb sorszám után folytat (nem a darabszám után)", () => {
    const codes = ["ING-0001", "ING-0007", "MEL-0002"];
    expect(nextInventoryCode("ING", codes)).toBe("ING-0008");
  });

  it("más típus sorszámát nem számolja bele", () => {
    expect(nextInventoryCode("MEL", ["ING-0099", "MEL-0003"])).toBe("MEL-0004");
  });

  it("üres listánál az első kódot adja", () => {
    expect(nextInventoryCode("PRU", [])).toBe("PRU-0001");
  });

  it("négy jegyűre tölt, de nagyobb sorszámnál sem vág le", () => {
    expect(formatInventoryCode("ING", 42)).toBe("ING-0042");
    expect(nextInventoryCode("ING", ["ING-9999"])).toBe("ING-10000");
  });
});

describe("isValidTypeCode", () => {
  it("2–4 nagybetűt fogad el", () => {
    expect(isValidTypeCode("ING")).toBe(true);
    expect(isValidTypeCode("ming")).toBe(true);
    expect(isValidTypeCode("I")).toBe(false);
    expect(isValidTypeCode("INGGZ")).toBe(false);
    expect(isValidTypeCode("I1G")).toBe(false);
  });
});

describe("slugify", () => {
  it("ékezetet leveszi és kötőjelet tesz", () => {
    expect(slugify("Kalotaszegi")).toBe("kalotaszegi");
    expect(slugify("Dél-Alföldi")).toBe("del-alfoldi");
    expect(slugify("  Mezőségi táncok  ")).toBe("mezosegi-tancok");
  });
});
