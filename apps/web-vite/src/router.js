import { createRouter as createTanStackRouter } from '@tanstack/react-router';
import { routeTree } from '../app/routeTree.gen';
export function getRouter() {
    return createTanStackRouter({
        routeTree,
        scrollRestoration: true,
    });
}
