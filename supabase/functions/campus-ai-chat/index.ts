
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

const PRIMARY_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";

const MAX_PRIMARY_ATTEMPTS = 3;
const MAX_FALLBACK_ATTEMPTS = 2;

const RETRYABLE_STATUSES = [
  408, 429, 500, 502, 503, 504,
];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryable(status: number) {
  return RETRYABLE_STATUSES.includes(status);
}

async function callGemini(
  model: string,
  message: string,
  apiKey: string,
  maxAttempts: number,
) {
  let lastStatus = 503;
  let lastError = "Gemini request failed.";

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      console.log(
        `Calling ${model}, attempt ${attempt + 1}/${maxAttempts}`,
      );

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: message }],
              },
            ],
          }),
        },
      );

      const responseText = await response.text();

      let result: any;

      try {
        result = JSON.parse(responseText);
      } catch {
        result = {
          error: { message: responseText },
        };
      }

      if (response.ok) {
        const answer =
          result.candidates?.[0]?.content?.parts
            ?.map((part: { text?: string }) => part.text ?? "")
            .join("") ?? "";

        if (answer.trim()) {
          return {
            success: true,
            answer,
            status: 200,
          };
        }

        lastStatus = 502;
        lastError = "Gemini returned an empty response.";
      } else {
        lastStatus = response.status;
        lastError =
          result.error?.message ?? "Gemini API request failed.";

        console.error(
          `${model} error (${lastStatus}):`,
          lastError,
        );

        // Retry only temporary errors.
        if (
          !isRetryable(lastStatus) ||
          attempt === maxAttempts - 1
        ) {
          break;
        }

        // Respect Retry-After when supplied.
        const retryAfter = Number(
          response.headers.get("Retry-After"),
        );

        if (Number.isFinite(retryAfter) && retryAfter > 0) {
          await sleep(Math.min(retryAfter * 1000, 10000));
        } else {
          const delay =
            1000 * Math.pow(2, attempt) +
            Math.random() * 500;

          console.log(`Retrying in ${Math.round(delay)} ms`);
          await sleep(delay);
        }

        continue;
      }

      if (attempt < maxAttempts - 1) {
        await sleep(
          1000 * Math.pow(2, attempt) +
          Math.random() * 500,
        );
      }
    } catch (error) {
      lastStatus = 503;
      lastError =
        error instanceof Error
          ? error.message
          : "Network error while contacting Gemini.";

      console.error(`${model} network error:`, lastError);

      if (attempt < maxAttempts - 1) {
        await sleep(
          1000 * Math.pow(2, attempt) +
          Math.random() * 500,
        );
      }
    }
  }

  return {
    success: false,
    answer: "",
    status: lastStatus,
    error: lastError,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: corsHeaders,
    });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed." }),
      {
        status: 405,
        headers: corsHeaders,
      },
    );
  }

  try {
    const { message } = await req.json();

    if (
      !message ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return new Response(
        JSON.stringify({
          error: "Please provide a valid message.",
        }),
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");

    if (!apiKey) {
      console.error("GEMINI_API_KEY is missing.");

      return new Response(
        JSON.stringify({
          error: "Gemini API key is not configured.",
        }),
        {
          status: 500,
          headers: corsHeaders,
        },
      );
    }

    // Step 1: Try the primary model.
    let result = await callGemini(
      PRIMARY_MODEL,
      message.trim(),
      apiKey,
      MAX_PRIMARY_ATTEMPTS,
    );

    // Step 2: If primary fails, try the fallback model.
    if (!result.success) {
      console.warn(
        `${PRIMARY_MODEL} failed. Switching to ${FALLBACK_MODEL}.`,
      );

      result = await callGemini(
        FALLBACK_MODEL,
        message.trim(),
        apiKey,
        MAX_FALLBACK_ATTEMPTS,
      );
    }

    // Step 3: Return the successful answer.
    if (result.success) {
      return new Response(
        JSON.stringify({
          answer: result.answer,
          model: result.success ? "Gemini" : "Unknown",
        }),
        {
          status: 200,
          headers: corsHeaders,
        },
      );
    }

    console.error("Both Gemini models failed:", result.error);

    return new Response(
      JSON.stringify({
        error: "CampusAI is temporarily unavailable. Please try again.",
        details: result.error,
      }),
      {
        status: isRetryable(result.status) ? 503 : result.status,
        headers: corsHeaders,
      },
    );

  } catch (error) {
    console.error("CampusAI error:", error);

    return new Response(
      JSON.stringify({
        error: "Something went wrong. Please try again.",
      }),
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
});
