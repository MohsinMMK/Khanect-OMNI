import * as v from 'valibot';
// Mobile alert severity vocabulary — distinct from facilities alert severity
export const AlertSeveritySchema = v.picklist([
    'low',
    'medium',
    'high',
    'urgent',
]);
export const MobileAlertSchema = v.object({
    id: v.string(),
    type: v.string(),
    severity: AlertSeveritySchema,
    title: v.string(),
    description: v.string(),
    createdAt: v.string(),
    entityId: v.string(),
    entityType: v.string(),
});
export const AlertsListResponseSchema = v.object({
    data: v.array(MobileAlertSchema),
    total: v.pipe(v.number(), v.integer(), v.minValue(0)),
});
export const AlertsListInputSchema = v.optional(v.object({
    severity: v.optional(AlertSeveritySchema),
    limit: v.optional(v.pipe(v.number(), v.integer(), v.minValue(1))),
    offset: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
}));
export const parseMobileAlert = v.parser(MobileAlertSchema);
export const safeParseMobileAlert = (input) => v.safeParse(MobileAlertSchema, input);
export const parseAlertsListResponse = v.parser(AlertsListResponseSchema);
