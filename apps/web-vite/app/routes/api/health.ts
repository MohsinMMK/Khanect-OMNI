import { createAPIFileRoute } from '@tanstack/react-start/api'

export const APIRoute = createAPIFileRoute('/api/health')({
  GET: async () => {
    const health = {
      status: 'ok',
      service: 'web-vite',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    }

    return Response.json(health, { status: 200 })
  },
})
