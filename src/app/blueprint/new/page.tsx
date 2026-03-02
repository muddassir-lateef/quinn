'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lightbulb,
  Users,
  TrendingUp,
  Sparkles,
  Palette,
  FileText,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Wand2,
  Search,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';
import { AIAssistant } from '@/components/ui/ai-assistant';
import { useAI } from '@/hooks/use-ai';

// Wizard steps configuration
const STEPS = [
  {
    id: 'idea',
    label: 'Your Idea',
    icon: Lightbulb,
    color: 'from-amber-400 to-orange-500',
    description: 'Describe your SaaS concept',
  },
  {
    id: 'audience',
    label: 'Target Audience',
    icon: Users,
    color: 'from-blue-400 to-indigo-500',
    description: 'Who will use this?',
  },
  {
    id: 'market',
    label: 'Market Analysis',
    icon: TrendingUp,
    color: 'from-green-400 to-emerald-500',
    description: 'Competition & opportunity',
  },
  {
    id: 'value',
    label: 'Value Proposition',
    icon: Sparkles,
    color: 'from-purple-400 to-violet-500',
    description: 'What makes you unique?',
  },
  {
    id: 'brand',
    label: 'Brand Identity',
    icon: Palette,
    color: 'from-pink-400 to-rose-500',
    description: 'Name, tone & personality',
  },
  {
    id: 'summary',
    label: 'Blueprint',
    icon: FileText,
    color: 'from-cyan-400 to-teal-500',
    description: 'Your complete manifest',
  },
];

export interface Persona {
  name: string;
  description: string;
  goals: string[];
  painPoints: string[];
  currentSolutions?: string;
}

export interface Competitor {
  name: string;
  description: string;
  website?: string;
  funding?: string;
  fundingStage?: string;
  strengths: string[];
  weaknesses: string[];
}

export interface MarketAnalysis {
  marketSize: string;
  marketSizeValue?: string;
  growthRate?: string;
  trends: string[];
  opportunities: string[];
  competitors: Competitor[];
  suggestedDifferentiators: string[];
}

export interface BlueprintData {
  // Step 1: Idea
  idea: string;
  problemStatement: string;
  
  // Step 2: Audience
  targetAudience: string;
  userPersonas: string[]; // Deprecated - use personas
  painPoints: string[]; // Deprecated - use personas
  personas: Persona[];
  
  // Step 3: Market
  competitors: string[]; // Simple names for backward compat
  marketSize: string;
  differentiators: string[];
  marketAnalysis?: MarketAnalysis; // Rich data from AI research
  
  // Step 4: Value
  valueProposition: string;
  keyFeatures: string[];
  pricing: string;
  
  // Step 5: Brand
  productName: string;
  tagline: string;
  tone: string;
  
  // AI-generated insights
  aiInsights: {
    swotAnalysis?: {
      strengths: string[];
      weaknesses: string[];
      opportunities: string[];
      threats: string[];
    };
    suggestions?: string[];
    risks?: string[];
  };
}

const initialData: BlueprintData = {
  idea: '',
  problemStatement: '',
  targetAudience: '',
  userPersonas: [],
  painPoints: [],
  personas: [],
  competitors: [],
  marketSize: '',
  differentiators: [],
  valueProposition: '',
  keyFeatures: [],
  pricing: '',
  productName: '',
  tagline: '',
  tone: '',
  aiInsights: {},
};

