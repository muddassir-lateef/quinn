import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const GEMINI_API_KEY = process.env['GEMINI_API_KEY'];
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

type RequestType = 'analyze_idea' | 'suggest_names' | 'generate_swot' | 'suggest_features' | 'refine_value_prop' | 'expand_idea' | 'generate_audience' | 'suggest_audience' | 'deep_market_analysis' | 'generate_value_page' | 'generate_brand';

interface GeminiRequest {
  type: RequestType;
  data: Record<string, unknown>;
}

// Helper to call Gemini API
async function callGemini(
  prompt: string,
  options: {
    useGrounding?: boolean;
    jsonSchema?: object;
  } = {}
): Promise<{ text: string; error?: string }> {
  const { useGrounding, jsonSchema } = options;

  const requestBody: Record<string, unknown> = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 4096,
    },
  };

  // Add JSON schema for structured output (can't combine with tools in 2.5)
  if (jsonSchema && !useGrounding) {
    (requestBody['generationConfig'] as Record<string, unknown>)['responseMimeType'] = 'application/json';
    (requestBody['generationConfig'] as Record<string, unknown>)['responseSchema'] = jsonSchema;
  }

  // Add Google Search grounding (can't combine with JSON schema in 2.5)
  if (useGrounding) {
    requestBody['tools'] = [{ google_search: {} }];
  }

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Gemini API error:', errorText);
    return { text: '', error: errorText };
  }

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return { text };
}

