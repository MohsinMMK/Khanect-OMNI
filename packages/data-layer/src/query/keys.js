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
    list: () => [...patientKeys.all, 'list'],
    detail: (id) => [...patientKeys.all, 'detail', id],
};
export const staffKeys = {
    all: ['staff'],
    list: () => [...staffKeys.all, 'list'],
};
export const billingKeys = {
    all: ['billing'],
    list: () => [...billingKeys.all, 'list'],
};
export const complianceKeys = {
    all: ['compliance'],
    list: () => [...complianceKeys.all, 'list'],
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
    queue: (tenantId) => [...fulfillmentKeys.all, 'queue', tenantId],
    inventory: (tenantId) => [...fulfillmentKeys.all, 'inventory', tenantId],
    alerts: (tenantId) => [...fulfillmentKeys.all, 'alerts', tenantId],
};
