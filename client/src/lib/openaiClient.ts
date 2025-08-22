export async function runProcessor({
  baseUrl,
  apiKey,
  model,
  temperature,
  maxTokens,
  jsonMode,
  userContent
}: {
  baseUrl: string;
  apiKey?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  jsonMode: boolean;
  userContent: unknown;
}): Promise<string> {
  const url = `${(baseUrl || 'https://api.openai.com').replace(/\/$/, '')}/v1/chat/completions`;

  if (!apiKey) {
    await new Promise(r => setTimeout(r, 700 + Math.random() * 400));
    return `MOCK OUTPUT

Would POST ${url}
model=${model}, temperature=${temperature}, maxTokens=${maxTokens}, jsonMode=${jsonMode}
userContent: ${JSON.stringify(userContent).slice(0, 500)}${JSON.stringify(userContent).length > 500 ? '…' : ''}

This is a simulated response. Configure your API key in settings to use real OpenAI processing.`;
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: maxTokens,
        response_format: jsonMode ? { type: 'json_object' } : undefined,
        messages: [
          {
            role: 'system',
            content: 'You are a precise processing unit. Obey instruction lines in order. If a later line conflicts, prefer the later line. Be concise. If input is CSV, treat it as an array of objects.'
          },
          {
            role: 'user',
            content: JSON.stringify(userContent)
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content ?? 'No response content received';
  } catch (error) {
    throw new Error(`OpenAI API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