// JSON Schemas for structured output
const responseSchemas: Record<RequestType, object> = {
  expand_idea: {
    type: 'object',
    properties: {
      idea: { type: 'string' },
      problemStatement: { type: 'string' },
      suggestedAudience: { type: 'string' },
      uniqueAngle: { type: 'string' }
    },
    required: ['idea', 'problemStatement', 'suggestedAudience', 'uniqueAngle'],
    propertyOrdering: ['idea', 'problemStatement', 'suggestedAudience', 'uniqueAngle']
  },
  
  analyze_idea: {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      strengths: { type: 'array', items: { type: 'string' } },
      concerns: { type: 'array', items: { type: 'string' } },
      suggestions: { type: 'array', items: { type: 'string' } },
      targetAudienceSuggestions: { type: 'array', items: { type: 'string' } },
      competitorHints: { type: 'array', items: { type: 'string' } }
    },
    required: ['summary', 'strengths', 'concerns', 'suggestions', 'targetAudienceSuggestions', 'competitorHints'],
    propertyOrdering: ['summary', 'strengths', 'concerns', 'suggestions', 'targetAudienceSuggestions', 'competitorHints']
  },
  
  suggest_names: {
    type: 'object',
    properties: {
      names: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            tagline: { type: 'string' },
            reasoning: { type: 'string' }
          },
          required: ['name', 'tagline', 'reasoning'],
          propertyOrdering: ['name', 'tagline', 'reasoning']
        }
      }
    },
    required: ['names'],
    propertyOrdering: ['names']
  },
  
  generate_swot: {
    type: 'object',
    properties: {
      strengths: { type: 'array', items: { type: 'string' } },
      weaknesses: { type: 'array', items: { type: 'string' } },
      opportunities: { type: 'array', items: { type: 'string' } },
      threats: { type: 'array', items: { type: 'string' } },
      overallAssessment: { type: 'string' }
    },
    required: ['strengths', 'weaknesses', 'opportunities', 'threats', 'overallAssessment'],
    propertyOrdering: ['strengths', 'weaknesses', 'opportunities', 'threats', 'overallAssessment']
  },
  
  suggest_features: {
    type: 'object',
    properties: {
      mustHave: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            feature: { type: 'string' },
            description: { type: 'string' },
            priority: { type: 'integer' }
          },
          required: ['feature', 'description', 'priority'],
          propertyOrdering: ['feature', 'description', 'priority']
        }
      },
      shouldHave: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            feature: { type: 'string' },
            description: { type: 'string' },
            priority: { type: 'integer' }
          },
          required: ['feature', 'description', 'priority'],
          propertyOrdering: ['feature', 'description', 'priority']
        }
      },
      niceToHave: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            feature: { type: 'string' },
            description: { type: 'string' },
            priority: { type: 'integer' }
          },
          required: ['feature', 'description', 'priority'],
          propertyOrdering: ['feature', 'description', 'priority']
        }
      },
      futureConsiderations: { type: 'array', items: { type: 'string' } }
    },
    required: ['mustHave', 'shouldHave', 'niceToHave', 'futureConsiderations'],
    propertyOrdering: ['mustHave', 'shouldHave', 'niceToHave', 'futureConsiderations']
  },
  
  refine_value_prop: {
    type: 'object',
    properties: {
      refinedValueProp: { type: 'string' },
      alternativeValueProps: { type: 'array', items: { type: 'string' } },
      elevatorPitch: { type: 'string' },
      keyMessages: { type: 'array', items: { type: 'string' } }
    },
    required: ['refinedValueProp', 'alternativeValueProps', 'elevatorPitch', 'keyMessages'],
    propertyOrdering: ['refinedValueProp', 'alternativeValueProps', 'elevatorPitch', 'keyMessages']
  },
  
  generate_audience: {
    type: 'object',
    properties: {
      targetAudience: { type: 'string' },
      personas: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            goals: { type: 'array', items: { type: 'string' } },
            painPoints: { type: 'array', items: { type: 'string' } },
            currentSolutions: { type: 'string' }
          },
          required: ['name', 'description', 'goals', 'painPoints', 'currentSolutions'],
          propertyOrdering: ['name', 'description', 'goals', 'painPoints', 'currentSolutions']
        }
      }
    },
    required: ['targetAudience', 'personas'],
    propertyOrdering: ['targetAudience', 'personas']
  },
  
  suggest_audience: {
    type: 'object',
    properties: {
      targetAudience: { type: 'string' },
      marketInsight: { type: 'string' },
      personas: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            goals: { type: 'array', items: { type: 'string' } },
            painPoints: { type: 'array', items: { type: 'string' } },
            currentSolutions: { type: 'string' },
            whyTheyWouldSwitch: { type: 'string' }
          },
          required: ['name', 'description', 'goals', 'painPoints', 'currentSolutions', 'whyTheyWouldSwitch'],
          propertyOrdering: ['name', 'description', 'goals', 'painPoints', 'currentSolutions', 'whyTheyWouldSwitch']
        }
      },
      sources: { type: 'array', items: { type: 'string' } }
    },
    required: ['targetAudience', 'marketInsight', 'personas', 'sources'],
    propertyOrdering: ['targetAudience', 'marketInsight', 'personas', 'sources']
  },

  deep_market_analysis: {
    type: 'object',
    properties: {
      marketSize: { type: 'string' },
      marketSizeValue: { type: 'string' },
      growthRate: { type: 'string' },
      marketSizing: {
        type: 'object',
        properties: {
          tam: { type: 'string' },
          tamDescription: { type: 'string' },
          sam: { type: 'string' },
          samDescription: { type: 'string' },
          som: { type: 'string' },
          somDescription: { type: 'string' }
        },
        required: ['tam', 'sam', 'som'],
        propertyOrdering: ['tam', 'tamDescription', 'sam', 'samDescription', 'som', 'somDescription']
      },
      trends: { type: 'array', items: { type: 'string' } },
      opportunities: { type: 'array', items: { type: 'string' } },
      competitors: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            website: { type: 'string' },
            funding: { type: 'string' },
            fundingStage: { type: 'string' },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } }
          },
          required: ['name', 'description', 'strengths', 'weaknesses'],
          propertyOrdering: ['name', 'description', 'website', 'funding', 'fundingStage', 'strengths', 'weaknesses']
        }
      },
      suggestedDifferentiators: { type: 'array', items: { type: 'string' } }
    },
    required: ['marketSize', 'trends', 'opportunities', 'competitors', 'suggestedDifferentiators'],
    propertyOrdering: ['marketSize', 'marketSizeValue', 'growthRate', 'marketSizing', 'trends', 'opportunities', 'competitors', 'suggestedDifferentiators']
  },

  generate_value_page: {
    type: 'object',
    properties: {
      valueProposition: { type: 'string' },
      elevatorPitch: { type: 'string' },
      keyFeatures: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            feature: { type: 'string' },
            description: { type: 'string' },
            priority: { type: 'string' }
          },
          required: ['feature', 'description', 'priority'],
          propertyOrdering: ['feature', 'description', 'priority']
        }
      },
      pricing: { type: 'string' },
      pricingRationale: { type: 'string' }
    },
    required: ['valueProposition', 'elevatorPitch', 'keyFeatures', 'pricing', 'pricingRationale'],
    propertyOrdering: ['valueProposition', 'elevatorPitch', 'keyFeatures', 'pricing', 'pricingRationale']
  },

  generate_brand: {
    type: 'object',
    properties: {
      names: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            tagline: { type: 'string' },
            reasoning: { type: 'string' }
          },
          required: ['name', 'tagline', 'reasoning'],
          propertyOrdering: ['name', 'tagline', 'reasoning']
        }
      },
      suggestedTone: { type: 'string' },
      toneReasoning: { type: 'string' },
      colorPalettes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            primary: { type: 'string' },
            secondary: { type: 'string' },
            accent: { type: 'string' },
            background: { type: 'string' },
            text: { type: 'string' }
          },
          required: ['name', 'description', 'primary', 'secondary', 'accent', 'background', 'text'],
          propertyOrdering: ['name', 'description', 'primary', 'secondary', 'accent', 'background', 'text']
        }
      },
      fonts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            category: { type: 'string' },
            description: { type: 'string' },
            googleFontUrl: { type: 'string' }
          },
          required: ['name', 'category', 'description'],
          propertyOrdering: ['name', 'category', 'description', 'googleFontUrl']
        }
      }
    },
    required: ['names', 'suggestedTone', 'colorPalettes', 'fonts'],
    propertyOrdering: ['names', 'suggestedTone', 'toneReasoning', 'colorPalettes', 'fonts']
  }
};

