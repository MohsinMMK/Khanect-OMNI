export const tenantKeys = {
    all: ['tenant'],
    session: () => [...tenantKeys.all, 'session'],
};
export const scheduleKeys = {
    all: ['schedule'],
    window: (input) => [...scheduleKeys.all, 'window', input],
    formOptions: (tenantId) => [...scheduleKeys.all, 'form-options', tenantId],
};
