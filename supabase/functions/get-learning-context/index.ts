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
    const { domain, template } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: patterns } = await supabase
      .from("training_patterns")
      .select("*")
      .eq("domain", domain)
      .eq("template", template)
      .gt("avg_quality_score", 3.5)
      .order("avg_quality_score", { ascending: false })
      .limit(5);

    if (!patterns || patterns.length === 0 || !LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ learningTips: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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
          content: `Based on these successful writing patterns from previous papers, synthesize 5 actionable tips for improving academic writing in the "${domain}" domain using "${template}" template format. Return a JSON array of strings.
              
Patterns: ${JSON.stringify(patterns.map(p => ({ pattern: p.writing_pattern, vocab: p.vocabulary_hint, quality: p.avg_quality_score })))}

Return ONLY a valid JSON array of strings, no markdown.`,
        }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error(`AI request failed (HTTP ${res.status}):`, errText);
      return new Response(JSON.stringify({ learningTips: [], error: `AI request failed: HTTP ${res.status}` }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "[]";
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    const tips = JSON.parse(jsonMatch ? jsonMatch[1].trim() : text.trim());

    return new Response(JSON.stringify({ learningTips: tips }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
