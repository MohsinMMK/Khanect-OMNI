export const tenantKeys = {
    all: ['tenant'],
    session: () => [...tenantKeys.all, 'session'],
};
export const scheduleKeys = {
    all: ['schedule'],
    window: (input) => [...scheduleKeys.all, 'window', input],
    formOptions: (tenantId) => [...scheduleKeys.all, 'form-options', tenantId],
};
export const facilitiesKeys = {
    all: ['facilities'],
    jobs: (input) => [...facilitiesKeys.all, 'jobs', input],
    alerts: (input) => [...facilitiesKeys.all, 'alerts', input],
    history: (input) => [...facilitiesKeys.all, 'history', input],
};
export const patientKeys = {
    all: ['patients'],
    list: (input = {}) => [...patientKeys.all, 'list', input],
    detail: (id) => [...patientKeys.all, 'detail', id],
    record: (id) => [...patientKeys.all, 'record', id],
};
export const staffKeys = {
    all: ['staff'],
    list: (input = {}) => [...staffKeys.all, 'list', input],
};
export const billingKeys = {
    all: ['billing'],
    list: () => [...billingKeys.all, 'list'],
    summary: (patientId) => [...billingKeys.all, 'summary', patientId],
};
export const complianceKeys = {
    all: ['compliance'],
    list: () => [...complianceKeys.all, 'list'],
    summary: (patientId) => [...complianceKeys.all, 'summary', patientId],
};
export const documentsKeys = {
    all: ['documents'],
    list: () => [...documentsKeys.all, 'list'],
};
export const statisticsKeys = {
    all: ['statistics'],
    overview: () => [...statisticsKeys.all, 'overview'],
};
export const fulfillmentKeys = {
    all: ['fulfillment'],
    board: (tenantId) => [...fulfillmentKeys.all, 'board', tenantId],
    queue: (tenantId, input = {}) => [...fulfillmentKeys.all, 'queue', tenantId, input],
    inventory: (tenantId, input = {}) => [...fulfillmentKeys.all, 'inventory', tenantId, input],
    alerts: (tenantId, input = {}) => [...fulfillmentKeys.all, 'alerts', tenantId, input],
};
export const tasksKeys = {
    all: ['tasks'],
    list: (input = undefined) => [...tasksKeys.all, 'list', input],
};
export const wardsKeys = {
    all: ['wards'],
    list: (input = undefined) => [...wardsKeys.all, 'list', input],
};
export const alertsKeys = {
    all: ['alerts'],
    list: (input = undefined) => [...alertsKeys.all, 'list', input],
};