// Types that benefit from Google Search grounding
const GROUNDING_TYPES: RequestType[] = ['expand_idea', 'generate_audience', 'suggest_audience', 'generate_swot', 'suggest_features', 'deep_market_analysis', 'generate_value_page'];

// Build research prompt (Phase 1 - with Google Search)
function buildResearchPrompt(type: RequestType, data: Record<string, unknown>): string {
  switch (type) {
    case 'expand_idea':
      return `Research the following SaaS idea concept and provide market insights:

Idea spark: ${data['spark']}

Search for:
1. Similar existing products in this space
2. What makes successful SaaS products in this category
3. Market trends and opportunities
4. Potential target audiences

Provide a comprehensive research summary with specific examples and data points.`;

    case 'generate_swot':
      return `Research the market for this SaaS idea and gather competitive intelligence:

Idea: ${data['idea']}
Problem: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}

Search for:
1. Competitors in this space and their strengths/weaknesses
2. Market opportunities and trends
3. Potential threats and challenges
4. Industry benchmarks

Provide specific examples with company names and data.`;

    case 'suggest_features':
      return `Research successful products similar to this SaaS idea:

Idea: ${data['idea']}
Problem: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}

Search for:
1. Features of leading products in this category
2. What users love and hate about existing solutions
3. Feature trends and innovations
4. MVP features that drive early adoption

Provide specific examples from real products.`;

    case 'generate_audience':
      return `Research the target audience for this SaaS idea:

Idea: ${data['idea'] || 'Not specified'}
Problem: ${data['problemStatement'] || 'Not specified'}
User's rough audience description: ${data['audienceDescription']}

Search for:
1. Demographics and psychographics of this audience
2. Common pain points from forums, reviews, social media
3. How this audience currently solves the problem
4. Market size and growth

Provide specific insights with data points.`;

    case 'suggest_audience':
      return `Research who would be the best target audience for this SaaS idea:

Idea: ${data['idea'] || 'Not specified'}
Problem: ${data['problemStatement'] || 'Not specified'}

Search for:
1. Who actually has this problem (with specific personas)
2. Market size for different audience segments
3. Competing solutions they currently use
4. Real pain points from forums, reviews, articles

Provide specific insights with examples and sources.`;

    case 'deep_market_analysis':
      return `Conduct deep market research for this SaaS idea. This is a comprehensive competitive analysis.

PRODUCT CONTEXT:
Idea: ${data['idea'] || 'Not specified'}
Problem it solves: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}
Known competitors: ${(data['existingCompetitors'] as string[])?.join(', ') || 'None specified'}
${data['additionalContext'] ? `\nADDITIONAL USER CONTEXT:\n${data['additionalContext']}\n` : ''}
SEARCH FOR DETAILED INFORMATION ON:

1. MARKET SIZE & GROWTH:
   - Total Addressable Market (TAM) with dollar figures
   - Serviceable Addressable Market (SAM) - realistic segment
   - Serviceable Obtainable Market (SOM) - what you can capture in 1-3 years
   - Market growth rate (CAGR)
   - Key market trends

2. COMPETITOR DEEP DIVE (find 4-6 competitors):
   For each competitor, search for:
   - Company name and what they do
   - Website URL
   - Total funding raised (search Crunchbase, TechCrunch, news)
   - Funding stage (Seed, Series A, B, C, etc.)
   - Key strengths (what users love)
   - Key weaknesses (complaints from reviews, Reddit, G2, Capterra)

3. MARKET OPPORTUNITIES:
   - Gaps in existing solutions
   - Underserved segments
   - Emerging trends to capitalize on

4. DIFFERENTIATION OPPORTUNITIES:
   - What's missing from current solutions
   - How to stand out

Be thorough and include specific numbers, company names, and funding figures where available.`;

    case 'generate_value_page':
      return `Research best practices for value propositions, pricing strategies, and MVP features for this SaaS idea.

PRODUCT CONTEXT:
Idea: ${data['idea'] || 'Not specified'}
Problem it solves: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}
Competitors: ${(data['competitors'] as string[])?.join(', ') || 'Not specified'}
Differentiators: ${(data['differentiators'] as string[])?.join(', ') || 'Not specified'}
${data['additionalContext'] ? `\nADDITIONAL USER CONTEXT:\n${data['additionalContext']}\n` : ''}
Search for:
1. How successful SaaS products in this space position their value proposition
2. Common pricing models and price points in this category
3. Must-have MVP features based on user expectations
4. What features drive conversion and retention

Provide specific examples and data.`;

    default:
      return '';
  }
}

