'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Loader2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  X,
  Globe,
  ExternalLink,
  Check,
  XCircle,
} from 'lucide-react';
import { useAI, type IdeaAnalysis, type NameSuggestions, type SwotAnalysis } from '@/hooks/use-ai';
import { useDomainCheck, type DomainCheckResponse } from '@/hooks/use-domain-check';

interface AIAssistantProps {
  type: 'analyze' | 'names' | 'swot' | 'features' | 'value';
  data: Record<string, unknown>;
  onApply?: (suggestion: string, field: string) => void;
  onSaveAnalysis?: (analysisType: string, analysisData: unknown) => void;
  existingAnalysis?: unknown;
}

export function AIAssistant({ type, data, onApply, onSaveAnalysis, existingAnalysis }: AIAssistantProps) {
  // Auto-expand if there's existing analysis
  const [isExpanded, setIsExpanded] = useState(!!existingAnalysis);
  const { loading, error, analyzeIdea, suggestNames, generateSwot, suggestFeatures, refineValueProp, data: aiData, reset } = useAI();
  
  // Use existing analysis or newly generated data
  const displayData = aiData ?? existingAnalysis;

  async function handleGenerate() {
    setIsExpanded(true);
    let result;
    switch (type) {
      case 'analyze':
        result = await analyzeIdea(data);
        if (result && onSaveAnalysis) {
          onSaveAnalysis('ideaAnalysis', result);
        }
        break;
      case 'names':
        result = await suggestNames(data);
        if (result && onSaveAnalysis) {
          onSaveAnalysis('nameSuggestions', result.names);
        }
        break;
      case 'swot':
        result = await generateSwot(data);
        if (result && onSaveAnalysis) {
          onSaveAnalysis('swotAnalysis', result);
        }
        break;
      case 'features':
        result = await suggestFeatures(data);
        if (result && onSaveAnalysis) {
          onSaveAnalysis('featureSuggestions', result);
        }
        break;
      case 'value':
        result = await refineValueProp(data);
        if (result && onSaveAnalysis) {
          onSaveAnalysis('valuePropRefinement', result);
        }
        break;
    }
  }

  function getTitle() {
    switch (type) {
      case 'analyze':
        return 'Analyze your idea';
      case 'names':
        return 'Suggest product names';
      case 'swot':
        return 'Generate SWOT analysis';
      case 'features':
        return 'Suggest features';
      case 'value':
        return 'Refine value proposition';
    }
  }

  function getDescription() {
    switch (type) {
      case 'analyze':
        return 'Get AI feedback on your idea, including strengths, concerns, and suggestions';
      case 'names':
        return 'Generate creative product name ideas with taglines';
      case 'swot':
        return 'Create a comprehensive SWOT analysis for your product';
      case 'features':
        return 'Get suggested MVP features prioritized by importance';
      case 'value':
        return 'Refine your value proposition with AI assistance';
    }
  }

  const hasMinimumData = type === 'analyze' 
    ? Boolean(data['idea']) 
    : type === 'names'
    ? Boolean(data['idea'])
    : type === 'swot'
    ? Boolean(data['idea'])
    : type === 'features'
    ? Boolean(data['idea'])
    : Boolean(data['idea']);

  return (
    <div className="bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{getTitle()}</h3>
            <p className="text-sm text-gray-500">{getDescription()}</p>
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || !hasMinimumData}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all ${
            loading || !hasMinimumData
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-violet-600 text-white hover:bg-violet-700 hover:scale-105'
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Thinking...
            </>
          ) : displayData ? (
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

      {/* Results */}
      <AnimatePresence>
        {isExpanded && (displayData || loading || error) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-violet-200"
          >
            <div className="p-4">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
                    <p className="text-sm text-gray-500">Quinn is analyzing...</p>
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
                  <button
                    onClick={reset}
                    className="ml-auto p-1 hover:bg-red-100 rounded"
                  >
                    <X className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              )}

              {!loading && !error && displayData !== null && displayData !== undefined && (
                <AIResults type={type} data={displayData} onApply={onApply} />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface AIResultsProps {
  type: 'analyze' | 'names' | 'swot' | 'features' | 'value';
  data: unknown;
  onApply?: (suggestion: string, field: string) => void;
}

function AIResults({ type, data, onApply }: AIResultsProps): React.ReactNode {
  switch (type) {
    case 'analyze':
      return <AnalysisResults data={data as IdeaAnalysis} onApply={onApply} />;
    case 'names':
      return <NameResults data={data as NameSuggestions} onApply={onApply} />;
    case 'swot':
      return <SwotResults data={data as SwotAnalysis} />;
    case 'features':
      return <FeatureResults data={data as any} onApply={onApply} />;
    case 'value':
      return <ValueResults data={data as any} onApply={onApply} />;
    default:
      return null;
  }
}

function AnalysisResults({ data, onApply }: { data: IdeaAnalysis; onApply?: (s: string, f: string) => void }) {
  if (!data) return null;

  return (
    <div className="space-y-4">
      {/* Summary */}
      {data.summary && (
        <div className="p-4 bg-white rounded-xl border border-gray-100">
          <p className="text-gray-700">{data.summary}</p>
        </div>
      )}

      {/* Strengths */}
      {data.strengths?.length > 0 && (
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-green-700 mb-2">
            <CheckCircle2 className="w-4 h-4" />
            Strengths
          </h4>
          <div className="space-y-2">
            {data.strengths.map((s, i) => (
              <div key={i} className="p-3 bg-green-50 rounded-lg text-green-800 text-sm">
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Concerns */}
      {data.concerns?.length > 0 && (
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-amber-700 mb-2">
            <AlertCircle className="w-4 h-4" />
            Things to Consider
          </h4>
          <div className="space-y-2">
            {data.concerns.map((c, i) => (
              <div key={i} className="p-3 bg-amber-50 rounded-lg text-amber-800 text-sm">
                {c}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggestions */}
      {data.suggestions?.length > 0 && (
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-blue-700 mb-2">
            <Lightbulb className="w-4 h-4" />
            Suggestions
          </h4>
          <div className="space-y-2">
            {data.suggestions.map((s, i) => (
              <div key={i} className="p-3 bg-blue-50 rounded-lg text-blue-800 text-sm">
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Target Audience Suggestions */}
      {data.targetAudienceSuggestions?.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Suggested Audiences</h4>
          <div className="flex flex-wrap gap-2">
            {data.targetAudienceSuggestions.map((a, i) => (
              <button
                key={i}
                onClick={() => onApply?.(a, 'targetAudience')}
                className="px-3 py-1.5 bg-violet-100 text-violet-700 rounded-lg text-sm font-medium hover:bg-violet-200 transition-colors flex items-center gap-1"
              >
                {a}
                <ArrowRight className="w-3 h-3" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NameResults({ data, onApply }: { data: NameSuggestions; onApply?: (s: string, f: string) => void }) {
  const { loading: domainsLoading, results: domainResults, checkDomains } = useDomainCheck();
  const [checkedNames, setCheckedNames] = useState<Set<string>>(new Set());

  // Auto-check domains when names are received
  useEffect(() => {
    if (data?.names && data.names.length > 0) {
      const namesToCheck = data.names
        .map(n => n.name)
        .filter(name => !checkedNames.has(name));
      
      if (namesToCheck.length > 0) {
        checkDomains(namesToCheck);
        setCheckedNames(prev => new Set([...prev, ...namesToCheck]));
      }
    }
  }, [data?.names, checkDomains, checkedNames]);

  if (!data?.names) return null;

  // Create a map of name -> domain results
  const domainMap = new Map<string, DomainCheckResponse>();
  domainResults.forEach(result => {
    domainMap.set(result.name.toLowerCase(), result);
  });

  return (
    <div className="space-y-4">
      {domainsLoading && (
        <div className="flex items-center gap-2 text-sm text-violet-600 bg-violet-50 px-3 py-2 rounded-lg">
          <Loader2 className="w-4 h-4 animate-spin" />
          Checking domain availability...
        </div>
      )}

      {data.names.map((item, i) => {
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
                  ? 'border-gray-200 hover:border-violet-200'
                  : 'border-red-100 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-lg font-bold text-gray-900">{item.name}</h4>
                  {hasGoodDomain && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      Domain Available
                    </span>
                  )}
                </div>
                <p className="text-violet-600 font-medium">{item.tagline}</p>
                <p className="text-sm text-gray-500 mt-1">{item.reasoning}</p>
              </div>
              <button
                onClick={() => {
                  onApply?.(item.name, 'productName');
                  onApply?.(item.tagline, 'tagline');
                }}
                disabled={!hasGoodDomain && availableDomains.length === 0}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  hasGoodDomain 
                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                    : availableDomains.length > 0
                      ? 'bg-violet-100 text-violet-700 hover:bg-violet-200'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                Use this
              </button>
            </div>

            {/* Domain availability section */}
            {domains && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-500 mb-2">
                  <Globe className="w-3.5 h-3.5" />
                  Domain Availability
                </div>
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
                      {domain.available ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <XCircle className="w-3 h-3" />
                      )}
                      {domain.domain}
                      {domain.available && domain.price && (
                        <span className="text-green-600 font-semibold">
                          ${domain.price.toFixed(2)}/yr
                        </span>
                      )}
                      {domain.available && (
                        <ExternalLink className="w-3 h-3 ml-0.5 opacity-60" />
                      )}
                    </a>
                  ))}
                </div>
                {availableDomains.length === 0 && (
                  <p className="text-xs text-red-500 mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    No professional domains available for this name
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Summary of available options */}
      {domainResults.length > 0 && (
        <div className="p-3 bg-gray-50 rounded-xl text-sm text-gray-600">
          <strong>Tip:</strong> Names with available .com or .io domains are highlighted. 
          Click any available domain to purchase on GoDaddy.
        </div>
      )}
    </div>
  );
}

function SwotResults({ data }: { data: SwotAnalysis }) {
  if (!data) return null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* Strengths */}
        <div className="p-4 bg-green-50 rounded-xl border border-green-100">
          <h4 className="font-semibold text-green-800 mb-2">Strengths</h4>
          <ul className="space-y-1">
            {data.strengths?.map((s, i) => (
              <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses */}
        <div className="p-4 bg-red-50 rounded-xl border border-red-100">
          <h4 className="font-semibold text-red-800 mb-2">Weaknesses</h4>
          <ul className="space-y-1">
            {data.weaknesses?.map((w, i) => (
              <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                <span className="text-red-500 mt-0.5">−</span>
                {w}
              </li>
            ))}
          </ul>
        </div>

        {/* Opportunities */}
        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
          <h4 className="font-semibold text-blue-800 mb-2">Opportunities</h4>
          <ul className="space-y-1">
            {data.opportunities?.map((o, i) => (
              <li key={i} className="text-sm text-blue-700 flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">★</span>
                {o}
              </li>
            ))}
          </ul>
        </div>

        {/* Threats */}
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
          <h4 className="font-semibold text-amber-800 mb-2">Threats</h4>
          <ul className="space-y-1">
            {data.threats?.map((t, i) => (
              <li key={i} className="text-sm text-amber-700 flex items-start gap-2">
                <span className="text-amber-500 mt-0.5">!</span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {data.overallAssessment && (
        <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
          <h4 className="font-semibold text-gray-800 mb-1">Overall Assessment</h4>
          <p className="text-sm text-gray-600">{data.overallAssessment}</p>
        </div>
      )}
    </div>
  );
}

function FeatureResults({ data, onApply }: { data: any; onApply?: (s: string, f: string) => void }) {
  if (!data) return null;

  return (
    <div className="space-y-4">
      {/* Must Have */}
      {data.mustHave?.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-green-700 mb-2">Must Have (P1)</h4>
          <div className="space-y-2">
            {data.mustHave.map((f: any, i: number) => (
              <FeatureItem
                key={i}
                feature={f}
                priority="must"
                onApply={() => onApply?.(f.feature, 'keyFeatures')}
              />
            ))}
          </div>
        </div>
      )}

      {/* Should Have */}
      {data.shouldHave?.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-blue-700 mb-2">Should Have (P2)</h4>
          <div className="space-y-2">
            {data.shouldHave.map((f: any, i: number) => (
              <FeatureItem
                key={i}
                feature={f}
                priority="should"
                onApply={() => onApply?.(f.feature, 'keyFeatures')}
              />
            ))}
          </div>
        </div>
      )}

      {/* Nice to Have */}
      {data.niceToHave?.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-500 mb-2">Nice to Have (P3)</h4>
          <div className="space-y-2">
            {data.niceToHave.map((f: any, i: number) => (
              <FeatureItem
                key={i}
                feature={f}
                priority="nice"
                onApply={() => onApply?.(f.feature, 'keyFeatures')}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FeatureItem({
  feature,
  priority,
  onApply,
}: {
  feature: { feature: string; description: string };
  priority: 'must' | 'should' | 'nice';
  onApply: () => void;
}) {
  const colors = {
    must: 'bg-green-50 border-green-100',
    should: 'bg-blue-50 border-blue-100',
    nice: 'bg-gray-50 border-gray-100',
  };

  return (
    <div className={`p-3 rounded-xl border ${colors[priority]} flex items-start justify-between gap-3`}>
      <div>
        <p className="font-medium text-gray-900">{feature.feature}</p>
        <p className="text-sm text-gray-500">{feature.description}</p>
      </div>
      <button
        onClick={onApply}
        className="shrink-0 px-2 py-1 text-xs font-medium text-violet-600 hover:bg-violet-100 rounded transition-colors"
      >
        Add
      </button>
    </div>
  );
}

function ValueResults({ data, onApply }: { data: any; onApply?: (s: string, f: string) => void }) {
  if (!data) return null;

  return (
    <div className="space-y-4">
      {/* Refined Value Prop */}
      {data.refinedValueProp && (
        <div className="p-4 bg-white rounded-xl border border-violet-200">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h4 className="text-sm font-semibold text-violet-700 mb-1">Refined Value Proposition</h4>
              <p className="text-gray-900">{data.refinedValueProp}</p>
            </div>
            <button
              onClick={() => onApply?.(data.refinedValueProp, 'valueProposition')}
              className="shrink-0 px-3 py-1.5 bg-violet-100 text-violet-700 rounded-lg text-sm font-medium hover:bg-violet-200 transition-colors"
            >
              Use this
            </button>
          </div>
        </div>
      )}

      {/* Alternatives */}
      {data.alternativeValueProps?.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Alternatives</h4>
          <div className="space-y-2">
            {data.alternativeValueProps.map((v: string, i: number) => (
              <div
                key={i}
                className="p-3 bg-gray-50 rounded-xl flex items-center justify-between gap-3"
              >
                <p className="text-sm text-gray-700">{v}</p>
                <button
                  onClick={() => onApply?.(v, 'valueProposition')}
                  className="shrink-0 px-2 py-1 text-xs font-medium text-violet-600 hover:bg-violet-100 rounded transition-colors"
                >
                  Use
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Elevator Pitch */}
      {data.elevatorPitch && (
        <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
          <h4 className="text-sm font-semibold text-amber-700 mb-1">30-Second Elevator Pitch</h4>
          <p className="text-amber-800">{data.elevatorPitch}</p>
        </div>
      )}

      {/* Key Messages */}
      {data.keyMessages?.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Key Marketing Messages</h4>
          <div className="space-y-2">
            {data.keyMessages.map((m: string, i: number) => (
              <div key={i} className="p-3 bg-blue-50 rounded-lg text-blue-700 text-sm">
                {m}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
