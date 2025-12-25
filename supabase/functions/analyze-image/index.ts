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
    const { imageData, coordinates, facilityType } = await req.json();
    
    console.log('Analyzing image for facility:', facilityType);
    console.log('Coordinates:', coordinates);

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Extract base64 image data
    const base64Image = imageData.includes(',') ? imageData.split(',')[1] : imageData;

    const systemPrompt = `You are an expert satellite image analyst specializing in urban planning and land use classification. Analyze the provided satellite image to:

1. IDENTIFY LAND USE TYPES by visual inspection:
   - Urban: Gray areas, dense structures, buildings, roads (gray, white, brown textures)
   - Forest: Dense green vegetation, trees (dark green areas)
   - Water: Blue areas, rivers, lakes, ponds (blue textures)
   - Agriculture: Regular patterns, crop fields, farmland (light green, yellow-green, organized patterns)
   - Barren: Bare soil, construction sites, desert areas (brown, tan, light colored)

2. ESTIMATE PERCENTAGES based on visual area coverage. Be specific and vary based on actual image content.

3. ASSESS INFRASTRUCTURE:
   - Road connectivity: Look for visible roads, paths (white/gray lines)
   - Flood risk: Based on proximity to water bodies
   - Urban density: Based on building concentration

4. RECOMMEND LOCATIONS for ${facilityType} based on:
   - Hospital: High road access, away from flood zones, semi-urban
   - School: Quiet zones, moderate urban, safe from highways
   - Office: High urban density, transport connectivity
   - Park: Green zones, low infrastructure

Return ONLY a valid JSON object with this exact structure:
{
  "landUse": {
    "urban": <number 0-100>,
    "forest": <number 0-100>,
    "water": <number 0-100>,
    "agriculture": <number 0-100>,
    "barren": <number 0-100>
  },
  "roadConnectivity": <number 0-100>,
  "floodRisk": "<Low|Medium|High>",
  "urbanDensity": "<Low|Medium|High>",
  "imageDescription": "<2-3 sentences describing what you see in the image>",
  "recommendations": [
    {
      "id": "loc1",
      "latitude": <base_lat + small offset>,
      "longitude": <base_lng + small offset>,
      "suitabilityScore": <number 0-100>,
      "reason": "<specific reason referencing visible features in the image>",
      "features": ["<feature1>", "<feature2>", "<feature3>"]
    },
    {
      "id": "loc2",
      ...
    },
    {
      "id": "loc3",
      ...
    }
  ]
}

CRITICAL RULES:
- Percentages MUST sum to approximately 100%
- Each recommendation must reference ACTUAL visible features
- Suitability scores must reflect facility requirements
- Base coordinates: lat=${coordinates.latitude}, lng=${coordinates.longitude}
- Add small random offsets (±0.01 to ±0.05) for recommended locations`;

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
          { 
            role: 'user', 
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              },
              {
                type: 'text',
                text: `Analyze this satellite image centered at coordinates (${coordinates.latitude}, ${coordinates.longitude}). Provide detailed land use analysis and ${facilityType} placement recommendations based on what you ACTUALLY SEE in the image. Return only the JSON object.`
              }
            ]
          }
        ],
        max_tokens: 2000,
        temperature: 0.3,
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

    const data = await response.json();
    console.log('AI response received');

    let analysisResult;
    const content = data.choices?.[0]?.message?.content || '';
    
    // Extract JSON from the response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        analysisResult = JSON.parse(jsonMatch[0]);
        console.log('Parsed analysis result:', JSON.stringify(analysisResult, null, 2));
      } catch (e) {
        console.error('JSON parse error:', e);
        throw new Error('Failed to parse AI response');
      }
    } else {
      console.error('No JSON found in response:', content);
      throw new Error('Invalid AI response format');
    }

    // Validate and normalize land use percentages
    const landUse = analysisResult.landUse;
    const total = landUse.urban + landUse.forest + landUse.water + landUse.agriculture + landUse.barren;
    if (Math.abs(total - 100) > 5) {
      const factor = 100 / total;
      landUse.urban = Math.round(landUse.urban * factor * 10) / 10;
      landUse.forest = Math.round(landUse.forest * factor * 10) / 10;
      landUse.water = Math.round(landUse.water * factor * 10) / 10;
      landUse.agriculture = Math.round(landUse.agriculture * factor * 10) / 10;
      landUse.barren = Math.round(landUse.barren * factor * 10) / 10;
    }

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Analysis error:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Analysis failed' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
