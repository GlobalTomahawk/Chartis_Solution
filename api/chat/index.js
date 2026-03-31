/**
 * Azure Static Web Apps API proxy for GitHub Models / Azure OpenAI.
 * The PAT/key is stored as an Application Setting (GITHUB_PAT) in the
 * Azure portal — it is never exposed to the browser.
 */
module.exports = async function (context, req) {
  const pat = process.env.GITHUB_PAT;
  if (!pat) {
    context.res = {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Server is not configured (missing GITHUB_PAT app setting).' })
    };
    return;
  }

  const { model, messages, max_tokens, temperature } = req.body || {};
  if (!messages || !Array.isArray(messages)) {
    context.res = {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Request body must include a messages array.' })
    };
    return;
  }

  const upstream = await fetch('https://models.inference.ai.azure.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + pat
    },
    body: JSON.stringify({
      model: model || 'gpt-4o',
      messages,
      max_tokens: max_tokens || 4096,
      temperature: temperature ?? 0.1
    })
  });

  const data = await upstream.json();
  context.res = {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  };
};
