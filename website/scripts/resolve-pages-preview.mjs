export async function resolvePreview(github, context) {
  const { data: run } = await github.rest.actions.getWorkflowRun({
    ...context.repo,
    run_id: context.payload.workflow_run.id,
  })
  const repository = `${context.repo.owner}/${context.repo.repo}`
  if (
    run.name !== 'Website checks' ||
    run.path !== '.github/workflows/website-check.yml' ||
    run.event !== 'pull_request' ||
    run.head_repository?.full_name !== repository
  ) {
    throw new Error('Expected an internal Website checks pull-request run.')
  }
  const headSha = run.head_sha
  if (run.conclusion !== 'success') return { headSha, skip: `Website checks · ${run.conclusion}` }
  // GitHub can drop the run association after a PR closes. A historical
  // association can explain a skip, but can never authorize a deployment.
  if (run.pull_requests.length === 0) {
    const { data } = await github.rest.repos.listPullRequestsAssociatedWithCommit({
      ...context.repo,
      commit_sha: headSha,
    })
    const prior = data.find(
      (pull) =>
        pull.head.ref === run.head_branch &&
        pull.head.repo?.full_name === repository &&
        pull.base.ref === 'main' &&
        pull.base.repo.full_name === repository &&
        (pull.state === 'closed' || pull.head.sha !== headSha)
    )
    if (prior) return { headSha, skip: `PR #${prior.number} 已关闭或更新` }
  }
  // The API can return today's PR head even for a past run. Check the live PR against run.head_sha.
  const pulls = run.pull_requests
  if (pulls.length !== 1 || pulls[0].base.ref !== 'main') {
    throw new Error('Expected one exact pull-request association targeting main.')
  }
  return checkPreview(github, context, pulls[0].number, headSha)
}

export async function checkPreview(github, context, pullNumber, headSha) {
  const { data: pull } = await github.rest.pulls.get({ ...context.repo, pull_number: pullNumber })
  const repository = `${context.repo.owner}/${context.repo.repo}`
  if (
    pull.base.ref !== 'main' ||
    pull.base.repo.full_name !== repository ||
    pull.head.repo?.full_name !== repository
  ) {
    throw new Error('Only internal pull requests targeting main can receive a preview.')
  }
  if (pull.state !== 'open') return { headSha, skip: `PR #${pullNumber} 已关闭` }
  if (pull.head.sha !== headSha) return { headSha, skip: `PR #${pullNumber} 已有更新提交` }
  return { headSha, pullNumber }
}
