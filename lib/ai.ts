const HF_KEY  = process.env.EXPO_PUBLIC_HUGGINGFACE_KEY;
const API_URL = 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2';

export async function getCafeRecommendation(
  favorites: string[],
  nearbyCafes: string[],
  preference = ''
): Promise<string> {
  const prompt = `<s>[INST]
You are a friendly cafe recommendation assistant.
User's saved cafes: ${favorites.length ? favorites.join(', ') : 'none yet'}
Nearby cafes: ${nearbyCafes.slice(0, 10).join(', ')}
${preference ? `User wants: ${preference}` : ''}
Recommend ONE cafe from the nearby list and explain why in 2-3 sentences. Be warm and concise.
[/INST]`;

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HF_KEY}`,
      'Content-Type':  'application/json',
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: { max_new_tokens: 150, temperature: 0.7, return_full_text: false },
    }),
  });

  if (!res.ok) {
    const err = await res.json();
    if (err.error?.includes('loading'))
      throw new Error('AI is warming up. Please wait 20 seconds and try again.');
    throw new Error('AI unavailable. Try again later.');
  }

  const data = await res.json();
  return data[0]?.generated_text?.trim() ?? 'No recommendation available.';
}