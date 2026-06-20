import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authenticate user from JWT
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { paperId, feedbackRating, domain, template } = await req.json();

    if (!paperId || typeof paperId !== "string") {
      return new Response(JSON.stringify({ error: "Invalid paperId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (typeof feedbackRating !== "number" || feedbackRating < 1 || feedbackRating > 5) {
      return new Response(JSON.stringify({ error: "Invalid feedbackRating" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (feedbackRating < 4) {
      return new Response(JSON.stringify({ success: false, reason: "Rating too low" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: paper } = await supabase
      .from("papers")
      .select("*")
      .eq("id", paperId)
      .eq("user_id", user.id)
      .single();

    if (!paper) {
      return new Response(JSON.stringify({ success: false, reason: "Paper not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let writingPattern = "High quality academic writing";
    let vocabularyHint = "Domain-specific terminology";

    if (LOVABLE_API_KEY) {
      try {
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [{
              role: "user",
              content: `Analyze this high-quality research paper and extract:
1. Key writing patterns that make it effective (sentence structure, transitions, argumentation style)
2. Domain-specific vocabulary and phrases used

Paper abstract: ${paper.abstract}
Introduction: ${paper.introduction?.substring(0, 500)}
Methodology: ${paper.methodology?.substring(0, 500)}

Return a JSON object with: { "writingPattern": "string describing patterns", "vocabularyHint": "string listing key vocab" }
Return ONLY valid JSON.`,
            }],
          }),
        });

        const data = await res.json();
        const text = data.choices?.[0]?.message?.content || "";
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        const parsed = JSON.parse(jsonMatch ? jsonMatch[1].trim() : text.trim());
        writingPattern = parsed.writingPattern || writingPattern;
        vocabularyHint = parsed.vocabularyHint || vocabularyHint;
      } catch {
        // Use defaults
      }
    }

    await supabase.from("training_patterns").insert({
      domain,
      template,
      writing_pattern: writingPattern,
      vocabulary_hint: vocabularyHint,
      avg_quality_score: feedbackRating,
      times_used: 0,
    });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to save training pattern" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