// Build formatting prompt (Phase 2 - with JSON schema)
function buildFormattingPrompt(type: RequestType, data: Record<string, unknown>, research?: string): string {
  const researchContext = research ? `\n\nMARKET RESEARCH FINDINGS:\n${research}\n` : '';

  switch (type) {
    case 'expand_idea':
      return `You are a creative SaaS product strategist. Take this rough idea spark and expand it into a SaaS concept.

Idea spark: ${data['spark']}${researchContext}

Based on the research, create a refined SaaS concept.

IMPORTANT RULES:
- The "idea" field must be 1-2 sentences ONLY
- Do NOT invent a product name - keep it generic (e.g., "A platform that..." not "TeamVibes is a platform that...")
- Be concise and punchy
- Use insights from the market research`;

    case 'analyze_idea':
      return `You are a SaaS business strategist. Analyze this startup idea and provide constructive feedback.

Idea: ${data['idea']}
Problem it solves: ${data['problemStatement'] || 'Not specified'}

Be encouraging but realistic. Keep each item concise (under 20 words).
Provide exactly 3 strengths, 2 concerns, 3 suggestions, 2 target audiences, and 2 competitors.`;

    case 'suggest_names':
      return `You are a branding expert. Suggest product names for this SaaS idea.

Idea: ${data['idea']}
Target audience: ${data['targetAudience'] || 'Not specified'}
Tone/vibe: ${data['tone'] || 'professional but friendly'}

Provide exactly 5 name suggestions. Names should be:
- Unique and memorable
- Easy to spell and pronounce
- Relevant to the product
- Domain-friendly (suggest creative spellings if needed)`;

    case 'generate_swot':
      return `You are a business analyst. Create a SWOT analysis for this SaaS idea.

Idea: ${data['idea']}
Problem: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}
Competitors: ${(data['competitors'] as string[])?.join(', ') || 'Not specified'}${researchContext}

Based on the research, provide exactly 3 items for each SWOT category. Be specific and actionable.`;

    case 'suggest_features':
      return `You are a product manager. Suggest MVP features for this SaaS idea.

Idea: ${data['idea']}
Problem: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}
Pain points: ${(data['painPoints'] as string[])?.join(', ') || 'Not specified'}
Current features: ${(data['keyFeatures'] as string[])?.join(', ') || 'None yet'}${researchContext}

Based on the research, suggest features. Focus on:
- Features that directly solve the core problem
- Features achievable for a small team
- Features providing immediate value to early users

Provide 3-4 must-have, 2-3 should-have, and 2-3 nice-to-have features.`;

    case 'refine_value_prop':
      return `You are a marketing strategist. Help refine the value proposition for this SaaS.

Idea: ${data['idea']}
Current value prop: ${data['valueProposition'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}
Differentiators: ${(data['differentiators'] as string[])?.join(', ') || 'Not specified'}
Key features: ${(data['keyFeatures'] as string[])?.join(', ') || 'Not specified'}

Make the value proposition:
- Specific (not generic)
- Benefit-focused (not feature-focused)
- Memorable and quotable`;

    case 'generate_audience':
      return `You are a market research expert. Generate detailed customer personas.

USER'S CONTEXT:
Idea: ${data['idea'] || 'Not specified'}
Problem it solves: ${data['problemStatement'] || 'Not specified'}
User's rough audience description: ${data['audienceDescription']}${researchContext}

Based on the research, create 2-3 distinct personas. Each persona should have:
- Descriptive name (e.g., "Overworked Engineering Manager")
- Brief description (role, company size, industry)
- 2-3 goals
- 3-4 specific pain points
- Current solutions they use`;

    case 'suggest_audience':
      return `You are a market research expert. Suggest the best target audience with detailed personas.

FULL CONTEXT:
Idea: ${data['idea'] || 'Not specified'}
Problem it solves: ${data['problemStatement'] || 'Not specified'}${researchContext}

Based on the research, provide:
- One-line target audience description
- Key market insight
- 2-4 distinct personas with specific pain points
- Sources/basis for your research`;

    case 'deep_market_analysis':
      return `You are a market research analyst. Create a comprehensive market analysis based on the research findings.

PRODUCT CONTEXT:
Idea: ${data['idea'] || 'Not specified'}
Problem: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}
${researchContext}

Based on the research, provide a detailed market analysis:

1. MARKET SIZE: Choose one of: "niche" (~$10M TAM), "small" (~$100M TAM), "medium" (~$1B TAM), "large" (~$10B+ TAM)
   - Also provide the actual estimated TAM value if found
   - Include growth rate (CAGR) if available

2. MARKET SIZING (provide estimates):
   - TAM (Total Addressable Market): The entire market revenue
   - SAM (Serviceable Addressable Market): The segment you can realistically serve
   - SOM (Serviceable Obtainable Market): What you can capture in 1-3 years
   Include brief descriptions explaining each estimate.

3. TRENDS: List 3-4 key market trends affecting this space

3. OPPORTUNITIES: List 3-4 market opportunities based on gaps in current solutions

4. COMPETITORS: For each competitor (aim for 4-6):
   - name: Company name
   - description: 1-2 sentence description of what they do
   - website: Their website URL
   - funding: Total funding raised (e.g., "$50M", "Bootstrapped", "Unknown")
   - fundingStage: Latest round (e.g., "Series B", "Seed", "Public", "Unknown")
   - strengths: 2-3 things they do well
   - weaknesses: 2-3 things users complain about or gaps

5. SUGGESTED DIFFERENTIATORS: 3-4 ways to differentiate from competitors

Be specific and include real data from the research.`;

    case 'generate_value_page':
      return `You are a product strategist and marketing expert. Generate a complete value proposition page for this SaaS product.

FULL PRODUCT CONTEXT:
Idea: ${data['idea'] || 'Not specified'}
Problem: ${data['problemStatement'] || 'Not specified'}
Target audience: ${data['targetAudience'] || 'Not specified'}
Competitors: ${(data['competitors'] as string[])?.join(', ') || 'Not specified'}
Differentiators: ${(data['differentiators'] as string[])?.join(', ') || 'Not specified'}
Pain points from personas: ${(data['painPoints'] as string[])?.join(', ') || 'Not specified'}
${data['additionalContext'] ? `User's additional context: ${data['additionalContext']}` : ''}
${researchContext}

Generate:

1. VALUE PROPOSITION: A compelling 1-2 sentence value prop that:
   - Is specific to the target audience
   - Highlights the main benefit (not features)
   - Differentiates from competitors
   - Example format: "We help [audience] [achieve outcome] by [unique approach], unlike [alternatives] that [limitation]."

2. ELEVATOR PITCH: A 30-second pitch version

3. KEY FEATURES: 4-6 MVP features, each with:
   - feature: Short feature name
   - description: 1 sentence description
   - priority: "must-have", "should-have", or "nice-to-have"

4. PRICING: Choose one: "freemium", "subscription", "usage", "one-time", or "enterprise"

5. PRICING RATIONALE: 1-2 sentences explaining why this pricing model fits

Base your recommendations on the research and what works for similar products.`;

    case 'generate_brand':
      return `You are a branding expert specializing in SaaS and tech startups. Create a comprehensive brand identity package.

CONTEXT:
Idea: ${data['idea']}
Target audience: ${data['targetAudience'] || 'Not specified'}
Tone preference: ${data['tone'] || 'No preference'}
Additional notes: ${data['brandNotes'] || 'None'}
${researchContext}

Based on the product and target audience, create:

1. PRODUCT NAMES: Suggest exactly 5 creative product names with taglines. Names should be:
   - Unique and memorable
   - Easy to spell and pronounce  
   - Relevant to the product
   - Domain-friendly (creative spellings ok)

2. SUGGESTED TONE: One of: "professional", "friendly", "playful", "bold", "minimal"
   Include brief reasoning for why this tone fits the audience.

3. COLOR PALETTES: Provide exactly 3 different color palette options. Each palette should have:
   - A descriptive name (e.g., "Ocean Calm", "Sunset Energy")
   - Brief description of the mood/feeling
   - Hex colors for: primary, secondary, accent, background, text
   Consider psychology of colors and industry standards.

4. FONTS: Suggest exactly 3 fonts that would work well. Include:
   - Font name (use real Google Fonts)
   - Category (sans-serif, serif, display, or mono)
   - Brief description of why it fits

5. BRAND STYLE: One of: "modern", "classic", "playful", "minimalist", "bold", "elegant"
   Include brief description of this style choice.`;

    default:
      return '';
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }

    const body: GeminiRequest = await request.json();
    const { type, data } = body;

    const responseSchema = responseSchemas[type];
    if (!responseSchema) {
      return NextResponse.json({ error: 'Invalid request type' }, { status: 400 });
    }

    const needsGrounding = GROUNDING_TYPES.includes(type);
    let research: string | undefined;

    console.log(`[AI Route] Request type: ${type}, needs grounding: ${needsGrounding}`);

    // Phase 1: Research with Google Search (if needed)
    if (needsGrounding) {
      const researchPrompt = buildResearchPrompt(type, data);
      if (researchPrompt) {
        console.log(`[AI Route] Phase 1: Gathering research with Google Search...`);
        const researchResult = await callGemini(researchPrompt, { useGrounding: true });
        
        if (researchResult.error) {
          console.error('[AI Route] Research phase failed:', researchResult.error);
          // Continue without research rather than failing completely
        } else {
          research = researchResult.text;
          console.log(`[AI Route] Research gathered, length: ${research.length}`);
        }
      }
    }

    // Phase 2: Format into structured JSON
    const formattingPrompt = buildFormattingPrompt(type, data, research);
    if (!formattingPrompt) {
      return NextResponse.json({ error: 'Invalid request type' }, { status: 400 });
    }

    console.log(`[AI Route] Phase 2: Formatting response with JSON schema...`);
    const formatResult = await callGemini(formattingPrompt, { jsonSchema: responseSchema });

    if (formatResult.error) {
      return NextResponse.json(
        { error: 'Failed to get AI response', details: formatResult.error },
        { status: 500 }
      );
    }

    if (!formatResult.text) {
      return NextResponse.json(
        { error: 'Empty response from AI' },
        { status: 500 }
      );
    }

    // Parse the JSON - guaranteed valid with Gemini's structured output
    try {
      const structuredData = JSON.parse(formatResult.text);
      console.log(`[AI Route] Success! Keys:`, Object.keys(structuredData));
      return NextResponse.json({ success: true, data: structuredData });
    } catch (parseError) {
      console.error('[AI Route] JSON parse error:', parseError);
      console.error('[AI Route] Raw text:', formatResult.text.substring(0, 500));
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('AI route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
