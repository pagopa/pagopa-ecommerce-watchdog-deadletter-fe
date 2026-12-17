import { getSuggestedAction } from "../SuggestedActionsRules";
import rules from "../suggestedActionConfig.json";

describe("SuggestedActionsRules", () => {
    it("should return correct suggested action for a known rule (warning)", () => {
        const result = getSuggestedAction(
            "PAYMENT_ACCEPTED",
            "EXPIRED",
            "EXECUTED",
            "GOOGLEPAY"
        );
        expect(result).toEqual({
            suggestedAction: "Verificare con il PSP la possibilità di recupero SPO",
            severity: "warning",
        });
    });

    it("should return correct suggested action for a known rule (error)", () => {
        const result = getSuggestedAction(
            "CANCELLED",
            "REFUND_ERROR",
            "EXECUTED",
            "APPLEPAY"
        );
        expect(result).toEqual({
            suggestedAction: "Da stornare eComm",
            severity: "error",
        });
    });

    it("should return correct suggested action for a known rule (info)", () => {
        const result = getSuggestedAction(
            "CANCELLED",
            "REFUND_ERROR",
            "CANCELED",
            "BANCOMATPAY"
        );
        expect(result).toEqual({
            suggestedAction: "No Azioni",
            severity: "info",
        });
    });

    it("should return null when no rule matches", () => {
        const result = getSuggestedAction(
            "UNKNOWN_STATUS",
            "UNKNOWN_ECOMM_STATUS",
            "UNKNOWN_GATEWAY_STATUS",
            "UNKNOWN_METHOD"
        );
        expect(result).toBeNull();
    });

    it("should match rules with empty gatewayAuthorizationStatus correctly", () => {
        const result = getSuggestedAction(
            "CANCELLED",
            "REFUND_ERROR",
            null,
            "BANCOMATPAY"
        );
        expect(result).toEqual({
            suggestedAction: "Verificare stato NPG con PPI se CANCELLED/REFUNDED No Azioni se EXECUTED è da stornare*",
            severity: "warning",
        });

        const resultEmpty = getSuggestedAction(
            "CANCELLED",
            "REFUND_ERROR",
            "",
            "BANCOMATPAY"
        );
        expect(resultEmpty).toEqual(result);
    });

    it("should match rules with empty gatewayAuthorizationStatus in config correctly", () => {
        const result = getSuggestedAction(
            "CANCELLED",
            "REFUND_ERROR",
            null,
            "BANCOMATPAY"
        );
        expect(result).not.toBeNull();
    });

    it("should handle mixed case and whitespace in inputs", () => {
        const result = getSuggestedAction(
            " cancelled ",
            " refund_error ",
            " executed ",
            " cards "
        );
        expect(result).toEqual({
            suggestedAction: "Da stornare eComm",
            severity: "error",
        });
    });

    it("should handle undefined inputs as equivalent to null/empty", () => {
        const result = getSuggestedAction(
            "CANCELLED",
            "REFUND_ERROR",
            undefined,
            "BANCOMATPAY"
        );
        expect(result).not.toBeNull();
        expect(result?.severity).toBe("warning");
    });

    it("should match rules written with NULL when the v2 API returns null or N/A", () => {
        expect(getSuggestedAction("CANCELLED", "ACTIVATED", null, "N/A")).toEqual({
            suggestedAction: "No Azioni",
            severity: "info",
        });
        expect(getSuggestedAction("CANCELLED", "UNAUTHORIZED", undefined, "BANCOMATPAY")).toEqual({
            suggestedAction: "No Azioni",
            severity: "info",
        });
    });

    it("should reach every configured rule (no duplicated or shadowed rules)", () => {
        rules.forEach((rule) => {
            const result = getSuggestedAction(
                rule.nodoStatus,
                rule.eCommerceStatus,
                rule.gatewayAuthorizationStatus,
                rule.paymentMethodName
            );
            expect(result).toEqual({
                suggestedAction: rule.suggestedAction,
                severity: rule.severity,
            });
        });
    });
});