export default function NewBlueprintPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<BlueprintData>(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [blueprintId, setBlueprintId] = useState<string | null>(null);

  // Create draft blueprint on mount
  useEffect(() => {
    if (user && !blueprintId) {
      createDraft();
    }
  }, [user, blueprintId]);

  async function createDraft() {
    const supabase = createClient();
    const { data: blueprint, error } = await supabase
      .from('blueprints')
      .insert({
        user_id: user!.id,
        name: 'Untitled Blueprint',
        status: 'draft',
        current_step: 0,
        manifest: initialData,
      })
      .select()
      .single();

    if (!error && blueprint) {
      setBlueprintId(blueprint.id);
    }
  }

  async function saveProgress() {
    if (!blueprintId) return;
    
    setIsSaving(true);
    const supabase = createClient();
    await supabase
      .from('blueprints')
      .update({
        name: data.productName || 'Untitled Blueprint',
        current_step: currentStep,
        manifest: data,
        status: currentStep === STEPS.length - 1 ? 'completed' : 'in_progress',
      })
      .eq('id', blueprintId);
    
    setIsSaving(false);
  }

  // Auto-save on step change
  useEffect(() => {
    if (blueprintId && currentStep > 0) {
      saveProgress();
    }
  }, [currentStep, blueprintId]);

  function updateData(updates: Partial<BlueprintData>) {
    setData((prev) => ({ ...prev, ...updates }));
  }

  function nextStep() {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  }

  function prevStep() {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  }

  async function finishBlueprint() {
    await saveProgress();
    router.push(`/blueprint/${blueprintId}`);
  }

  const CurrentStepComponent = getStepComponent(currentStep);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-6 h-16">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Exit
          </button>

          <div className="flex items-center gap-2">
            {isSaving && (
              <span className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </span>
            )}
            <span className="text-sm text-gray-500">
              Step {currentStep + 1} of {STEPS.length}
            </span>
          </div>
        </div>
      </header>

      {/* Progress bar */}
      <div className="fixed top-16 left-0 right-0 z-30 bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-2">
            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === currentStep;
              const isCompleted = index < currentStep;

              return (
                <div key={step.id} className="flex items-center flex-1">
                  <button
                    onClick={() => index <= currentStep && setCurrentStep(index)}
                    disabled={index > currentStep}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                      isActive
                        ? 'bg-gray-900 text-white'
                        : isCompleted
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                    <span className="hidden md:inline text-sm font-medium">
                      {step.label}
                    </span>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 rounded-full ${
                        isCompleted ? 'bg-green-400' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="pt-36 pb-32 px-6">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <CurrentStepComponent data={data} updateData={updateData} />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Navigation footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              currentStep === 0
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          {currentStep === STEPS.length - 1 ? (
            <button
              onClick={finishBlueprint}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all hover:scale-[1.02]"
            >
              <Check className="w-5 h-5" />
              Complete Blueprint
            </button>
          ) : (
            <button
              onClick={nextStep}
              className="flex items-center gap-2 px-8 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-all hover:scale-[1.02]"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}

// Step components
interface StepProps {
  data: BlueprintData;
  updateData: (updates: Partial<BlueprintData>) => void;
}

function getStepComponent(step: number) {
  switch (step) {
    case 0:
      return IdeaStep;
    case 1:
      return AudienceStep;
    case 2:
      return MarketStep;
    case 3:
      return ValueStep;
    case 4:
      return BrandStep;
    case 5:
      return SummaryStep;
    default:
      return IdeaStep;
  }
}

function IdeaStep({ data, updateData }: StepProps) {
  const [spark, setSpark] = useState('');
  const { loading, expandIdea } = useAI();

  async function handleGenerate() {
    if (!spark.trim()) return;
    
    const result = await expandIdea({ spark: spark.trim() });
    if (result) {
      updateData({
        idea: result.idea || '',
        problemStatement: result.problemStatement || '',
        targetAudience: result.suggestedAudience || '',
      });
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 mb-6 shadow-lg shadow-amber-500/25">
          <Lightbulb className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          What&apos;s your big idea?
        </h1>
        <p className="text-lg text-gray-500 max-w-lg mx-auto">
          Type a rough thought and let AI expand it, or fill in the details yourself.
        </p>
      </div>

      {/* Idea Spark - AI Generation */}
      <div className="bg-gradient-to-br from-violet-50 to-purple-50 border-2 border-violet-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <Wand2 className="w-5 h-5 text-violet-600" />
          <h3 className="font-bold text-violet-900">Idea Spark</h3>
          <span className="px-2 py-0.5 bg-violet-200 text-violet-700 text-xs font-medium rounded-full">AI-Powered</span>
        </div>
        <p className="text-sm text-violet-700 mb-4">
          Type any wild, rough idea and we&apos;ll transform it into a complete SaaS concept.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            value={spark}
            onChange={(e) => setSpark(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !loading && handleGenerate()}
            placeholder="e.g., 'AI that writes code comments' or 'Tinder for finding co-founders'"
            className="flex-1 px-4 py-3 border-2 border-violet-200 rounded-xl focus:outline-none focus:border-violet-500 transition-colors bg-white text-lg placeholder:text-violet-300"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !spark.trim()}
            className="px-6 py-3 bg-violet-600 text-white font-bold rounded-xl hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg shadow-violet-500/25"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Generate
              </>
            )}
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {['AI meeting scheduler', 'Freelancer invoice tracker', 'Team mood check-ins', 'Code review automation'].map((example) => (
            <button
              key={example}
              onClick={() => setSpark(example)}
              className="px-3 py-1.5 bg-white border border-violet-200 text-violet-600 text-sm rounded-lg hover:bg-violet-50 transition-colors"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-200"></div>
        <span className="text-sm text-gray-400 font-medium">or fill in manually</span>
        <div className="flex-1 h-px bg-gray-200"></div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Describe your idea in a sentence or two
          </label>
          <textarea
            value={data.idea}
            onChange={(e) => updateData({ idea: e.target.value })}
            placeholder="e.g., An app that helps remote teams run better async standup meetings..."
            rows={4}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors resize-none text-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            What problem does it solve?
          </label>
          <textarea
            value={data.problemStatement}
            onChange={(e) => updateData({ problemStatement: e.target.value })}
            placeholder="e.g., Teams waste time in daily syncs that could be async. Important updates get lost in Slack..."
            rows={4}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors resize-none"
          />
        </div>
      </div>

      {/* AI Assistant */}
      {data.idea && (
        <AIAssistant
          type="analyze"
          data={{ idea: data.idea, problemStatement: data.problemStatement }}
          onApply={(suggestion, field) => {
            if (field === 'targetAudience') {
              updateData({ targetAudience: suggestion });
            }
          }}
        />
      )}
    </div>
  );
}

function AudienceStep({ data, updateData }: StepProps) {
  const [audienceDescription, setAudienceDescription] = useState('');
  const [expandedPersona, setExpandedPersona] = useState<number | null>(0);
  const { loading, generateAudience, suggestAudience } = useAI();
  const [isGenerating, setIsGenerating] = useState<'generate' | 'suggest' | null>(null);

  // Handle AI generation from user's description
  async function handleGenerate() {
    if (!audienceDescription.trim()) return;
    setIsGenerating('generate');
    
    const result = await generateAudience({
      idea: data.idea,
      problemStatement: data.problemStatement,
      audienceDescription: audienceDescription.trim(),
    });
    
    if (result) {
      updateData({
        targetAudience: result.targetAudience || '',
        personas: result.personas || [],
        // Also update legacy fields for compatibility
        userPersonas: result.personas?.map((p: Persona) => p.name) || [],
        painPoints: result.personas?.flatMap((p: Persona) => p.painPoints) || [],
      });
    }
    setIsGenerating(null);
  }

  // Handle AI suggestions based on all previous context
  async function handleAISuggestions() {
    setIsGenerating('suggest');
    
    const result = await suggestAudience({
      idea: data.idea,
      problemStatement: data.problemStatement,
    });
    
    if (result) {
      updateData({
        targetAudience: result.targetAudience || '',
        personas: result.personas || [],
        userPersonas: result.personas?.map((p: Persona) => p.name) || [],
        painPoints: result.personas?.flatMap((p: Persona) => p.painPoints) || [],
      });
    }
    setIsGenerating(null);
  }

  // Add a new empty persona
  function addPersona() {
    const newPersona: Persona = {
      name: '',
      description: '',
      goals: [],
      painPoints: [],
    };
    updateData({ personas: [...data.personas, newPersona] });
    setExpandedPersona(data.personas.length);
  }

  // Update a specific persona
  function updatePersona(index: number, updates: Partial<Persona>) {
    const newPersonas = [...data.personas];
    const existing = newPersonas[index];
    if (existing) {
      newPersonas[index] = {
        name: updates.name ?? existing.name,
        description: updates.description ?? existing.description,
        goals: updates.goals ?? existing.goals,
        painPoints: updates.painPoints ?? existing.painPoints,
        currentSolutions: updates.currentSolutions ?? existing.currentSolutions,
      };
      updateData({ personas: newPersonas });
    }
  }

  // Remove a persona
  function removePersona(index: number) {
    updateData({ personas: data.personas.filter((_, i) => i !== index) });
    if (expandedPersona === index) setExpandedPersona(null);
  }

  // Add pain point to a persona
  function addPainPoint(personaIndex: number, painPoint: string) {
    if (!painPoint.trim()) return;
    const newPersonas = [...data.personas];
    const persona = newPersonas[personaIndex];
    if (persona) {
      persona.painPoints = [...(persona.painPoints || []), painPoint.trim()];
      updateData({ personas: newPersonas });
    }
  }

  // Remove pain point from a persona
  function removePainPoint(personaIndex: number, painPointIndex: number) {
    const newPersonas = [...data.personas];
    const persona = newPersonas[personaIndex];
    if (persona && persona.painPoints) {
      persona.painPoints = persona.painPoints.filter((_, i) => i !== painPointIndex);
      updateData({ personas: newPersonas });
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 mb-6 shadow-lg shadow-blue-500/25">
          <Users className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          Who are you building for?
        </h1>
        <p className="text-lg text-gray-500 max-w-lg mx-auto">
          Define your target audience and understand their pain points.
        </p>
      </div>

      {/* AI Generation Section */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-3">
          <Wand2 className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-blue-900">AI-Powered Audience Research</h3>
        </div>
        
        <p className="text-sm text-blue-700 mb-4">
          Describe your target audience roughly and let AI generate detailed personas with pain points.
        </p>
        
        <div className="flex gap-3 mb-4">
          <input
            type="text"
            value={audienceDescription}
            onChange={(e) => setAudienceDescription(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !loading && handleGenerate()}
            placeholder="e.g., 'startup founders who struggle with hiring' or 'busy parents who want to cook healthy'"
            className="flex-1 px-4 py-3 border-2 border-blue-200 rounded-xl focus:outline-none focus:border-blue-500 transition-colors bg-white text-base placeholder:text-blue-300"
          />
          <button
            onClick={handleGenerate}
            disabled={loading || !audienceDescription.trim()}
            className="px-5 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-lg shadow-blue-500/25"
          >
            {isGenerating === 'generate' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                Generate
              </>
            )}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px bg-blue-200"></div>
          <span className="text-xs text-blue-400 font-medium">or</span>
          <div className="flex-1 h-px bg-blue-200"></div>
        </div>

        <button
          onClick={handleAISuggestions}
          disabled={loading || !data.idea}
          className="mt-4 w-full px-5 py-3 bg-white border-2 border-blue-300 text-blue-700 font-bold rounded-xl hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
        >
          {isGenerating === 'suggest' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Researching with web search...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              AI Suggestions (uses web search)
            </>
          )}
        </button>
        <p className="text-xs text-blue-500 mt-2 text-center">
          Uses your idea from the previous page + real-time web research
        </p>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-gray-200"></div>
        <span className="text-sm text-gray-400 font-medium">or fill in manually</span>
        <div className="flex-1 h-px bg-gray-200"></div>
      </div>

      <div className="space-y-6">
        {/* Target Audience Summary */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Target Audience (one-liner)
          </label>
          <input
            type="text"
            value={data.targetAudience}
            onChange={(e) => updateData({ targetAudience: e.target.value })}
            placeholder="e.g., Engineering managers at remote-first startups with 10-50 employees"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors"
          />
        </div>

        {/* Personas Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-semibold text-gray-700">
              Customer Personas
            </label>
            <button
              onClick={addPersona}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Persona
            </button>
          </div>

          {data.personas.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
              <Users className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">No personas yet</p>
              <p className="text-sm text-gray-400">Use AI generation above or add manually</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.personas.map((persona, index) => (
                <PersonaCard
                  key={index}
                  persona={persona}
                  index={index}
                  isExpanded={expandedPersona === index}
                  onToggle={() => setExpandedPersona(expandedPersona === index ? null : index)}
                  onUpdate={(updates) => updatePersona(index, updates)}
                  onRemove={() => removePersona(index)}
                  onAddPainPoint={(pp) => addPainPoint(index, pp)}
                  onRemovePainPoint={(ppIndex) => removePainPoint(index, ppIndex)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Persona Card Component
function PersonaCard({
  persona,
  index,
  isExpanded,
  onToggle,
  onUpdate,
  onRemove,
  onAddPainPoint,
  onRemovePainPoint,
}: {
  persona: Persona;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (updates: Partial<Persona>) => void;
  onRemove: () => void;
  onAddPainPoint: (painPoint: string) => void;
  onRemovePainPoint: (index: number) => void;
}) {
  const [newPainPoint, setNewPainPoint] = useState('');

  return (
    <div className="border-2 border-gray-200 rounded-xl overflow-hidden bg-white">
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">
            {index + 1}
          </div>
          <div>
            <input
              type="text"
              value={persona.name}
              onChange={(e) => {
                e.stopPropagation();
                onUpdate({ name: e.target.value });
              }}
              onClick={(e) => e.stopPropagation()}
              placeholder="Persona name (e.g., The Overwhelmed Tech Lead)"
              className="font-semibold text-gray-900 bg-transparent border-none focus:outline-none focus:ring-0 p-0"
            />
            {persona.painPoints.length > 0 && (
              <p className="text-xs text-gray-500">{persona.painPoints.length} pain points</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="p-4 space-y-4 border-t border-gray-200">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">Description</label>
            <input
              type="text"
              value={persona.description}
              onChange={(e) => onUpdate({ description: e.target.value })}
              placeholder="Brief description (role, company, industry)"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Pain Points - Nested under persona */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              Pain Points
            </label>
            <div className="space-y-2 mb-2">
              {persona.painPoints.map((pp, ppIndex) => (
                <div
                  key={ppIndex}
                  className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-100 rounded-lg"
                >
                  <span className="text-red-500 text-sm">•</span>
                  <span className="flex-1 text-sm text-red-700">{pp}</span>
                  <button
                    onClick={() => onRemovePainPoint(ppIndex)}
                    className="text-red-400 hover:text-red-600"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPainPoint}
                onChange={(e) => setNewPainPoint(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newPainPoint.trim()) {
                    onAddPainPoint(newPainPoint);
                    setNewPainPoint('');
                  }
                }}
                placeholder="Add a pain point..."
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
              />
              <button
                onClick={() => {
                  if (newPainPoint.trim()) {
                    onAddPainPoint(newPainPoint);
                    setNewPainPoint('');
                  }
                }}
                className="px-3 py-2 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Current Solutions */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              How they currently solve this (optional)
            </label>
            <input
              type="text"
              value={persona.currentSolutions || ''}
              onChange={(e) => onUpdate({ currentSolutions: e.target.value })}
              placeholder="e.g., Manual spreadsheets, meetings, existing tools..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function MarketStep({ data, updateData }: StepProps) {
  const [newCompetitor, setNewCompetitor] = useState('');
  const [newDifferentiator, setNewDifferentiator] = useState('');
  const [expandedCompetitor, setExpandedCompetitor] = useState<number | null>(null);
  const [researchContext, setResearchContext] = useState('');
  const { loading, error, deepMarketAnalysis} = useAI();
  const [isResearching, setIsResearching] = useState(false);

  function addCompetitor() {
    if (newCompetitor.trim()) {
      updateData({ competitors: [...data.competitors, newCompetitor.trim()] });
      setNewCompetitor('');
    }
  }

  function addDifferentiator() {
    if (newDifferentiator.trim()) {
      updateData({ differentiators: [...data.differentiators, newDifferentiator.trim()] });
      setNewDifferentiator('');
    }
  }

  async function runDeepResearch() {
    setIsResearching(true);
    const result = await deepMarketAnalysis({
      idea: data.idea,
      problemStatement: data.problemStatement,
      targetAudience: data.targetAudience,
      existingCompetitors: data.competitors,
      additionalContext: researchContext || undefined,
    });

    if (result) {
      // Update market data with research results
      updateData({
        marketSize: result.marketSize || data.marketSize,
        marketAnalysis: result,
        // Add competitor names to simple list for backward compat
        competitors: [
          ...data.competitors,
          ...result.competitors
            .map((c: { name: string }) => c.name)
            .filter((name: string) => !data.competitors.includes(name)),
        ],
        // Add suggested differentiators
        differentiators: [
          ...data.differentiators,
          ...(result.suggestedDifferentiators || []).filter(
            (d: string) => !data.differentiators.includes(d)
          ),
        ],
      });
    }
    setIsResearching(false);
  }

  const marketAnalysis = data.marketAnalysis;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 mb-6 shadow-lg shadow-green-500/25">
          <TrendingUp className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          Know your market
        </h1>
        <p className="text-lg text-gray-500 max-w-lg mx-auto">
          Deep research on competitors, market size, and opportunities.
        </p>
      </div>

      {/* Deep Research Button */}
      {data.idea && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center flex-shrink-0">
              <Search className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-1">AI Market Research</h3>
              <p className="text-sm text-gray-600 mb-4">
                Deep search the web for competitor data, funding info, market size, trends, and opportunities.
                This uses real-time data from Google Search.
              </p>
              <textarea
                value={researchContext}
                onChange={(e) => setResearchContext(e.target.value)}
                placeholder="Optional: Add specific context for the research... e.g., 'Focus on B2B competitors in the US market' or 'Look for Series A funded startups in this space'"
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 transition-colors resize-none mb-4 text-sm"
              />
              <button
                onClick={runDeepResearch}
                disabled={isResearching || loading}
                className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isResearching || loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Researching... (this may take 30-60s)
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    Run Deep Market Research
                  </>
                )}
              </button>
              {error && (
                <p className="text-red-500 text-sm mt-2">{error}</p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Market Analysis Results */}
      {marketAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Market Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border-2 border-gray-100 rounded-xl p-4">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Market Size</div>
              <div className="text-xl font-bold text-gray-900 capitalize">{marketAnalysis.marketSize}</div>
              {marketAnalysis.marketSizeValue && (
                <div className="text-sm text-green-600 font-medium">{marketAnalysis.marketSizeValue}</div>
              )}
            </div>
            {marketAnalysis.growthRate && (
              <div className="bg-white border-2 border-gray-100 rounded-xl p-4">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Growth Rate</div>
                <div className="text-xl font-bold text-green-600">{marketAnalysis.growthRate}</div>
              </div>
            )}
            <div className="bg-white border-2 border-gray-100 rounded-xl p-4">
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Competitors Found</div>
              <div className="text-xl font-bold text-gray-900">{marketAnalysis.competitors?.length || 0}</div>
            </div>
          </div>

          {/* Trends */}
          {marketAnalysis.trends && marketAnalysis.trends.length > 0 && (
            <div className="bg-white border-2 border-gray-100 rounded-xl p-5">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-500" />
                Market Trends
              </h3>
              <ul className="space-y-2">
                {marketAnalysis.trends.map((trend: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-green-500 mt-0.5">→</span>
                    {trend}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Opportunities */}
          {marketAnalysis.opportunities && marketAnalysis.opportunities.length > 0 && (
            <div className="bg-white border-2 border-gray-100 rounded-xl p-5">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                Market Opportunities
              </h3>
              <ul className="space-y-2">
                {marketAnalysis.opportunities.map((opp: string, i: number) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-amber-500 mt-0.5">★</span>
                    {opp}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Competitors Deep Dive */}
          {marketAnalysis.competitors && marketAnalysis.competitors.length > 0 && (
            <div className="bg-white border-2 border-gray-100 rounded-xl p-5">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
                Competitor Analysis
              </h3>
              <div className="space-y-3">
                {marketAnalysis.competitors.map((comp: Competitor, i: number) => (
                  <div
                    key={i}
                    className="border border-gray-200 rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => setExpandedCompetitor(expandedCompetitor === i ? null : i)}
                      className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                          {comp.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{comp.name}</div>
                          {comp.funding && (
                            <div className="text-xs text-gray-500">
                              {comp.funding} {comp.fundingStage && `• ${comp.fundingStage}`}
                            </div>
                          )}
                        </div>
                      </div>
                      {expandedCompetitor === i ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </button>

                    <AnimatePresence>
                      {expandedCompetitor === i && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 py-4 border-t border-gray-200 space-y-4">
                            <p className="text-sm text-gray-600">{comp.description}</p>

                            {comp.website && (
                              <div className="text-sm">
                                <span className="text-gray-500">Website: </span>
                                <a
                                  href={comp.website.startsWith('http') ? comp.website : `https://${comp.website}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-600 hover:underline"
                                >
                                  {comp.website}
                                </a>
                              </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <div className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-2">
                                  Strengths
                                </div>
                                <ul className="space-y-1">
                                  {comp.strengths.map((s: string, j: number) => (
                                    <li key={j} className="text-sm text-gray-700 flex items-start gap-1.5">
                                      <span className="text-green-500">+</span>
                                      {s}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div>
                                <div className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">
                                  Weaknesses
                                </div>
                                <ul className="space-y-1">
                                  {comp.weaknesses.map((w: string, j: number) => (
                                    <li key={j} className="text-sm text-gray-700 flex items-start gap-1.5">
                                      <span className="text-red-500">-</span>
                                      {w}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* Manual Entry Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-sm font-medium text-gray-400">Or add manually</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Competitors & Alternatives
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newCompetitor}
              onChange={(e) => setNewCompetitor(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCompetitor()}
              placeholder="e.g., Slack, Notion, Linear..."
              className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors"
            />
            <button
              onClick={addCompetitor}
              className="px-4 py-2.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.competitors.map((comp, i) => (
              <span
                key={i}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium flex items-center gap-2"
              >
                {comp}
                <button
                  onClick={() =>
                    updateData({
                      competitors: data.competitors.filter((_, idx) => idx !== i),
                    })
                  }
                  className="hover:text-gray-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Estimated Market Size
          </label>
          <select
            value={data.marketSize}
            onChange={(e) => updateData({ marketSize: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors bg-white"
          >
            <option value="">Select market size...</option>
            <option value="niche">Niche (~$10M TAM)</option>
            <option value="small">Small (~$100M TAM)</option>
            <option value="medium">Medium (~$1B TAM)</option>
            <option value="large">Large (~$10B+ TAM)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Your Key Differentiators
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newDifferentiator}
              onChange={(e) => setNewDifferentiator(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addDifferentiator()}
              placeholder="e.g., AI-powered insights, simpler UX, better integrations..."
              className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors"
            />
            <button
              onClick={addDifferentiator}
              className="px-4 py-2.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.differentiators.map((diff, i) => (
              <span
                key={i}
                className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium flex items-center gap-2"
              >
                {diff}
                <button
                  onClick={() =>
                    updateData({
                      differentiators: data.differentiators.filter((_, idx) => idx !== i),
                    })
                  }
                  className="hover:text-green-900"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* AI SWOT Analysis */}
      {data.idea && data.competitors.length > 0 && (
        <AIAssistant
          type="swot"
          data={{
            idea: data.idea,
            competitors: data.competitors,
            differentiators: data.differentiators,
          }}
        />
      )}
    </div>
  );
}

function ValueStep({ data, updateData }: StepProps) {
  const [newFeature, setNewFeature] = useState('');
  const [valueContext, setValueContext] = useState('');
  const { loading, error, generateValuePage } = useAI();
  const [isGenerating, setIsGenerating] = useState(false);

  function addFeature() {
    if (newFeature.trim()) {
      updateData({ keyFeatures: [...data.keyFeatures, newFeature.trim()] });
      setNewFeature('');
    }
  }

  async function runGenerateValue() {
    setIsGenerating(true);
    const result = await generateValuePage({
      idea: data.idea,
      problemStatement: data.problemStatement,
      targetAudience: data.targetAudience,
      competitors: data.competitors,
      differentiators: data.differentiators,
      marketAnalysis: data.marketAnalysis,
      additionalContext: valueContext || undefined,
    });

    if (result) {
      // Extract feature strings from feature objects
      const newFeatures = result.keyFeatures?.map((f: { feature: string }) => f.feature) || [];
      updateData({
        valueProposition: result.valueProposition || data.valueProposition,
        keyFeatures: newFeatures.length > 0 
          ? [...new Set([...data.keyFeatures, ...newFeatures])]
          : data.keyFeatures,
        pricing: result.pricing || data.pricing,
      });
    }
    setIsGenerating(false);
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-violet-500 mb-6 shadow-lg shadow-purple-500/25">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          Define your value
        </h1>
        <p className="text-lg text-gray-500 max-w-lg mx-auto">
          Why should someone choose you over the alternatives?
        </p>
      </div>

      {/* AI Value Page Generator */}
      {data.idea && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-purple-50 to-violet-50 border-2 border-purple-200 rounded-2xl p-6"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-400 to-violet-500 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-1">AI Value Page Generator</h3>
              <p className="text-sm text-gray-600 mb-4">
                Generate value proposition, MVP features, and pricing strategy based on your idea, 
                market research, and competitors.
              </p>
              <textarea
                value={valueContext}
                onChange={(e) => setValueContext(e.target.value)}
                placeholder="Optional: Add specific context... e.g., 'Focus on enterprise features' or 'Target $29/mo price point' or 'Emphasize ease of use'"
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-purple-500 transition-colors resize-none mb-4 text-sm"
              />
              <button
                onClick={runGenerateValue}
                disabled={isGenerating || loading}
                className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-violet-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-violet-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isGenerating || loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Value Page
                  </>
                )}
              </button>
              {error && (
                <p className="text-red-500 text-sm mt-2">{error}</p>
              )}
            </div>
          </div>
        </motion.div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Value Proposition
          </label>
          <textarea
            value={data.valueProposition}
            onChange={(e) => updateData({ valueProposition: e.target.value })}
            placeholder="e.g., We help remote engineering teams save 5+ hours per week on status updates while improving visibility into blockers..."
            rows={3}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Core Features (MVP)
          </label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addFeature()}
              placeholder="e.g., Async video updates, AI summaries, Slack integration..."
              className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors"
            />
            <button
              onClick={addFeature}
              className="px-4 py-2.5 bg-gray-900 text-white font-semibold rounded-xl hover:bg-gray-800 transition-colors"
            >
              Add
            </button>
          </div>
          <div className="space-y-2">
            {data.keyFeatures.map((feature, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 bg-purple-50 rounded-xl"
              >
                <span className="w-6 h-6 bg-purple-500 text-white rounded-lg flex items-center justify-center text-sm font-bold">
                  {i + 1}
                </span>
                <span className="flex-1 text-gray-700">{feature}</span>
                <button
                  onClick={() =>
                    updateData({
                      keyFeatures: data.keyFeatures.filter((_, idx) => idx !== i),
                    })
                  }
                  className="text-gray-400 hover:text-red-500"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Pricing Strategy
          </label>
          <select
            value={data.pricing}
            onChange={(e) => updateData({ pricing: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors bg-white"
          >
            <option value="">Select pricing model...</option>
            <option value="freemium">Freemium (Free tier + Paid upgrades)</option>
            <option value="subscription">Subscription (Monthly/Annual)</option>
            <option value="usage">Usage-based (Pay per use)</option>
            <option value="one-time">One-time purchase</option>
            <option value="enterprise">Enterprise (Custom pricing)</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function BrandStep({ data, updateData }: StepProps) {
  const toneOptions = [
    { value: 'professional', label: 'Professional', emoji: '👔' },
    { value: 'friendly', label: 'Friendly', emoji: '😊' },
    { value: 'playful', label: 'Playful', emoji: '🎉' },
    { value: 'bold', label: 'Bold', emoji: '💪' },
    { value: 'minimal', label: 'Minimal', emoji: '✨' },
  ];

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 mb-6 shadow-lg shadow-pink-500/25">
          <Palette className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          Brand your product
        </h1>
        <p className="text-lg text-gray-500 max-w-lg mx-auto">
          Give your SaaS a name and personality.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Product Name
          </label>
          <input
            type="text"
            value={data.productName}
            onChange={(e) => updateData({ productName: e.target.value })}
            placeholder="e.g., Standup Hero, AsyncFlow, TeamPulse..."
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors text-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Tagline
          </label>
          <input
            type="text"
            value={data.tagline}
            onChange={(e) => updateData({ tagline: e.target.value })}
            placeholder="e.g., Async standups that actually work"
            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Brand Tone
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {toneOptions.map((tone) => (
              <button
                key={tone.value}
                onClick={() => updateData({ tone: tone.value })}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                  data.tone === tone.value
                    ? 'border-gray-900 bg-gray-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-2xl">{tone.emoji}</span>
                <span className="font-medium text-gray-700">{tone.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Name Suggestions */}
      {data.idea && (
        <AIAssistant
          type="names"
          data={{
            idea: data.idea,
            targetAudience: data.targetAudience,
            tone: data.tone,
          }}
          onApply={(suggestion, field) => {
            if (field === 'productName') {
              updateData({ productName: suggestion });
            } else if (field === 'tagline') {
              updateData({ tagline: suggestion });
            }
          }}
        />
      )}
    </div>
  );
}

function SummaryStep({ data }: StepProps) {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-teal-500 mb-6 shadow-lg shadow-cyan-500/25">
          <FileText className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-3">
          Your Blueprint is Ready! 🎉
        </h1>
        <p className="text-lg text-gray-500 max-w-lg mx-auto">
          Here&apos;s a summary of your project. You can always edit this later.
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-8 text-white">
          <h2 className="text-3xl font-extrabold mb-2">
            {data.productName || 'Your Product'}
          </h2>
          <p className="text-gray-300 text-lg">{data.tagline || 'Add a tagline'}</p>
        </div>

        <div className="p-8 space-y-8">
          {/* The Idea */}
          <div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
              The Idea
            </h3>
            <p className="text-gray-700">{data.idea || 'Not specified'}</p>
          </div>

          {/* Problem */}
          <div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
              Problem Statement
            </h3>
            <p className="text-gray-700">{data.problemStatement || 'Not specified'}</p>
          </div>

          {/* Target Audience */}
          <div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
              Target Audience
            </h3>
            <p className="text-gray-700">{data.targetAudience || 'Not specified'}</p>
            {data.userPersonas.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {data.userPersonas.map((p, i) => (
                  <span key={i} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm">
                    {p}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Value Proposition */}
          <div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
              Value Proposition
            </h3>
            <p className="text-gray-700">{data.valueProposition || 'Not specified'}</p>
          </div>

          {/* Key Features */}
          {data.keyFeatures.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-3">
                Core Features
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {data.keyFeatures.map((f, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="text-gray-700">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Market */}
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
                Market Size
              </h3>
              <p className="text-gray-700 capitalize">{data.marketSize || 'Not specified'}</p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
                Pricing Model
              </h3>
              <p className="text-gray-700 capitalize">{data.pricing || 'Not specified'}</p>
            </div>
          </div>

          {/* Competitors */}
          {data.competitors.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
                Competitors
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.competitors.map((c, i) => (
                  <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-sm">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Differentiators */}
          {data.differentiators.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wide mb-2">
                Key Differentiators
              </h3>
              <div className="flex flex-wrap gap-2">
                {data.differentiators.map((d, i) => (
                  <span key={i} className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-sm">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
