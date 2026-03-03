'use client';

import { useState } from 'react';

type AIRequestType = 
  | 'analyze_idea' 
  | 'suggest_names' 
  | 'generate_swot' 
  | 'suggest_features' 
  | 'refine_value_prop'
  | 'expand_idea'
  | 'generate_audience'
  | 'suggest_audience'
  | 'deep_market_analysis'
  | 'generate_value_page'
  | 'generate_brand';

interface UseAIOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (error: string) => void;
}

export function useAI(options: UseAIOptions = {}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<unknown>(null);

  async function generate(type: AIRequestType, requestData: Record<string, unknown>) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data: requestData }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get AI response');
      }

      const result = await response.json();
      console.log('AI hook received data:', result.data);
      setData(result.data);
      options.onSuccess?.(result.data);
      return result.data;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      options.onError?.(message);
      return null;
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setLoading(false);
    setError(null);
    setData(null);
  }

  return {
    loading,
    error,
    data,
    generate,
    reset,
    // Convenience methods
    analyzeIdea: (data: Record<string, unknown>) => generate('analyze_idea', data),
    suggestNames: (data: Record<string, unknown>) => generate('suggest_names', data),
    generateSwot: (data: Record<string, unknown>) => generate('generate_swot', data),
    suggestFeatures: (data: Record<string, unknown>) => generate('suggest_features', data),
    refineValueProp: (data: Record<string, unknown>) => generate('refine_value_prop', data),
    expandIdea: (data: Record<string, unknown>) => generate('expand_idea', data),
    generateAudience: (data: Record<string, unknown>) => generate('generate_audience', data),
    suggestAudience: (data: Record<string, unknown>) => generate('suggest_audience', data),
    deepMarketAnalysis: (data: Record<string, unknown>) => generate('deep_market_analysis', data),
    generateValuePage: (data: Record<string, unknown>) => generate('generate_value_page', data),
    generateBrand: (data: Record<string, unknown>) => generate('generate_brand', data),
  };
}

// Type definitions for AI responses
export interface IdeaAnalysis {
  summary: string;
  strengths: string[];
  concerns: string[];
  suggestions: string[];
  targetAudienceSuggestions: string[];
  competitorHints: string[];
}

export interface NameSuggestion {
  name: string;
  tagline: string;
  reasoning: string;
}

export interface NameSuggestions {
  names: NameSuggestion[];
}

export interface SwotAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
  overallAssessment: string;
}

export interface FeatureSuggestion {
  feature: string;
  description: string;
  priority: number;
}

export interface FeatureSuggestions {
  mustHave: FeatureSuggestion[];
  shouldHave: FeatureSuggestion[];
  niceToHave: FeatureSuggestion[];
  futureConsiderations: string[];
}

export interface ValuePropRefinement {
  refinedValueProp: string;
  alternativeValueProps: string[];
  elevatorPitch: string;
  keyMessages: string[];
}

export interface CompetitorAnalysis {
  name: string;
  description: string;
  website?: string;
  funding?: string;
  fundingStage?: string;
  strengths: string[];
  weaknesses: string[];
}

export interface MarketAnalysisResult {
  marketSize: string;
  marketSizeValue?: string;
  growthRate?: string;
  marketSizing?: {
    tam: string;
    tamDescription?: string;
    sam: string;
    samDescription?: string;
    som: string;
    somDescription?: string;
  };
  trends: string[];
  opportunities: string[];
  competitors: CompetitorAnalysis[];
  suggestedDifferentiators: string[];
}

export interface ValuePageResult {
  valueProposition: string;
  elevatorPitch: string;
  keyFeatures: string[];
  pricing: string;
  pricingRationale: string;
}

export interface ColorPalette {
  name: string;
  description: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}

export interface FontSuggestion {
  name: string;
  category: string;
  description: string;
  googleFontUrl?: string;
}

export interface BrandIdentity {
  names: NameSuggestion[];
  suggestedTone: string;
  toneReasoning?: string;
  colorPalettes: ColorPalette[];
  fonts: FontSuggestion[];
}
