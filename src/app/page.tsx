import Link from "next/link";
import { ArrowRight, Play, Check, Star, Coffee, Zap, Heart } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white overflow-hidden">
      {/* Floating gradient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-green-100 via-emerald-50 to-transparent opacity-70 blur-3xl" />
        <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-blue-100 via-sky-50 to-transparent opacity-60 blur-3xl" />
        <div className="absolute -bottom-20 right-1/4 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-amber-100 via-yellow-50 to-transparent opacity-50 blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-[300px] h-[300px] rounded-full bg-gradient-to-br from-purple-100 via-violet-50 to-transparent opacity-40 blur-3xl" />
      </div>

      {/* Navigation */}
      <nav className="relative z-50 px-6 py-5">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/20">
              <span className="text-xl">✨</span>
            </div>
            <span className="text-2xl font-extrabold text-gray-900">Quinn</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#how" className="text-gray-600 hover:text-gray-900 font-semibold transition-colors">How it works</a>
            <a href="#examples" className="text-gray-600 hover:text-gray-900 font-semibold transition-colors">Examples</a>
            <a href="#pricing" className="text-gray-600 hover:text-gray-900 font-semibold transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="hidden sm:block px-4 py-2 text-gray-700 font-semibold hover:text-gray-900 transition-colors">
              Sign in
            </Link>
            <Link href="/sign-in" className="px-5 py-2.5 bg-gray-900 text-white font-bold rounded-full hover:bg-gray-800 transition-all hover:scale-105 shadow-lg shadow-gray-900/20">
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Trust badge */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 rounded-full">
              <div className="flex -space-x-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 border-2 border-white flex items-center justify-center text-xs">🧑</div>
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 border-2 border-white flex items-center justify-center text-xs">👩</div>
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 border-2 border-white flex items-center justify-center text-xs">🧔</div>
              </div>
              <span className="text-sm font-semibold text-amber-800">2,847 founders shipped this month</span>
            </div>
          </div>

          {/* Main headline */}
          <div className="text-center mb-8">
            <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 leading-[1.1] tracking-tight mb-6">
              Your startup idea
              <br />
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 bg-clip-text text-transparent">deserves a blueprint</span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                  <path d="M2 8.5C50 2 100 2 150 6C200 10 250 8 298 4" stroke="url(#underline-gradient)" strokeWidth="4" strokeLinecap="round"/>
                  <defs>
                    <linearGradient id="underline-gradient" x1="0" y1="0" x2="300" y2="0">
                      <stop stopColor="#22c55e" />
                      <stop offset="1" stopColor="#14b8a6" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-500 font-medium max-w-2xl mx-auto leading-relaxed">
              Stop staring at blank docs. Quinn helps you think through your SaaS idea 
              and creates a complete project manifest in minutes.
            </p>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link href="/sign-in" className="group w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-lg rounded-2xl shadow-xl shadow-green-500/30 hover:shadow-green-500/40 transition-all hover:scale-[1.02] flex items-center justify-center gap-3">
              Start building — it&apos;s free
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button className="group w-full sm:w-auto px-8 py-4 bg-white text-gray-700 font-bold text-lg rounded-2xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all flex items-center justify-center gap-3">
              <Play className="w-5 h-5 text-gray-400" />
              Watch 2 min demo
            </button>
          </div>

          {/* Hero visual - Mockup card */}
          <div className="relative max-w-3xl mx-auto">
            {/* Floating elements */}
            <div className="absolute -top-6 -left-8 w-16 h-16 bg-gradient-to-br from-yellow-300 to-amber-400 rounded-2xl rotate-12 shadow-lg flex items-center justify-center text-2xl animate-float">
              💡
            </div>
            <div className="absolute -top-4 -right-6 w-14 h-14 bg-gradient-to-br from-blue-300 to-indigo-400 rounded-full shadow-lg flex items-center justify-center text-xl animate-float stagger-2">
              🎯
            </div>
            <div className="absolute -bottom-4 -left-4 w-12 h-12 bg-gradient-to-br from-pink-300 to-rose-400 rounded-xl -rotate-12 shadow-lg flex items-center justify-center text-lg animate-float stagger-3">
              🚀
            </div>

            {/* Main card */}
            <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-2xl shadow-gray-200/50 overflow-hidden">
              {/* Window chrome */}
              <div className="px-5 py-4 bg-gradient-to-r from-gray-50 to-gray-100/50 border-b border-gray-100 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="ml-4 flex-1 h-7 bg-white rounded-lg border border-gray-200 flex items-center px-3">
                  <span className="text-xs text-gray-400 font-medium">quinn.app/new-project</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-8">
                <div className="flex items-start gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center text-2xl shadow-lg shadow-purple-500/20 shrink-0">
                    📋
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">Project: TaskFlow</h3>
                      <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">In Progress</span>
                    </div>
                    <p className="text-gray-500 font-medium mb-6">A simple task management app for remote teams</p>

                    {/* Progress steps */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" strokeWidth={3} />
                        </div>
                        <span className="font-semibold text-gray-700">Problem Statement</span>
                        <span className="ml-auto text-sm text-gray-400">Completed</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                          <Check className="w-4 h-4 text-white" strokeWidth={3} />
                        </div>
                        <span className="font-semibold text-gray-700">Target Audience</span>
                        <span className="ml-auto text-sm text-gray-400">Completed</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center animate-pulse">
                          <div className="w-2 h-2 rounded-full bg-white" />
                        </div>
                        <span className="font-semibold text-gray-900">Market Analysis</span>
                        <span className="ml-auto text-sm text-blue-500 font-semibold">In progress...</span>
                      </div>
                      <div className="flex items-center gap-3 opacity-50">
                        <div className="w-6 h-6 rounded-full bg-gray-200" />
                        <span className="font-semibold text-gray-500">Value Proposition</span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-6 pt-6 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="font-semibold text-gray-600">Blueprint progress</span>
                        <span className="font-bold text-green-600">42%</span>
                      </div>
                      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full w-[42%] bg-gradient-to-r from-green-400 to-emerald-500 rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social proof - logos */}
      <section className="relative py-16 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-8">
            Trusted by indie hackers & startup founders
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-60">
            {['ProductHunt', 'IndieHackers', 'YC', 'Notion', 'Linear'].map((brand) => (
              <div key={brand} className="text-xl font-bold text-gray-400 hover:text-gray-600 transition-colors">
                {brand}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full font-semibold text-sm mb-6">
              <Zap className="w-4 h-4" />
              Simple as 1-2-3
            </div>
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
              From shower thought to<br />shipping blueprint
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              No more second-guessing. Quinn walks you through everything you need to validate and plan your idea.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-100 to-orange-100 rounded-3xl -rotate-2 group-hover:rotate-0 transition-transform" />
              <div className="relative bg-white rounded-3xl p-8 border-2 border-gray-100 shadow-lg">
                <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-6 shadow-lg shadow-amber-500/30">
                  1
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Dump your idea</h3>
                <p className="text-gray-500 leading-relaxed">
                  Just describe what you want to build. Don&apos;t worry about structure — 
                  Quinn will ask the right questions.
                </p>
                <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 italic">&quot;I want to build an app that helps freelancers track their time and get paid faster...&quot;</p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-emerald-100 rounded-3xl rotate-1 group-hover:rotate-0 transition-transform" />
              <div className="relative bg-white rounded-3xl p-8 border-2 border-gray-100 shadow-lg">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-6 shadow-lg shadow-green-500/30">
                  2
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Answer & refine</h3>
                <p className="text-gray-500 leading-relaxed">
                  Quinn guides you through 6 steps: problem, audience, market, value prop, 
                  features, and branding.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="px-3 py-1.5 bg-green-100 text-green-700 text-sm font-semibold rounded-lg">✓ Problem</span>
                  <span className="px-3 py-1.5 bg-green-100 text-green-700 text-sm font-semibold rounded-lg">✓ Audience</span>
                  <span className="px-3 py-1.5 bg-blue-100 text-blue-700 text-sm font-semibold rounded-lg">→ Market</span>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-violet-100 to-purple-100 rounded-3xl -rotate-1 group-hover:rotate-0 transition-transform" />
              <div className="relative bg-white rounded-3xl p-8 border-2 border-gray-100 shadow-lg">
                <div className="w-12 h-12 bg-gradient-to-br from-violet-400 to-purple-500 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-6 shadow-lg shadow-violet-500/30">
                  3
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Ship your blueprint</h3>
                <p className="text-gray-500 leading-relaxed">
                  Get a complete Project Manifest — ready to hand off to developers, 
                  investors, or your future self.
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">📄</div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">project-manifest.json</p>
                    <p className="text-xs text-gray-400">Ready to export</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials / Social proof */}
      <section className="relative py-24 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
              Founders love Quinn
            </h2>
            <p className="text-xl text-gray-500">Don&apos;t take our word for it</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Testimonial 1 */}
            <div className="bg-white rounded-3xl p-8 border-2 border-gray-100 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                &quot;I&apos;ve had this idea stuck in my head for months. Quinn helped me 
                actually <span className="font-semibold text-gray-900">think it through properly</span> instead of just dreaming about it.&quot;
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-xl">
                  👩
                </div>
                <div>
                  <p className="font-bold text-gray-900">Sarah K.</p>
                  <p className="text-sm text-gray-500">Indie Maker</p>
                </div>
              </div>
            </div>

            {/* Testimonial 2 */}
            <div className="bg-white rounded-3xl p-8 border-2 border-gray-100 shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-lg text-gray-700 mb-6 leading-relaxed">
                &quot;The project manifest is <span className="font-semibold text-gray-900">exactly what I needed</span> to brief my 
                developer. Saved hours of back-and-forth explaining my vision.&quot;
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-xl">
                  🧔
                </div>
                <div>
                  <p className="font-bold text-gray-900">Marcus T.</p>
                  <p className="text-sm text-gray-500">Solo Founder</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-32 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-block mb-8">
            <div className="flex items-center gap-3 px-5 py-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-full">
              <Coffee className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-700">Free to start • No credit card</span>
            </div>
          </div>

          <h2 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6 leading-tight">
            Stop planning in your head.
            <br />
            <span className="bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">Start building for real.</span>
          </h2>

          <p className="text-xl text-gray-500 mb-10 max-w-xl mx-auto">
            Your next SaaS idea is waiting. Give it the blueprint it deserves.
          </p>

          <Link href="/sign-in" className="group inline-flex items-center px-10 py-5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-xl rounded-2xl shadow-2xl shadow-green-500/30 hover:shadow-green-500/40 transition-all hover:scale-[1.02]">
            Create your first blueprint
            <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Link>

          <p className="mt-6 text-sm text-gray-400">
            Join 2,847 founders who shipped this month
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-6 border-t border-gray-100">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/20">
                <span className="text-xl">✨</span>
              </div>
              <span className="text-xl font-extrabold text-gray-900">Quinn</span>
            </div>

            <div className="flex items-center gap-8">
              <a href="#" className="text-gray-500 hover:text-gray-700 font-medium transition-colors">Twitter</a>
              <a href="#" className="text-gray-500 hover:text-gray-700 font-medium transition-colors">Discord</a>
              <a href="#" className="text-gray-500 hover:text-gray-700 font-medium transition-colors">GitHub</a>
            </div>

            <p className="text-sm text-gray-400 flex items-center gap-1">
              Made with <Heart className="w-4 h-4 text-red-400 fill-red-400" /> for builders
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
