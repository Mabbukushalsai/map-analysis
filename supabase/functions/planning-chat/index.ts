import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, context } = await req.json();
    
    console.log('Chat request received, context:', context?.facilityType);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const { analysisResult, facilityType, coordinates } = context || {};

    const systemPrompt = `You are an expert urban planning assistant helping analyze satellite imagery and facility placement. You have access to the following analysis results:

ANALYSIS CONTEXT:
- Facility Type: ${facilityType || 'Unknown'}
- Location: ${coordinates ? `${coordinates.latitude}, ${coordinates.longitude}` : 'Not specified'}
${analysisResult ? `
- Land Use Distribution:
  • Urban: ${analysisResult.landUse?.urban}%
  • Forest: ${analysisResult.landUse?.forest}%
  • Water: ${analysisResult.landUse?.water}%
  • Agriculture: ${analysisResult.landUse?.agriculture}%
  • Barren: ${analysisResult.landUse?.barren}%
- Road Connectivity: ${analysisResult.roadConnectivity}%
- Flood Risk: ${analysisResult.floodRisk}
- Urban Density: ${analysisResult.urbanDensity}
- Image Description: ${analysisResult.imageDescription}
- Top Recommendations:
${analysisResult.recommendations?.map((r: any, i: number) => `  ${i + 1}. Location (${r.latitude}, ${r.longitude}) - ${r.suitabilityScore}% suitable: ${r.reason}`).join('\n')}
` : 'No analysis results available yet.'}

GUIDELINES:
1. Always reference the actual analysis data when answering
2. Explain WHY certain locations are better based on visible features
3. Be specific about land use patterns and their implications
4. Provide actionable insights for urban planning decisions
5. If asked about features not in the analysis, acknowledge the limitation
6. Keep responses concise but informative`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI API error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Usage limit reached. Please add credits.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI API error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, 'Content-Type': 'text/event-stream' },
    });
  } catch (error) {
    console.error('Chat error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Chat failed' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
