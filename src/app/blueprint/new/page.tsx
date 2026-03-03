'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  Globe,
  ExternalLink,
  Download,
  Copy,
  AlertCircle,
  X,
  Type,
  Upload,
  Image,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';
import { AIAssistant } from '@/components/ui/ai-assistant';
import { BrandAssistant } from '@/components/ui/brand-assistant';
import { BlueprintPDFExport } from '@/components/ui/blueprint-pdf-export';
import { useAI } from '@/hooks/use-ai';
import { useDomainCheck, type DomainCheckResponse } from '@/hooks/use-domain-check';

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
  brandColors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  brandFont: string;
  logo: {
    type: 'uploaded' | 'generated' | 'none';
    url: string | null;
    prompt?: string; // For AI-generated logos
  };
  
  // AI-generated insights
  aiInsights: {
    ideaAnalysis?: {
      summary: string;
      strengths: string[];
      concerns: string[];
      suggestions: string[];
    };
    swotAnalysis?: {
      strengths: string[];
      weaknesses: string[];
      opportunities: string[];
      threats: string[];
      overallAssessment?: string;
    };
    featureSuggestions?: {
      mustHave: Array<{ feature: string; description: string }>;
      shouldHave: Array<{ feature: string; description: string }>;
      niceToHave: Array<{ feature: string; description: string }>;
    };
    valuePropRefinement?: {
      refinedValueProp: string;
      suggestions: string[];
    };
    nameSuggestions?: Array<{
      name: string;
      tagline: string;
      reasoning: string;
    }>;
    brandIdentity?: {
      names: Array<{
        name: string;
        tagline: string;
        reasoning: string;
      }>;
      suggestedTone: string;
      toneReasoning?: string;
      colorPalettes: Array<{
        name: string;
        description: string;
        primary: string;
        secondary: string;
        accent: string;
        background: string;
        text: string;
      }>;
      fonts: Array<{
        name: string;
        category: string;
        description: string;
        googleFontUrl?: string;
      }>;
    };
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
  brandColors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937',
  },
  brandFont: 'Inter',
  logo: {
    type: 'none',
    url: null,
  },
  aiInsights: {},
};

