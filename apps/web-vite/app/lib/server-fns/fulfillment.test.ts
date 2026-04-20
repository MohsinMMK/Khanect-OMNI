import { describe, it, expect } from "vite-plus/test";
import * as v from "valibot";
import {
  AdjustStockInputSchema,
  CreateQueueItemInputSchema,
  UpdateQueueItemStatusInputSchema,
  AcknowledgeAlertInputSchema,
} from "@khanect/data-layer";

describe("fulfillment server function input validators", () => {
  describe("adjustStockServerFn / AdjustStockInputSchema", () => {
    it("accepts valid adjust stock input", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        newQuantity: 50,
        reason: "restock" as const,
      };
      expect(() => v.parse(AdjustStockInputSchema, input)).not.toThrow();
    });

    it("rejects negative quantity", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        newQuantity: -1,
        reason: "restock" as const,
      };
      expect(() => v.parse(AdjustStockInputSchema, input)).toThrow();
    });

    it("rejects invalid reason", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        newQuantity: 10,
        reason: "theft",
      };
      expect(() => v.parse(AdjustStockInputSchema, input)).toThrow();
    });
  });

  describe("createQueueItemServerFn / CreateQueueItemInputSchema", () => {
    it("accepts valid requisition input", () => {
      const input = {
        type: "requisition" as const,
        priority: "urgent" as const,
        quantity: 5,
        wardName: "General Ward",
        bedName: "Bed 12",
      };
      expect(() => v.parse(CreateQueueItemInputSchema, input)).not.toThrow();
    });

    it("accepts valid prescription input", () => {
      const input = {
        type: "prescription" as const,
        priority: "routine" as const,
        quantity: 1,
        patientId: "00000000-0000-0000-0000-000000000002",
        itemName: "Paracetamol",
      };
      expect(() => v.parse(CreateQueueItemInputSchema, input)).not.toThrow();
    });

    it("rejects invalid type", () => {
      const input = {
        type: "lab",
        priority: "routine",
        quantity: 1,
      };
      expect(() => v.parse(CreateQueueItemInputSchema, input)).toThrow();
    });

    it("rejects quantity less than 1", () => {
      const input = {
        type: "requisition" as const,
        priority: "routine" as const,
        quantity: 0,
      };
      expect(() => v.parse(CreateQueueItemInputSchema, input)).toThrow();
    });
  });

  describe("updateQueueItemStatusServerFn / UpdateQueueItemStatusInputSchema", () => {
    it("accepts valid status transition", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        status: "in_progress" as const,
      };
      expect(() => v.parse(UpdateQueueItemStatusInputSchema, input)).not.toThrow();
    });

    it("rejects invalid status", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        status: "unknown",
      };
      expect(() => v.parse(UpdateQueueItemStatusInputSchema, input)).toThrow();
    });
  });

  describe("acknowledgeAlertServerFn / AcknowledgeAlertInputSchema", () => {
    it("accepts acknowledged status", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        status: "acknowledged" as const,
      };
      expect(() => v.parse(AcknowledgeAlertInputSchema, input)).not.toThrow();
    });

    it("accepts ordered status", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        status: "ordered" as const,
      };
      expect(() => v.parse(AcknowledgeAlertInputSchema, input)).not.toThrow();
    });

    it("rejects invalid status", () => {
      const input = {
        id: "00000000-0000-0000-0000-000000000001",
        status: "dismissed",
      };
      expect(() => v.parse(AcknowledgeAlertInputSchema, input)).toThrow();
    });
  });
});
