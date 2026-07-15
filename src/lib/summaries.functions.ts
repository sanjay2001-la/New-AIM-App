import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { generateText, Output } from "ai";
import { createClient } from "@supabase/supabase-js";
import { createLovableAiGatewayProvider } from "./ai-gateway";
import { aimClient } from "@/integrations/aim/client";

export type PostSummary = {
  post_id: string;
  takeaways: string[];
  summary: string;
};

const MODEL = "google/gemini-3-flash-preview";

function admin() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export const getOrCreatePostSummary = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      post_id: z.string().min(1).max(200),
    })
  )
  .handler(async ({ data }): Promise<PostSummary> => {
    const db = admin();

    // 1. Check cache
    const { data: cached } = await db
      .from("post_summaries")
      .select("post_id,takeaways,summary")
      .eq("post_id", data.post_id)
      .maybeSingle();

    if (cached) {
      return {
        post_id: cached.post_id,
        takeaways: Array.isArray(cached.takeaways) ? (cached.takeaways as string[]) : [],
        summary: cached.summary ?? "",
      };
    }

    // 2. Load the article from AIM
    const { data: post, error: postErr } = await aimClient
      .from("posts")
      .select("id,title,excerpt,content")
      .eq("id", data.post_id)
      .maybeSingle();

    if (postErr || !post) {
      return { post_id: data.post_id, takeaways: [], summary: "" };
    }

    const body = stripHtml(((post as { content?: string }).content ?? "")).slice(0, 8000);
    const title = (post as { title?: string }).title ?? "";
    const excerpt = (post as { excerpt?: string }).excerpt ?? "";

    // 3. Generate via Lovable AI Gateway
    const key = process.env.LOVABLE_API_KEY;
    if (!key) {
      return { post_id: data.post_id, takeaways: [], summary: excerpt };
    }

    try {
      const gateway = createLovableAiGatewayProvider(key);
      const { experimental_output } = await generateText({
        model: gateway(MODEL),
        experimental_output: Output.object({
          schema: z.object({
            summary: z.string().min(20).max(280),
            takeaways: z.array(z.string().min(8).max(160)).min(3).max(5),
          }),
        }),
        prompt: [
          `You are summarising a tech news article for an Inshorts-style mobile reader.`,
          `Title: ${title}`,
          excerpt ? `Excerpt: ${excerpt}` : "",
          `Article:\n${body}`,
          ``,
          `Write a crisp 2-sentence summary (<= 280 chars) and 3-5 punchy key takeaways. No marketing fluff. Indian English.`,
        ]
          .filter(Boolean)
          .join("\n"),
      });

      const out = experimental_output as { summary: string; takeaways: string[] };

      await db.from("post_summaries").upsert({
        post_id: data.post_id,
        takeaways: out.takeaways,
        summary: out.summary,
        model: MODEL,
      });

      return {
        post_id: data.post_id,
        takeaways: out.takeaways,
        summary: out.summary,
      };
    } catch (err) {
      console.error("Summary generation failed", err);
      return { post_id: data.post_id, takeaways: [], summary: excerpt };
    }
  });
