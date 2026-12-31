// Preflight for npm trusted publishing (OIDC).
// Exchanges the GitHub Actions OIDC token for each published package so a
// missing/mismatched trusted publisher fails here with a clear message instead
// of surfacing as an opaque 401/403 later during `npm publish`.

const REGISTRY = 'https://registry.npmjs.org'
const PACKAGES = [
  '@rayadesu/dsh-llm-billing',
  '@rayadesu/dsh-client-ui-billing',
  '@rayadesu/dsh-billing',
]

const tokenUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL
const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN
if (!tokenUrl || !requestToken) {
  console.error('missing ACTIONS_ID_TOKEN_REQUEST_* — needs `permissions: id-token: write`')
  process.exit(1)
}

const url = new URL(tokenUrl)
url.searchParams.append('audience', `npm:${new URL(REGISTRY).host}`)
const idResponse = await fetch(url, {
  headers: { Accept: 'application/json', Authorization: `Bearer ${requestToken}` },
})
if (!idResponse.ok) {
  console.error(`failed to fetch GitHub OIDC token: HTTP ${idResponse.status}`)
  process.exit(1)
}
const idToken = (await idResponse.json()).value
if (!idToken) {
  console.error('GitHub OIDC response had no token value')
  process.exit(1)
}

let failed = false
for (const name of PACKAGES) {
  const escapedName = name.replace('/', '%2f')
  const response = await fetch(
    `${REGISTRY}/-/npm/v1/oidc/token/exchange/package/${escapedName}`,
    {
      method: 'POST',
      headers: { Accept: 'application/json', Authorization: `Bearer ${idToken}` },
    },
  )
  const raw = await response.text()
  let token
  let message = ''
  try {
    const body = JSON.parse(raw)
    token = body?.token
    message = body?.message ?? ''
  } catch {
    message = raw
  }

  if (response.ok && token) {
    console.log(`${name}: trusted publisher OK`)
  } else {
    failed = true
    console.error(
      `${name}: OIDC exchange failed (HTTP ${response.status}) ${message}` +
      ' — configure Trusted Publisher on npmjs.com: GitHub Actions, ' +
      'repo rayadesune/dsh-billing, workflow publish.yml, Allow npm publish',
    )
  }
}

if (failed) process.exit(1)
