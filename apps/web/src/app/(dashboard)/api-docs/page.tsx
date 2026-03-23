'use client'

import { useState } from 'react'
import { UniversalLayout } from '@/components/shared/layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'


// Import icons from phosphor directly
import { BookOpen, BracketsAngle, Graph } from '@phosphor-icons/react'

// Basic OpenAPI spec for your backend
const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Khanect Omni Health API',
    description: 'Hospital Management System API',
    version: '1.0.0',
    contact: {
      name: 'Khanect Support',
      email: 'support@khanect.com',
    },
  },
  servers: [
    {
      url: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
      description: 'Backend API Server',
    },
  ],
  tags: [
    { name: 'Authentication', description: 'Auth endpoints' },
    { name: 'Patients', description: 'Patient management' },
    { name: 'Schedule', description: 'Scheduling operations' },
    { name: 'Billing', description: 'Billing and invoices' },
    { name: 'AI', description: 'AI assistant endpoints' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        description: 'Check if the API is running',
        responses: {
          '200': {
            description: 'API is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    timestamp: { type: 'string', format: 'date-time' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/ai/chat': {
      post: {
        tags: ['AI'],
        summary: 'AI Chat',
        description: 'Stream chat responses from the AI assistant',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  messages: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        role: { type: 'string', enum: ['user', 'assistant', 'system'] },
                        content: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Streamed chat response',
            content: {
              'text/plain': {
                schema: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
}

export default function ApiDocsPage() {
  const [activeTab, setActiveTab] = useState('reference')

  return (
    <UniversalLayout persona="admin">
      <div className="container mx-auto py-6">
        <Card className="min-h-[calc(100vh-6rem)]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <BookOpen className="h-6 w-6" />
                  API Documentation
                </CardTitle>
                <CardDescription>
                  Reference documentation for the Khanect Omni Health API
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full max-w-md grid-cols-2">
                <TabsTrigger value="reference">
                  <BracketsAngle className="mr-2 h-4 w-4" />
                  API Reference
                </TabsTrigger>
                <TabsTrigger value="graphql">
                  <Graph className="mr-2 h-4 w-4" />
                  tRPC / GraphQL
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="reference" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>OpenAPI Specification</CardTitle>
                    <CardDescription>
                      REST API endpoints for the Khanect Omni Health platform
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <pre className="rounded-lg bg-muted p-4 overflow-x-auto text-sm">
                      {JSON.stringify(openApiSpec, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="graphql" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>tRPC Router</CardTitle>
                    <CardDescription>
                      Type-safe API calls using tRPC. The router is defined in the backend
                      and provides end-to-end type safety.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-4">
                    <div className="rounded-lg bg-muted p-4">
                      <h4 className="font-semibold mb-2">Client Usage</h4>
                      <pre className="text-sm overflow-x-auto">
{`import { trpc } from '@/lib/trpc/react'

function MyComponent() {
  // Query
  const { data } = trpc.user.get.useQuery({ id: '123' })
  
  // Mutation
  const mutation = trpc.user.update.useMutation()
  
  // With Suspense
  const [user] = trpc.user.get.useSuspenseQuery({ id: '123' })
}`}
                      </pre>
                    </div>
                    
                    <div className="rounded-lg bg-muted p-4">
                      <h4 className="font-semibold mb-2">Router Location</h4>
                      <p className="text-sm text-muted-foreground">
                        Backend: <code>services/backend/</code><br />
                        Router: <code>apps/web/src/server/trpc/router/</code>
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </UniversalLayout>
  )
}
