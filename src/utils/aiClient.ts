const DEFAULT_FALLBACK_CHAIN = [
  "gemini-3-flash-preview",
  "gemini-3-pro-preview",
  "gemini-2.5-flash"
];

/**
 * Performs a fetch request to the AI server endpoints with automatic fallback retry.
 * It will try the `selectedModel` first, and if that fails, it will attempt the rest of the
 * models in the fallback chain (gemini-3-flash-preview -> gemini-3-pro-preview -> gemini-2.5-flash).
 * 
 * @param url The API endpoint URL (e.g., '/api/gemini/analyze-title')
 * @param body The request body object (without the model property, which is added dynamically)
 * @param apiKey The user's Gemini API key (sent in the x-api-key header)
 * @param selectedModel The currently selected active model
 * @param onModelAttempt Optional callback to notify the UI which model is being attempted
 */
export async function fetchWithFallback(
  url: string,
  body: any,
  apiKey: string,
  selectedModel: string,
  onModelAttempt?: (modelAttempt: string, errorMsg?: string) => void
): Promise<any> {
  const queue = [selectedModel];
  for (const m of DEFAULT_FALLBACK_CHAIN) {
    if (!queue.includes(m)) {
      queue.push(m);
    }
  }

  let lastErrorMsg = "";
  for (let i = 0; i < queue.length; i++) {
    const currentModel = queue[i];
    try {
      if (onModelAttempt) {
        onModelAttempt(currentModel, i > 0 ? lastErrorMsg : undefined);
      }
      
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey || "",
        },
        body: JSON.stringify({
          ...body,
          model: currentModel,
        }),
      });

      if (!response.ok) {
        let errMsg = `HTTP Error ${response.status}`;
        try {
          const errJson = await response.json();
          if (errJson && errJson.error) {
            errMsg = errJson.error;
          }
        } catch (e) {
          // ignore parsing error
        }
        throw new Error(errMsg);
      }

      const data = await response.json();
      return data;
    } catch (err: any) {
      console.warn(`Request failed with model ${currentModel}:`, err);
      lastErrorMsg = err.message || err.toString();
      // If this was the last model in our queue, throw the error
      if (i === queue.length - 1) {
        throw new Error(lastErrorMsg);
      }
    }
  }
  throw new Error(lastErrorMsg || "Unknown error");
}
