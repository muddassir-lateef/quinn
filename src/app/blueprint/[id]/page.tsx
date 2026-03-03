'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Edit3,
  Download,
  Share2,
  Copy,
  Check,
  Lightbulb,
  Users,
  TrendingUp,
  Sparkles,
  Palette,
  Target,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '@/components/providers/auth-provider';
import { createClient } from '@/lib/supabase/client';
import { LoadingPage } from '@/components/ui/loading';
import type { Blueprint } from '@/types/database';

interface BlueprintManifest {
  idea: string;
  problemStatement: string;
  targetAudience: string;
  userPersonas: string[];
  painPoints: string[];
  competitors: string[];
  marketSize: string;
  differentiators: string[];
  valueProposition: string;
  keyFeatures: string[];
  pricing: string;
  productName: string;
  tagline: string;
  tone: string;
  aiInsights?: {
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

export default function BlueprintViewPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [blueprint, setBlueprint] = useState<Blueprint | null>(null);
  const [manifest, setManifest] = useState<BlueprintManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const blueprintId = params['id'] as string;

  useEffect(() => {
    // Handle invalid ID (including "null" string)
    if (!blueprintId || blueprintId === 'null' || blueprintId === 'undefined') {
      router.push('/dashboard/blueprints');
      return;
    }
    
    if (user && blueprintId) {
      fetchBlueprint();
    }
  }, [user, blueprintId]);

  async function fetchBlueprint() {
    // Validate UUID format before querying
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(blueprintId)) {
      router.push('/dashboard/blueprints');
      return;
    }
    
    const supabase = createClient();
    const { data, error } = await supabase
      .from('blueprints')
      .select('*')
      .eq('id', blueprintId)
      .single();

    if (error || !data) {
      router.push('/dashboard/blueprints');
      return;
    }

    setBlueprint(data as Blueprint);
    setManifest(data.manifest as BlueprintManifest);
    setLoading(false);
  }

  async function copyManifest() {
    if (!manifest) return;
    
    const text = JSON.stringify(manifest, null, 2);
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function downloadManifest() {
    if (!manifest || !blueprint) return;
    
    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${manifest.productName || 'blueprint'}-manifest.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <LoadingPage />;
  }

  if (!blueprint || !manifest) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-6 h-16">
          <Link
            href="/dashboard/blueprints"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blueprints
          </Link>

          <div className="flex items-center gap-2">
            <button
              onClick={copyManifest}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-green-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy JSON
                </>
              )}
            </button>
            <button
              onClick={downloadManifest}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
            <Link
              href={`/blueprint/${blueprint.id}/edit`}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white font-semibold rounded-lg hover:bg-gray-800 transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              Edit
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="pt-24 pb-16 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-10 text-white mb-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <span
                  className={`inline-block px-3 py-1 text-sm font-bold rounded-full mb-4 ${
                    blueprint.status === 'completed'
                      ? 'bg-green-500/20 text-green-300'
                      : blueprint.status === 'in_progress'
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-gray-500/20 text-gray-300'
                  }`}
                >
                  {blueprint.status === 'completed'
                    ? '✓ Completed'
                    : blueprint.status === 'in_progress'
                    ? 'In Progress'
                    : 'Draft'}
                </span>
                <h1 className="text-4xl font-extrabold mb-3">
                  {manifest.productName || blueprint.name}
                </h1>
                <p className="text-xl text-gray-300 max-w-2xl">
                  {manifest.tagline || manifest.idea}
                </p>
              </div>
              <div className="text-6xl">✨</div>
            </div>
          </motion.div>

          {/* Content sections */}
          <div className="space-y-6">
            {/* The Idea */}
            <Section
              icon={Lightbulb}
              iconColor="from-amber-400 to-orange-500"
              title="The Idea"
            >
              <p className="text-gray-700 text-lg leading-relaxed mb-4">
                {manifest.idea}
              </p>
              {manifest.problemStatement && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-sm font-semibold text-amber-800 mb-1">
                    Problem Statement
                  </p>
                  <p className="text-amber-700">{manifest.problemStatement}</p>
                </div>
              )}
            </Section>

            {/* Target Audience */}
            <Section
              icon={Users}
              iconColor="from-blue-400 to-indigo-500"
              title="Target Audience"
            >
              <p className="text-gray-700 text-lg leading-relaxed mb-4">
                {manifest.targetAudience}
              </p>
              
              {manifest.userPersonas.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-500 mb-2">User Personas</p>
                  <div className="flex flex-wrap gap-2">
                    {manifest.userPersonas.map((p, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {manifest.painPoints.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-2">Pain Points</p>
                  <div className="flex flex-wrap gap-2">
                    {manifest.painPoints.map((p, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Section>

            {/* Market Analysis */}
            <Section
              icon={TrendingUp}
              iconColor="from-green-400 to-emerald-500"
              title="Market Analysis"
            >
              <div className="grid sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Market Size</p>
                  <p className="text-lg font-bold text-gray-900 capitalize">
                    {manifest.marketSize || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Pricing Model</p>
                  <p className="text-lg font-bold text-gray-900 capitalize">
                    {manifest.pricing || 'Not specified'}
                  </p>
                </div>
              </div>

              {manifest.competitors.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-500 mb-2">Competitors</p>
                  <div className="flex flex-wrap gap-2">
                    {manifest.competitors.map((c, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {manifest.differentiators.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-2">Key Differentiators</p>
                  <div className="flex flex-wrap gap-2">
                    {manifest.differentiators.map((d, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Section>

            {/* Value Proposition */}
            <Section
              icon={Sparkles}
              iconColor="from-purple-400 to-violet-500"
              title="Value Proposition"
            >
              <p className="text-gray-700 text-lg leading-relaxed mb-6">
                {manifest.valueProposition}
              </p>

              {manifest.keyFeatures.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-3">Core Features</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {manifest.keyFeatures.map((f, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl"
                      >
                        <div className="w-8 h-8 bg-purple-500 text-white rounded-lg flex items-center justify-center font-bold text-sm">
                          {i + 1}
                        </div>
                        <span className="text-gray-700">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Section>

            {/* Brand Identity */}
            <Section
              icon={Palette}
              iconColor="from-pink-400 to-rose-500"
              title="Brand Identity"
            >
              <div className="grid sm:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Product Name</p>
                  <p className="text-2xl font-extrabold text-gray-900">
                    {manifest.productName || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Tagline</p>
                  <p className="text-lg text-gray-700">
                    {manifest.tagline || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500 mb-1">Brand Tone</p>
                  <p className="text-lg text-gray-700 capitalize">
                    {manifest.tone || 'Not set'}
                  </p>
                </div>
              </div>
            </Section>

            {/* Export for Dexter */}
            <div className="bg-gradient-to-r from-cyan-50 to-teal-50 border border-cyan-200 rounded-2xl p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-xl flex items-center justify-center text-white">
                  <ExternalLink className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    Ready for Dexter
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Export this blueprint as a Project Manifest JSON file. Dexter can consume
                    this to help you execute on your idea with tasks, sprints, and resources.
                  </p>
                  <button
                    onClick={downloadManifest}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/35 transition-all hover:scale-[1.02]"
                  >
                    <Download className="w-5 h-5" />
                    Download Manifest
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

interface SectionProps {
  icon: React.ElementType;
  iconColor: string;
  title: string;
  children: React.ReactNode;
}

function Section({ icon: Icon, iconColor, title, children }: SectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8"
    >
      <div className="flex items-center gap-4 mb-6">
        <div
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${iconColor} flex items-center justify-center shadow-lg`}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      {children}
    </motion.section>
  );
}