export default function NewBlueprintPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [data, setData] = useState<BlueprintData>(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [blueprintId, setBlueprintId] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  
  // Track pending saves to prevent race conditions
  const pendingSavesRef = useRef(0);

  // Check for existing blueprint ID in URL
  const existingId = searchParams.get('id');

  // Load existing blueprint or create new one
  useEffect(() => {
    async function initBlueprint() {
      if (authLoading || !user || isInitialized) return;
      
      const supabase = createClient();
      
      // Debug: Check if we have a valid session
      const { data: { session } } = await supabase.auth.getSession();
      console.log('Session check:', { 
        hasSession: !!session, 
        sessionUserId: session?.user?.id,
        contextUserId: user.id,
        match: session?.user?.id === user.id 
      });
      
      if (!session) {
        console.error('No active session found');
        setInitError('Please sign in to create a blueprint');
        setIsInitialized(true);
        return;
      }
      
      // If there's an ID in the URL, try to load that blueprint
      if (existingId) {
        const { data: existingBlueprint, error } = await supabase
          .from('blueprints')
          .select('*')
          .eq('id', existingId)
          .eq('user_id', user.id)
          .single();
        
        if (!error && existingBlueprint) {
          setBlueprintId(existingBlueprint.id);
          setData(existingBlueprint.manifest as BlueprintData);
          setCurrentStep(existingBlueprint.current_step || 0);
          setIsInitialized(true);
          console.log('Blueprint loaded:', existingBlueprint.id);
          return;
        }
        // If blueprint not found, create a new one
      }
      
      // Create new blueprint
      try {
        // First, ensure profile exists (required by foreign key constraint)
        const { data: profile } = await supabase
          .from('profiles')
          .select('id')
          .eq('id', user.id)
          .single();
        
        if (!profile) {
          console.log('Profile not found, creating one...');
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              email: user.email || '',
              full_name: user.user_metadata?.['full_name'] || user.user_metadata?.['name'] || null,
              avatar_url: user.user_metadata?.['avatar_url'] || user.user_metadata?.['picture'] || null,
            });
          
          if (profileError) {
            console.error('Failed to create profile:', profileError.message, profileError.code);
            setInitError('Failed to set up your account. Please try signing out and in again.');
            setIsInitialized(true);
            return;
          }
        }
        
        const { data: blueprint, error } = await supabase
          .from('blueprints')
          .insert({
            user_id: user.id,
            name: 'Untitled Blueprint',
            status: 'draft',
            current_step: 0,
            manifest: initialData,
          })
          .select()
          .single();

        if (error) {
          console.error('Failed to create blueprint:', error.message, error.code, error.details, error.hint);
          setInitError(`Failed to create blueprint: ${error.message || 'Unknown error'}`);
          setIsInitialized(true);
          return;
        }
        
        if (!blueprint) {
          console.error('No blueprint returned from insert');
          setInitError('Failed to create blueprint. Please try again.');
          setIsInitialized(true);
          return;
        }
        
        setBlueprintId(blueprint.id);
        setIsInitialized(true);
        // Update URL to include blueprint ID
        window.history.replaceState({}, '', `/blueprint/new?id=${blueprint.id}`);
        console.log('Blueprint created:', blueprint.id);
      } catch (err) {
        console.error('Error creating blueprint:', err);
        setInitError('An error occurred. Please try again.');
        setIsInitialized(true);
      }
    }
    
    initBlueprint();
  }, [user, isInitialized, authLoading, existingId]);

  // Save progress to database
  async function saveProgress() {
    if (!blueprintId || !user) return;
    
    // Track this save operation
    pendingSavesRef.current += 1;
    setIsSaving(true);
    
    // Safety timeout - ensure we always stop showing "Saving" even if something hangs
    const safetyTimeout = setTimeout(() => {
      pendingSavesRef.current = 0;
      setIsSaving(false);
    }, 15000); // 15 second hard limit
    
    try {
      const supabase = createClient();
      
      // Determine status based on progress
      let status = 'draft';
      if (currentStep === STEPS.length - 1) {
        status = 'completed';
      } else if (currentStep > 0 || data.idea.trim().length > 0) {
        status = 'in_progress';
      }
      
      // Use Promise.race for reliable timeout
      const savePromise = supabase
        .from('blueprints')
        .update({
          name: data.productName || 'Untitled Blueprint',
          current_step: currentStep,
          manifest: data,
          status,
        })
        .eq('id', blueprintId);
      
      const timeoutPromise = new Promise<{ error: Error }>((_, reject) => 
        setTimeout(() => reject(new Error('Save timeout')), 10000)
      );
      
      const { error } = await Promise.race([savePromise, timeoutPromise]);
      
      if (error) {
        console.error('Failed to save blueprint:', error);
      }
    } catch (err) {
      // Timeout or other errors - just log and continue
      if (err instanceof Error && err.message !== 'Save timeout') {
        console.error('Error saving blueprint:', err);
      }
    } finally {
      clearTimeout(safetyTimeout);
      // Only set isSaving to false when all pending saves are done
      pendingSavesRef.current -= 1;
      if (pendingSavesRef.current === 0) {
        setIsSaving(false);
      }
    }
  }

  // Auto-save whenever step changes (including leaving step 0)
  useEffect(() => {
    if (blueprintId) {
      saveProgress();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, blueprintId]);

  // Debounced auto-save on data changes (saves 2 seconds after user stops typing)
  useEffect(() => {
    if (!blueprintId) return;
    
    const timer = setTimeout(() => {
      saveProgress();
    }, 2000);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, blueprintId]);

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
    if (!blueprintId) {
      console.error('No blueprint ID available');
      // Try to create one now as a fallback
      if (user) {
        const supabase = createClient();
        const { data: blueprint, error } = await supabase
          .from('blueprints')
          .insert({
            user_id: user.id,
            name: data.productName || 'Untitled Blueprint',
            status: 'completed',
            current_step: currentStep,
            manifest: data,
          })
          .select()
          .single();
        
        if (!error && blueprint) {
          router.push(`/blueprint/${blueprint.id}`);
          return;
        }
      }
      // If all else fails, go to blueprints list
      router.push('/dashboard/blueprints');
      return;
    }
    
    // Save in background with timeout - don't block the redirect
    // Data is already auto-saved, this is just a final sync
    const savePromise = saveProgress();
    const timeoutPromise = new Promise(resolve => setTimeout(resolve, 3000));
    
    // Wait for save OR timeout (whichever comes first)
    await Promise.race([savePromise, timeoutPromise]);
    
    router.push(`/blueprint/${blueprintId}`);
  }

  const CurrentStepComponent = getStepComponent(currentStep);

  // Show loading while auth is being checked
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Redirect if not logged in
  if (!user) {
    router.push('/sign-in');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-6 h-16">
          <button
            onClick={async () => {
              await saveProgress();
              router.push('/dashboard');
            }}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Exit
          </button>

          <div className="flex items-center gap-3">
            {initError ? (
              <span className="flex items-center gap-2 text-sm text-red-600">
                <AlertCircle className="w-4 h-4" />
                Error
              </span>
            ) : !blueprintId ? (
              <span className="flex items-center gap-2 text-sm text-amber-600">
                <Loader2 className="w-4 h-4 animate-spin" />
                Initializing...
              </span>
            ) : isSaving ? (
              <span className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </span>
            ) : (
              <span className="flex items-center gap-2 text-sm text-green-600">
                <Check className="w-4 h-4" />
                Saved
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
              disabled={!blueprintId || isSaving}
              className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Complete Blueprint
                </>
              )}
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
          existingAnalysis={data.aiInsights?.ideaAnalysis}
          onApply={(suggestion, field) => {
            if (field === 'targetAudience') {
              updateData({ targetAudience: suggestion });
            }
          }}
          onSaveAnalysis={(analysisType, analysisData) => {
            updateData({
              aiInsights: {
                ...data.aiInsights,
                [analysisType]: analysisData,
              },
            });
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

          {/* TAM/SAM/SOM Funnel */}
          {marketAnalysis.marketSizing && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Market Sizing (TAM/SAM/SOM)
              </h3>
              <div className="space-y-3">
                {/* TAM */}
                <div className="relative">
                  <div className="bg-green-200 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-green-800 uppercase tracking-wider">TAM - Total Addressable Market</div>
                        <div className="text-2xl font-extrabold text-green-900">{marketAnalysis.marketSizing.tam}</div>
                        {marketAnalysis.marketSizing.tamDescription && (
                          <div className="text-sm text-green-700 mt-1">{marketAnalysis.marketSizing.tamDescription}</div>
                        )}
                      </div>
                      <div className="text-4xl opacity-20">🌍</div>
                    </div>
                  </div>
                </div>
                {/* SAM */}
                <div className="ml-6">
                  <div className="bg-green-300 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-green-800 uppercase tracking-wider">SAM - Serviceable Addressable Market</div>
                        <div className="text-2xl font-extrabold text-green-900">{marketAnalysis.marketSizing.sam}</div>
                        {marketAnalysis.marketSizing.samDescription && (
                          <div className="text-sm text-green-700 mt-1">{marketAnalysis.marketSizing.samDescription}</div>
                        )}
                      </div>
                      <div className="text-3xl opacity-20">🎯</div>
                    </div>
                  </div>
                </div>
                {/* SOM */}
                <div className="ml-12">
                  <div className="bg-green-400 rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-green-900 uppercase tracking-wider">SOM - Serviceable Obtainable Market</div>
                        <div className="text-2xl font-extrabold text-green-900">{marketAnalysis.marketSizing.som}</div>
                        {marketAnalysis.marketSizing.somDescription && (
                          <div className="text-sm text-green-800 mt-1">{marketAnalysis.marketSizing.somDescription}</div>
                        )}
                      </div>
                      <div className="text-2xl opacity-30">🚀</div>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-green-700 mt-4 italic">
                * SOM represents the realistic market share achievable in 1-3 years
              </p>
            </div>
          )}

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
          existingAnalysis={data.aiInsights?.swotAnalysis}
          onSaveAnalysis={(analysisType, analysisData) => {
            updateData({
              aiInsights: {
                ...data.aiInsights,
                [analysisType]: analysisData,
              },
            });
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
  const { loading: domainLoading, error: domainError, results: domainResults, checkDomains } = useDomainCheck();
  const [hasCheckedDomains, setHasCheckedDomains] = useState(false);

  // Default brand colors fallback for older blueprints
  const defaultBrandColors = {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937',
  };
  const brandColors = data.brandColors || defaultBrandColors;

  const toneOptions = [
    { value: 'professional', label: 'Professional', emoji: '👔' },
    { value: 'friendly', label: 'Friendly', emoji: '😊' },
    { value: 'playful', label: 'Playful', emoji: '🎉' },
    { value: 'bold', label: 'Bold', emoji: '💪' },
    { value: 'minimalist', label: 'Minimalist', emoji: '✨' },
    { value: 'modern', label: 'Modern', emoji: '🚀' },
    { value: 'classic', label: 'Classic', emoji: '🏛️' },
    { value: 'elegant', label: 'Elegant', emoji: '💎' },
  ];

  const fontOptions = [
    { value: 'Inter', category: 'Sans-serif', description: 'Clean and modern' },
    { value: 'Poppins', category: 'Sans-serif', description: 'Friendly and geometric' },
    { value: 'Roboto', category: 'Sans-serif', description: 'Professional and versatile' },
    { value: 'Playfair Display', category: 'Serif', description: 'Elegant and sophisticated' },
    { value: 'Space Grotesk', category: 'Sans-serif', description: 'Tech-forward and unique' },
    { value: 'DM Sans', category: 'Sans-serif', description: 'Balanced and readable' },
  ];

  const presetPalettes = [
    { name: 'Indigo Thunder', primary: '#6366f1', secondary: '#8b5cf6', accent: '#f59e0b', background: '#ffffff', text: '#1f2937' },
    { name: 'Ocean Breeze', primary: '#0ea5e9', secondary: '#06b6d4', accent: '#14b8a6', background: '#f0fdfa', text: '#0f172a' },
    { name: 'Sunset Glow', primary: '#f43f5e', secondary: '#ec4899', accent: '#fbbf24', background: '#fffbeb', text: '#1e293b' },
    { name: 'Forest Green', primary: '#22c55e', secondary: '#10b981', accent: '#84cc16', background: '#f0fdf4', text: '#14532d' },
    { name: 'Midnight Purple', primary: '#7c3aed', secondary: '#a855f7', accent: '#c084fc', background: '#faf5ff', text: '#1e1b4b' },
    { name: 'Slate Professional', primary: '#475569', secondary: '#64748b', accent: '#0ea5e9', background: '#f8fafc', text: '#0f172a' },
  ];

  async function handleCheckDomains() {
    if (!data.productName) return;
    const cleanName = data.productName.toLowerCase().replace(/[^a-z0-9]/g, '');
    await checkDomains([cleanName]);
    setHasCheckedDomains(true);
  }

  function handleBrandApply(updates: {
    productName?: string;
    tagline?: string;
    tone?: string;
    brandColors?: typeof data.brandColors;
    brandFont?: string;
  }) {
    const newData: Partial<typeof data> = {};
    if (updates.productName) newData.productName = updates.productName;
    if (updates.tagline) newData.tagline = updates.tagline;
    if (updates.tone) newData.tone = updates.tone;
    if (updates.brandColors) newData.brandColors = updates.brandColors;
    if (updates.brandFont) newData.brandFont = updates.brandFont;
    updateData(newData);
    if (updates.productName) setHasCheckedDomains(false);
  }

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
          Name, colors, fonts, and personality for your SaaS.
        </p>
      </div>

      {/* AI Brand Identity Generator */}
      {data.idea && (
        <BrandAssistant
          data={{
            idea: data.idea,
            targetAudience: data.targetAudience,
            tone: data.tone,
          }}
          existingAnalysis={data.aiInsights?.brandIdentity}
          onApply={handleBrandApply}
          onSaveAnalysis={(analysisType, analysisData) => {
            updateData({
              aiInsights: {
                ...data.aiInsights,
                [analysisType]: analysisData,
              },
            });
          }}
        />
      )}

      <div className="space-y-6">
        {/* Product Name with optional manual domain check */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Product Name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={data.productName}
              onChange={(e) => {
                updateData({ productName: e.target.value });
                setHasCheckedDomains(false);
              }}
              placeholder="e.g., Standup Hero, AsyncFlow, TeamPulse..."
              className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-900 transition-colors text-lg"
            />
            {/* Small manual domain check button */}
            {data.productName && data.productName.length >= 3 && (
              <button
                onClick={handleCheckDomains}
                disabled={domainLoading}
                title="Manually check domain availability"
                className="px-3 py-2 text-gray-400 hover:text-pink-500 border-2 border-gray-200 hover:border-pink-300 rounded-xl transition-all disabled:opacity-50 flex items-center gap-1.5 text-sm"
              >
                {domainLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
          {/* Inline manual domain results */}
          {hasCheckedDomains && domainResults.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl border-2 border-pink-200"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-pink-500" />
                  Domain Availability for &quot;{data.productName}&quot;
                </span>
                <button
                  onClick={() => setHasCheckedDomains(false)}
                  className="text-gray-400 hover:text-gray-600 p-1 hover:bg-white/50 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {domainResults[0]?.domains?.map((domain) => (
                  <div
                    key={domain.domain}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl ${
                      domain.available
                        ? 'bg-green-100 border border-green-200'
                        : 'bg-white/60 border border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-2.5 h-2.5 rounded-full ${
                        domain.available ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                      <span className={`font-mono font-semibold ${
                        domain.available ? 'text-gray-900' : 'text-gray-400 line-through'
                      }`}>
                        {domain.domain}
                      </span>
                    </div>
                    {domain.available ? (
                      <div className="flex items-center gap-3">
                        {domain.price && (
                          <span className="text-sm font-bold text-green-700">
                            ${domain.price}/yr
                          </span>
                        )}
                        {domain.purchaseUrl && (
                          <a
                            href={domain.purchaseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition-colors"
                          >
                            Buy
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500 font-medium">Taken</span>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => { setHasCheckedDomains(false); handleCheckDomains(); }}
                className="mt-3 text-sm text-pink-600 hover:text-pink-800 font-medium flex items-center gap-1"
              >
                <Search className="w-3 h-3" />
                Check again
              </button>
            </motion.div>
          )}
          {domainError && (
            <p className="text-red-500 text-xs mt-2">{domainError}</p>
          )}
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

        {/* Brand Style & Tone */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Brand Style & Tone
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {toneOptions.map((tone) => (
              <button
                key={tone.value}
                onClick={() => updateData({ tone: tone.value })}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 transition-all ${
                  data.tone === tone.value
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className="text-2xl">{tone.emoji}</span>
                <span className="font-medium text-gray-700">{tone.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Color Palette */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Palette className="w-4 h-4 text-pink-500" />
            Color Palette
          </label>
          
          {/* Current colors preview */}
          <div className="mb-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-sm font-medium text-gray-600">Current Colors:</span>
            </div>
            <div className="flex gap-3">
              {[
                { label: 'Primary', key: 'primary' as const },
                { label: 'Secondary', key: 'secondary' as const },
                { label: 'Accent', key: 'accent' as const },
                { label: 'Background', key: 'background' as const },
                { label: 'Text', key: 'text' as const },
              ].map((c) => (
                <div key={c.key} className="flex-1 text-center">
                  <div className="relative group">
                    <input
                      type="color"
                      value={brandColors[c.key]}
                      onChange={(e) => updateData({
                        brandColors: { ...brandColors, [c.key]: e.target.value }
                      })}
                      className="absolute inset-0 w-full h-12 opacity-0 cursor-pointer"
                    />
                    <div
                      className="w-full h-12 rounded-lg border-2 border-gray-200 shadow-sm group-hover:border-pink-400 transition-colors cursor-pointer"
                      style={{ backgroundColor: brandColors[c.key] }}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{c.label}</p>
                  <p className="text-xs font-mono text-gray-400">{brandColors[c.key]}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Preset palettes */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {presetPalettes.map((palette) => {
              const isSelected = 
                brandColors.primary === palette.primary &&
                brandColors.secondary === palette.secondary;
              return (
                <button
                  key={palette.name}
                  onClick={() => updateData({ brandColors: palette })}
                  className={`p-3 rounded-xl border-2 transition-all text-left ${
                    isSelected
                      ? 'border-pink-500 bg-pink-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex gap-1 mb-2">
                    {[palette.primary, palette.secondary, palette.accent].map((color, i) => (
                      <div
                        key={i}
                        className="w-6 h-6 rounded-full border border-gray-200"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <p className="text-sm font-medium text-gray-700">{palette.name}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Selection */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Type className="w-4 h-4 text-pink-500" />
            Brand Font
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {fontOptions.map((font) => (
              <button
                key={font.value}
                onClick={() => updateData({ brandFont: font.value })}
                className={`p-3 rounded-xl border-2 transition-all text-left ${
                  data.brandFont === font.value
                    ? 'border-pink-500 bg-pink-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-semibold text-gray-900" style={{ fontFamily: font.value }}>
                  {font.value}
                </p>
                <p className="text-xs text-gray-400">{font.category}</p>
                <p className="text-xs text-gray-500 mt-1">{font.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Logo Section */}
        <LogoSection data={data} updateData={updateData} />
      </div>
    </div>
  );
}

// Logo Section Component
function LogoSection({ data, updateData }: StepProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [logoPrompt, setLogoPrompt] = useState('');

  // Default brand colors fallback for older blueprints
  const defaultBrandColors = {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937',
  };
  const brandColors = data.brandColors || defaultBrandColors;
  const [activeTab, setActiveTab] = useState<'upload' | 'generate'>('generate');
  const [error, setError] = useState<string | null>(null);
  const [showPromptInput, setShowPromptInput] = useState(false);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      // Get the blueprint ID from URL
      const params = new URLSearchParams(window.location.search);
      const blueprintId = params.get('id');
      
      if (!blueprintId) {
        throw new Error('Blueprint not saved yet. Please wait and try again.');
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('blueprintId', blueprintId);

      const response = await fetch('/api/logo/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to upload logo');
      }

      const result = await response.json();
      updateData({ 
        logo: { 
          type: 'uploaded', 
          url: result.url 
        } 
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload logo');
    } finally {
      setIsUploading(false);
    }
  }

  async function handleGenerateLogo() {
    setIsGenerating(true);
    setError(null);

    try {
      const params = new URLSearchParams(window.location.search);
      const blueprintId = params.get('id');
      
      if (!blueprintId) {
        throw new Error('Blueprint not saved yet. Please wait and try again.');
      }

      const response = await fetch('/api/logo/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blueprintId,
          productName: data.productName || 'Product',
          productDescription: data.idea,
          brandColors: brandColors,
          brandTone: data.tone,
          customPrompt: logoPrompt || undefined,
        }),
      });

      if (!response.ok) {
        const responseData = await response.json();
        throw new Error(responseData.error || 'Failed to generate logo');
      }

      const result = await response.json();
      updateData({ 
        logo: { 
          type: 'generated', 
          url: result.url,
          prompt: logoPrompt || undefined,
        } 
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate logo');
    } finally {
      setIsGenerating(false);
    }
  }

  function handleRemoveLogo() {
    updateData({ logo: { type: 'none', url: null } });
  }

  return (
    <div className="pt-6 border-t border-gray-200">
      <label className="block text-sm font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Image className="w-4 h-4 text-pink-500" />
        Logo
      </label>

      {/* Current Logo Preview */}
      {data.logo?.url && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 p-6 bg-gray-50 rounded-2xl border border-gray-200"
        >
          <div className="flex flex-col items-center gap-4">
            <div className="w-[512px] h-[512px] max-w-full rounded-2xl bg-white border-2 border-gray-200 overflow-hidden flex items-center justify-center shadow-md">
              <img
                src={data.logo.url}
                alt="Logo preview"
                className="w-full h-full object-contain p-4"
              />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">
                {data.logo.type === 'uploaded' ? 'Uploaded Logo' : 'AI Generated Logo'}
              </p>
              {data.logo.prompt && (
                <p className="text-xs text-gray-500 mt-1 max-w-md">
                  Prompt: {data.logo.prompt}
                </p>
              )}
              <button
                onClick={handleRemoveLogo}
                className="mt-3 text-sm text-red-600 hover:text-red-800 font-medium inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                Remove
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tab Selector */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setActiveTab('generate')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium transition-all ${
            activeTab === 'generate'
              ? 'border-pink-500 bg-pink-50 text-pink-700'
              : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Generate with AI
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 font-medium transition-all ${
            activeTab === 'upload'
              ? 'border-pink-500 bg-pink-50 text-pink-700'
              : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          <Upload className="w-4 h-4" />
          Upload Logo
        </button>
      </div>

      {/* Generate Tab */}
      <AnimatePresence mode="wait">
        {activeTab === 'generate' && (
          <motion.div
            key="generate"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="p-4 bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl border border-pink-200">
              <p className="text-sm text-gray-600 mb-3">
                Generate a logo concept using AI. The logo will be created based on your product name, colors, and brand style.
              </p>
              
              {/* Context Summary */}
              <div className="flex flex-wrap gap-2 mb-4">
                {data.productName && (
                  <span className="px-2 py-1 bg-white rounded-lg text-xs font-medium text-gray-600">
                    {data.productName}
                  </span>
                )}
                <span 
                  className="px-2 py-1 rounded-lg text-xs font-medium text-white"
                  style={{ backgroundColor: brandColors.primary }}
                >
                  Primary
                </span>
                <span 
                  className="px-2 py-1 rounded-lg text-xs font-medium text-white"
                  style={{ backgroundColor: brandColors.secondary }}
                >
                  Secondary
                </span>
                {data.tone && (
                  <span className="px-2 py-1 bg-white rounded-lg text-xs font-medium text-gray-600 capitalize">
                    {data.tone}
                  </span>
                )}
              </div>

              {/* Optional Custom Prompt */}
              <button
                onClick={() => setShowPromptInput(!showPromptInput)}
                className="text-sm text-pink-600 hover:text-pink-800 font-medium flex items-center gap-1 mb-3"
              >
                {showPromptInput ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                Add custom instructions (optional)
              </button>

              <AnimatePresence>
                {showPromptInput && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-3"
                  >
                    <textarea
                      value={logoPrompt}
                      onChange={(e) => setLogoPrompt(e.target.value)}
                      placeholder="E.g., Include a lightning bolt, use geometric shapes, make it look like a chat bubble..."
                      className="w-full px-3 py-2 border-2 border-pink-200 rounded-xl focus:outline-none focus:border-pink-400 text-sm resize-none"
                      rows={2}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={handleGenerateLogo}
                disabled={isGenerating || !data.productName}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold hover:from-pink-600 hover:to-rose-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Logo Concept
                  </>
                )}
              </button>
              {!data.productName && (
                <p className="text-xs text-amber-600 mt-2">Enter a product name above to generate a logo.</p>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="relative">
              <input
                type="file"
                accept="image/png,image/jpeg,image/svg+xml,image/webp"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
              />
              <div className="p-8 border-2 border-dashed border-gray-300 rounded-xl hover:border-pink-400 transition-colors text-center">
                {isUploading ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
                    <p className="text-sm text-gray-500">Uploading...</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700">Click or drag to upload your logo</p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG, SVG, or WebP (max 5MB)</p>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </motion.div>
      )}
    </div>
  );
}

function SummaryStep({ data }: StepProps) {
  const [copied, setCopied] = useState(false);

  // Generate Project Manifest for Dexter
  function generateManifest() {
    return {
      manifestVersion: '1.0',
      generatedAt: new Date().toISOString(),
      project: {
        name: data.productName || 'Untitled Project',
        tagline: data.tagline,
        description: data.idea,
        problemStatement: data.problemStatement,
        targetAudience: data.targetAudience,
      },
      marketIntelligence: {
        competitors: data.marketAnalysis?.competitors?.map(c => ({
          name: c.name,
          description: c.description,
          website: c.website,
          funding: c.funding,
          fundingStage: c.fundingStage,
          strengths: c.strengths,
          weaknesses: c.weaknesses,
        })) || data.competitors.map(name => ({ name })),
        marketSize: {
          category: data.marketSize,
          value: data.marketAnalysis?.marketSizeValue,
          tam: data.marketAnalysis?.marketSizing?.tam,
          sam: data.marketAnalysis?.marketSizing?.sam,
          som: data.marketAnalysis?.marketSizing?.som,
        },
        growthRate: data.marketAnalysis?.growthRate,
        trends: data.marketAnalysis?.trends || [],
        opportunities: data.marketAnalysis?.opportunities || [],
        differentiators: data.differentiators,
      },
      brandIdentity: {
        name: data.productName,
        tagline: data.tagline,
        tone: data.tone,
      },
      requirements: {
        valueProposition: data.valueProposition,
        keyFeatures: data.keyFeatures,
        pricingStrategy: data.pricing,
        personas: data.personas,
      },
      aiInsights: data.aiInsights,
    };
  }

  function downloadJSON() {
    const manifest = generateManifest();
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(data.productName || 'blueprint').toLowerCase().replace(/\\s+/g, '-')}-manifest.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function copyToClipboard() {
    const manifest = generateManifest();
    navigator.clipboard.writeText(JSON.stringify(manifest, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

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

      {/* Export Options */}
      <div className="bg-gradient-to-br from-cyan-50 to-teal-50 border-2 border-cyan-200 rounded-2xl p-6">
        <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
          <Download className="w-5 h-5 text-cyan-600" />
          Export Blueprint
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Download your blueprint as a beautifully designed PDF or export as JSON for handoff to Dexter.
        </p>
        <div className="flex flex-wrap gap-3">
          <BlueprintPDFExport data={data} />
          <button
            onClick={downloadJSON}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-semibold rounded-xl hover:from-cyan-600 hover:to-teal-600 transition-all"
          >
            <Download className="w-4 h-4" />
            Download JSON
          </button>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:border-gray-300 hover:bg-gray-50 transition-all"
          >
            <Copy className="w-4 h-4" />
            {copied ? 'Copied!' : 'Copy to Clipboard'}
          </button>
        </div>
      </div>
    </div>
  );
}
