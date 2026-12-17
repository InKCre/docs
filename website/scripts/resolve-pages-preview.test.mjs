import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkPreview, resolvePreview } from './resolve-pages-preview.mjs'

const repo = { full_name: 'InKCre/docs' }
const context = { repo: { owner: 'InKCre', repo: 'docs' }, payload: { workflow_run: { id: 31 } } }
const headSha = 'a'.repeat(40)
const base = { ref: 'main', repo }
const head = { ref: 'feature', sha: headSha, repo }
const run = {
  name: 'Website checks',
  path: '.github/workflows/website-check.yml',
  event: 'pull_request',
  head_repository: repo,
  conclusion: 'success',
  head_sha: headSha,
  head_branch: head.ref,
  pull_requests: [{ number: 42, base, head }],
}

function api(pull, changes = {}) {
  return {
    rest: {
      actions: { getWorkflowRun: async () => ({ data: { ...run, ...changes } }) },
      repos: { listPullRequestsAssociatedWithCommit: async () => ({ data: pull ? [pull] : [] }) },
      pulls: { get: async () => ({ data: pull }) },
    },
  }
}

test('a queued preview loses delivery eligibility when its PR advances or closes', async () => {
  const pull = { state: 'open', base, head }
  const github = api(pull)
  const identity = await resolvePreview(github, context)
  assert.deepEqual(identity, { headSha, pullNumber: 42 })
  pull.head = { ...head, sha: 'b'.repeat(40) }
  assert.match((await checkPreview(github, context, 42, headSha)).skip, /更新/)
  const updated = api(pull, { pull_requests: [{ number: 42, base, head: pull.head }] })
  assert.match((await resolvePreview(updated, context)).skip, /更新/)
  pull.state = 'closed'
  assert.match((await resolvePreview(github, context)).skip, /关闭/)
})

test('no preview for an obsolete association or failed checks', async () => {
  const closed = { number: 42, base, head, state: 'closed' }
  assert.ok((await resolvePreview(api(closed, { pull_requests: [] }), context)).skip)
  await assert.rejects(resolvePreview(api(null, { pull_requests: [] }), context), /association/)
  assert.ok((await resolvePreview(api(null, { conclusion: 'failure' }), context)).skip)
})

test('unexpected workflow or foreign PR identity still fails', async () => {
  await assert.rejects(resolvePreview(api(null, { path: 'other.yml' }), context), /Website checks/)
  const foreign = { base, head: { ...head, repo: { full_name: 'fork/docs' } }, state: 'open' }
  await assert.rejects(resolvePreview(api(foreign), context), /internal/)
})
