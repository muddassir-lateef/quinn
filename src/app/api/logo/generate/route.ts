import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const GEMINI_API_KEY = process.env['GEMINI_API_KEY'];
// Gemini 2.5 Flash Image (Nano Banana) for image generation
const GEMINI_IMAGE_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent';

interface GenerateLogoRequest {
  blueprintId: string;
  productName: string;
  productDescription: string;
  brandColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  brandTone: string;
  customPrompt?: string;
}

export async function POST(request: NextRequest) {
  try {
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

    const body: GenerateLogoRequest = await request.json();
    const {
      blueprintId,
      productName,
      productDescription,
      brandColors,
      brandTone,
      customPrompt,
    } = body;

    if (!blueprintId || !productName) {
      return NextResponse.json(
        { error: 'Blueprint ID and product name are required' },
        { status: 400 }
      );
    }

    // Build the logo generation prompt
    const colorDescription = `Primary color: ${brandColors.primary}, Secondary color: ${brandColors.secondary}, Accent color: ${brandColors.accent}`;
    
    const basePrompt = `Create an industry-leading, professional vector logo icon for a SaaS product called "${productName}".

Product description: ${productDescription || 'A software-as-a-service product'}

CRITICAL Design Requirements:
- Create a premium, world-class logo that could be used by a Fortune 500 company
- Style: ${brandTone || 'modern, professional'} aesthetic
- Color palette: ${colorDescription}
- Must be a clean vector-style design with crisp edges and perfect geometry
- Minimalist and memorable - simple enough to be recognized at 16x16 pixels
- Use bold, confident shapes with perfect symmetry and balance
- Professional flat design with subtle gradients or depth if appropriate
- NO text, letters, or words in the logo - icon/symbol only
- The icon should instantly communicate the product's purpose
- Should work flawlessly on both light and dark backgrounds
- Suitable for a premium tech startup or enterprise software company
- Think Apple, Stripe, Notion, Linear level of quality and sophistication
- Square aspect ratio with the icon centered
- Avoid generic shapes - make it unique and distinctive

${customPrompt ? `Additional requirements: ${customPrompt}` : ''}`;

    console.log('[Logo Generate] Prompt:', basePrompt);

    // Call Gemini 2.5 Flash Image (Nano Banana) API for image generation
    const response = await fetch(`${GEMINI_IMAGE_API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: basePrompt }
            ]
          }
        ],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: '1:1'
          }
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[Logo Generate] Gemini Image API error:', errorText);
      
      // Fallback: Generate a text-based SVG placeholder
      const svgLogo = generateSVGPlaceholder(productName, brandColors);
      
      // Upload SVG to storage
      const svgFileName = `${user.id}/${blueprintId}/logo-ai-${Date.now()}.svg`;
      const { error: uploadError } = await supabase.storage
        .from('logos')
        .upload(svgFileName, svgLogo, {
          contentType: 'image/svg+xml',
          upsert: true,
        });

      if (uploadError) {
        return NextResponse.json({
          error: 'Image generation not available, fallback failed',
          details: uploadError.message,
        }, { status: 500 });
      }

      const { data: { publicUrl } } = supabase.storage
        .from('logos')
        .getPublicUrl(svgFileName);

      return NextResponse.json({
        success: true,
        url: publicUrl,
        type: 'svg-placeholder',
        message: 'Generated a placeholder logo. Gemini Image API may not be available.',
      });
    }

    const result = await response.json();
    console.log('[Logo Generate] Response received');

    // Extract the generated image from Gemini response
    const candidates = result.candidates;
    if (!candidates || candidates.length === 0 || !candidates[0].content?.parts) {
      return NextResponse.json(
        { error: 'No image generated' },
        { status: 500 }
      );
    }

    // Find the image part in the response
    const imagePart = candidates[0].content.parts.find(
      (part: { inlineData?: { mimeType: string; data: string } }) => part.inlineData?.mimeType?.startsWith('image/')
    );

    if (!imagePart?.inlineData?.data) {
      return NextResponse.json(
        { error: 'No image data in response' },
        { status: 500 }
      );
    }

    // The image is returned as base64
    const imageData = imagePart.inlineData.data;
    const mimeType = imagePart.inlineData.mimeType || 'image/png';
    const extension = mimeType.split('/')[1] || 'png';

    // Convert base64 to buffer
    const buffer = Buffer.from(imageData, 'base64');

    // Upload to Supabase Storage
    const fileName = `${user.id}/${blueprintId}/logo-ai-${Date.now()}.${extension}`;
    const { error: uploadError } = await supabase.storage
      .from('logos')
      .upload(fileName, buffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return NextResponse.json({ 
        error: 'Failed to save generated logo',
        details: uploadError.message 
      }, { status: 500 });
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('logos')
      .getPublicUrl(fileName);

    return NextResponse.json({
      success: true,
      url: publicUrl,
      type: 'ai-generated',
      prompt: basePrompt,
    });

  } catch (error) {
    console.error('Logo generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate logo' },
      { status: 500 }
    );
  }
}

// Generate a simple SVG placeholder logo when Gemini Image is not available
function generateSVGPlaceholder(productName: string, brandColors: { primary: string; secondary: string; accent: string }): string {
  const initial = productName.charAt(0).toUpperCase();
  
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:${brandColors.primary};stop-opacity:1" />
      <stop offset="100%" style="stop-color:${brandColors.secondary};stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="100" height="100" rx="20" fill="url(#grad)"/>
  <text x="50" y="50" fill="white" font-size="48" font-weight="bold" font-family="system-ui, sans-serif" text-anchor="middle" dominant-baseline="central">${initial}</text>
</svg>`;
}
