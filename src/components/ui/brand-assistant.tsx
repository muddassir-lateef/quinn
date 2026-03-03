'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Loader2,
  AlertCircle,
  RefreshCw,
  X,
  Globe,
  ExternalLink,
  Check,
  XCircle,
  Palette,
  Type,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useAI, type BrandIdentity, type ColorPalette, type FontSuggestion, type NameSuggestion } from '@/hooks/use-ai';
import { useDomainCheck, type DomainCheckResponse } from '@/hooks/use-domain-check';

interface BrandAssistantProps {
  data: {
    idea: string;
    targetAudience?: string;
    tone?: string;
    brandNotes?: string;
  };
  onApply: (updates: {
    productName?: string;
    tagline?: string;
    tone?: string;
    brandColors?: {
      primary: string;
      secondary: string;
      accent: string;
      background: string;
      text: string;
    };
    brandFont?: string;
  }) => void;
  onSaveAnalysis?: (analysisType: string, analysisData: unknown) => void;
  existingAnalysis?: unknown;
}

export function BrandAssistant({ data, onApply, onSaveAnalysis, existingAnalysis }: BrandAssistantProps) {
  // Auto-expand if there's existing analysis
  const [isExpanded, setIsExpanded] = useState(!!existingAnalysis);
  const [brandNotes, setBrandNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const { loading, error, generateBrand, data: aiData, reset } = useAI();
  const { loading: domainsLoading, results: domainResults, checkDomains } = useDomainCheck();
  const [checkedNames, setCheckedNames] = useState<Set<string>>(new Set());

  // Use newly generated data or existing saved analysis
  const brandData = (aiData as BrandIdentity | null) ?? (existingAnalysis as BrandIdentity | null) ?? null;

  // Auto-check domains when names are received
  useEffect(() => {
    if (brandData?.names && brandData.names.length > 0) {
      const namesToCheck = brandData.names
        .map(n => n.name)
        .filter(name => !checkedNames.has(name));
      
      if (namesToCheck.length > 0) {
        checkDomains(namesToCheck);
        setCheckedNames(prev => new Set([...prev, ...namesToCheck]));
      }
    }
  }, [brandData?.names, checkDomains, checkedNames]);

  async function handleGenerate() {
    setIsExpanded(true);
    setCheckedNames(new Set());
    const result = await generateBrand({
      ...data,
      brandNotes: brandNotes || data.brandNotes,
    });
    
    // Save the generated brand identity
    if (result && onSaveAnalysis) {
      onSaveAnalysis('brandIdentity', result);
    }
  }

  // Create a map of name -> domain results
  const domainMap = new Map<string, DomainCheckResponse>();
  domainResults.forEach(result => {
    domainMap.set(result.name.toLowerCase(), result);
  });

  const hasMinimumData = Boolean(data.idea);

  return (
    <div className="bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-lg">Generate Brand Identity</h3>
              <p className="text-sm text-gray-600 mt-0.5">
                AI-powered names, colors, fonts, and style suggestions
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !hasMinimumData}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              loading || !hasMinimumData
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-pink-500 to-rose-500 text-white hover:from-pink-600 hover:to-rose-600 hover:scale-105 shadow-lg shadow-pink-500/25'
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : brandData ? (
              <>
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate
              </>
            )}
          </button>
        </div>

        {/* Optional notes field */}
        <div className="mt-4">
          <button
            onClick={() => setShowNotes(!showNotes)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            {showNotes ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            Add notes for AI (optional)
          </button>
          <AnimatePresence>
            {showNotes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <textarea
                  value={brandNotes}
                  onChange={(e) => setBrandNotes(e.target.value)}
                  placeholder="E.g., I want something tech-focused, prefer blue colors, target enterprise clients..."
                  className="mt-3 w-full px-4 py-3 border-2 border-pink-200 rounded-xl focus:outline-none focus:border-pink-400 transition-colors text-sm resize-none"
                  rows={2}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Results */}
      <AnimatePresence>
        {isExpanded && (brandData || loading || error) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t-2 border-pink-200"
          >
            <div className="p-5 space-y-6">
              {loading && (
                <div className="flex items-center justify-center py-12">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
                    <p className="text-sm text-gray-600">Creating your brand identity...</p>
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                  <div>
                    <p className="font-medium text-red-800">Something went wrong</p>
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                  <button onClick={reset} className="ml-auto p-1 hover:bg-red-100 rounded">
                    <X className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              )}

              {!loading && !error && brandData && (
                <>
                  {/* Suggested Tone */}
                  {brandData.suggestedTone && (
                    <div className="p-4 bg-white rounded-xl border border-pink-100">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                            <span className="text-xl">
                              {brandData.suggestedTone === 'professional' ? '👔' :
                               brandData.suggestedTone === 'friendly' ? '😊' :
                               brandData.suggestedTone === 'playful' ? '🎉' :
                               brandData.suggestedTone === 'bold' ? '💪' : '✨'}
                            </span>
                            Suggested Tone: {brandData.suggestedTone.charAt(0).toUpperCase() + brandData.suggestedTone.slice(1)}
                          </h4>
                          {brandData.toneReasoning && (
                            <p className="text-sm text-gray-500 mt-1">{brandData.toneReasoning}</p>
                          )}
                        </div>
                        <button
                          onClick={() => onApply({ tone: brandData.suggestedTone })}
                          className="px-3 py-1.5 bg-pink-100 text-pink-700 rounded-lg text-sm font-medium hover:bg-pink-200 transition-colors"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Product Names */}
                  {brandData.names?.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-pink-500" />
                        Product Names
                      </h4>
                      {domainsLoading && (
                        <div className="flex items-center gap-2 text-sm text-pink-600 bg-pink-50 px-3 py-2 rounded-lg mb-3">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Checking domain availability...
                        </div>
                      )}
                      <div className="space-y-3">
                        {brandData.names.map((item, i) => {
                          const sanitizedName = item.name.toLowerCase().replace(/[^a-z0-9-]/g, '');
                          const domains = domainMap.get(sanitizedName);
                          const availableDomains = domains?.domains.filter(d => d.available) || [];
                          const hasGoodDomain = availableDomains.some(d => d.tld === '.com' || d.tld === '.io');

                          return (
                            <div
                              key={i}
                              className={`p-4 bg-white rounded-xl border transition-colors ${
                                hasGoodDomain 
                                  ? 'border-green-200 hover:border-green-300' 
                                  : availableDomains.length > 0 
                                    ? 'border-gray-200 hover:border-pink-200'
                                    : 'border-red-100 opacity-60'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-4 mb-2">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h5 className="text-lg font-bold text-gray-900">{item.name}</h5>
                                    {hasGoodDomain && (
                                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                                        Domain Available
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-pink-600 font-medium">{item.tagline}</p>
                                  <p className="text-sm text-gray-500 mt-1">{item.reasoning}</p>
                                </div>
                                <button
                                  onClick={() => {
                                    onApply({ productName: item.name, tagline: item.tagline });
                                  }}
                                  disabled={!hasGoodDomain && availableDomains.length === 0}
                                  className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                                    hasGoodDomain 
                                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                      : availableDomains.length > 0
                                        ? 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  }`}
                                >
                                  Use this
                                </button>
                              </div>

                              {/* Domain availability */}
                              {domains && (
                                <div className="mt-3 pt-3 border-t border-gray-100">
                                  <div className="flex flex-wrap gap-2">
                                    {domains.domains.map((domain, j) => (
                                      <a
                                        key={j}
                                        href={domain.purchaseUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                          domain.available
                                            ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                                            : 'bg-gray-50 text-gray-400 line-through border border-gray-100'
                                        }`}
                                      >
                                        {domain.available ? <Check className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                        {domain.domain}
                                        {domain.available && domain.price && (
                                          <span className="text-green-600 font-semibold">${domain.price.toFixed(2)}/yr</span>
                                        )}
                                        {domain.available && <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />}
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Color Palettes */}
                  {brandData.colorPalettes?.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Palette className="w-4 h-4 text-pink-500" />
                        Color Palettes
                      </h4>
                      <div className="grid gap-4">
                        {brandData.colorPalettes.map((palette, i) => (
                          <div key={i} className="p-4 bg-white rounded-xl border border-gray-200 hover:border-pink-200 transition-colors">
                            <div className="flex items-start justify-between gap-4 mb-3">
                              <div>
                                <h5 className="font-semibold text-gray-900">{palette.name}</h5>
                                <p className="text-sm text-gray-500">{palette.description}</p>
                              </div>
                              <button
                                onClick={() => onApply({
                                  brandColors: {
                                    primary: palette.primary,
                                    secondary: palette.secondary,
                                    accent: palette.accent,
                                    background: palette.background,
                                    text: palette.text,
                                  }
                                })}
                                className="shrink-0 px-3 py-1.5 bg-pink-100 text-pink-700 rounded-lg text-sm font-medium hover:bg-pink-200 transition-colors"
                              >
                                Apply
                              </button>
                            </div>
                            <div className="flex gap-2">
                              {[
                                { label: 'Primary', color: palette.primary },
                                { label: 'Secondary', color: palette.secondary },
                                { label: 'Accent', color: palette.accent },
                                { label: 'Background', color: palette.background },
                                { label: 'Text', color: palette.text },
                              ].map((c) => (
                                <div key={c.label} className="flex-1 text-center">
                                  <div
                                    className="w-full h-12 rounded-lg border border-gray-200 shadow-sm mb-1"
                                    style={{ backgroundColor: c.color }}
                                  />
                                  <p className="text-xs text-gray-500">{c.label}</p>
                                  <p className="text-xs font-mono text-gray-400">{c.color}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Fonts */}
                  {brandData.fonts?.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Type className="w-4 h-4 text-pink-500" />
                        Font Suggestions
                      </h4>
                      <div className="grid gap-3">
                        {brandData.fonts.map((font, i) => (
                          <div key={i} className="p-4 bg-white rounded-xl border border-gray-200 hover:border-pink-200 transition-colors">
                            <div className="flex items-center justify-between gap-4">
                              <div>
                                <h5 className="font-semibold text-gray-900">{font.name}</h5>
                                <p className="text-xs text-gray-400 mb-1">{font.category}</p>
                                <p className="text-sm text-gray-500">{font.description}</p>
                              </div>
                              <button
                                onClick={() => onApply({ brandFont: font.name })}
                                className="shrink-0 px-3 py-1.5 bg-pink-100 text-pink-700 rounded-lg text-sm font-medium hover:bg-pink-200 transition-colors"
                              >
                                Apply
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
