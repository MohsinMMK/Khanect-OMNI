#!/usr/bin/env node

import crypto from 'node:crypto'

const args = new Set(process.argv.slice(2))

if (args.has('--help') || args.has('-h')) {
  console.log(`Usage: node scripts/abdm/verify-callback-reachability.mjs --env <staging|production>

Required env:
  ABDM_CALLBACK_BASE_URL
  ABDM_CLIENT_ID
  ABDM_CLIENT_SECRET
  ABDM_HIP_ID
  ABDM_HIU_ID`)
  process.exit(0)
}

const envIndex = process.argv.indexOf('--env')
const targetEnv = envIndex >= 0 ? process.argv[envIndex + 1] : null

if (!targetEnv || !['staging', 'production'].includes(targetEnv)) {
  console.error('Missing or invalid --env. Expected staging or production.')
  process.exit(1)
}

const requiredEnvVars = [
  'ABDM_CALLBACK_BASE_URL',
  'ABDM_CLIENT_ID',
  'ABDM_CLIENT_SECRET',
  'ABDM_HIP_ID',
  'ABDM_HIU_ID',
]

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`Missing required environment variable: ${envVar}`)
    process.exit(1)
  }
}

const callbackBaseUrl = process.env.ABDM_CALLBACK_BASE_URL.replace(/\/$/, '')
const timestamp = new Date().toISOString()

const cases = [
  {
    name: 'hip-consent',
    path: '/abdm/callback/hip/consent',
    body: {
      requestId: `smoke-${targetEnv}-hip-consent-${Date.now()}`,
      timestamp,
      consent: {
        consentId: `consent-${targetEnv}-${Date.now()}`,
        createdAt: timestamp,
        patient: { id: '123456789012@sbx' },
        hiu: { id: process.env.ABDM_HIU_ID },
        hip: { id: process.env.ABDM_HIP_ID },
        consentManager: { id: 'sbx' },
      },
    },
  },
  {
    name: 'hip-data',
    path: '/abdm/callback/hip/data',
    body: {
      requestId: `smoke-${targetEnv}-hip-data-${Date.now()}`,
      transactionId: `txn-${Date.now()}`,
      consentId: `consent-${targetEnv}-active`,
      timestamp,
      hiRequest: {
        dataPushUrl: `${callbackBaseUrl}/echo/data-push`,
        consent: {
          consentId: `consent-${targetEnv}-active`,
          createdAt: timestamp,
          patient: { id: '123456789012@sbx' },
          hiu: { id: process.env.ABDM_HIU_ID },
          hip: { id: process.env.ABDM_HIP_ID },
          consentManager: { id: 'sbx' },
        },
      },
    },
  },
  {
    name: 'hiu-notify',
    path: '/abdm/callback/hiu/notify',
    body: {
      requestId: `smoke-${targetEnv}-hiu-notify-${Date.now()}`,
      timestamp,
      notification: {
        consentId: `consent-${targetEnv}-notify`,
        transactionId: `txn-${Date.now()}`,
        doneAt: timestamp,
        status: 'GRANTED',
        notifier: { type: 'HIP', id: process.env.ABDM_HIP_ID },
      },
    },
  },
]

for (const testCase of cases) {
  const payload = JSON.stringify(testCase.body)
  const signature = crypto.createHmac('sha256', process.env.ABDM_CLIENT_SECRET).update(payload).digest('base64')

  const response = await fetch(`${callbackBaseUrl}${testCase.path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-client-id': process.env.ABDM_CLIENT_ID,
      'x-signature': Buffer.from(signature, 'utf8').toString('base64'),
    },
    body: payload,
  })

  console.log(JSON.stringify({
    env: targetEnv,
    name: testCase.name,
    url: `${callbackBaseUrl}${testCase.path}`,
    status: response.status,
    ok: response.ok,
    timestamp,
  }))
}
