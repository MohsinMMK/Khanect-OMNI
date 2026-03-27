import { createFileRoute } from '@tanstack/react-router';
import * as v from 'valibot';
export const Route = createFileRoute('/_auth/consent/$id')({
    params: {
        parse: (params) => ({
            id: v.parse(v.pipe(v.string(), v.uuid()), params.id),
        }),
        stringify: (params) => ({ id: params.id }),
    },
    // Component is lazy-loaded from _auth.consent.$id.lazy.tsx
});
