'use client';

import { useConvexAuth } from 'convex/react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { 
  Cpu, 
  FolderTree, 
  Globe, 
  ArrowRight, 
  Code2, 
  Zap, 
  Sparkles,
  Eye
} from 'lucide-react';
import { ProjectView } from '@/features/projects/components/Project-view';

// Interactive mock editor displaying inline code completion
function MockEditor() {
  const [code, setCode] = useState('// Auto-completing sum function...\nfunction calculateSum(a, b) {\n  ');
  const [suggestion, setSuggestion] = useState('');
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (phase === 0) {
      const target = 'return a + b;';
      let currentTyped = '';
      let index = 0;
      timer = setInterval(() => {
        if (index < target.length) {
          currentTyped += target[index];
          setCode('// Auto-completing sum function...\nfunction calculateSum(a, b) {\n  ' + currentTyped);
          index++;
        } else {
          clearInterval(timer);
          setSuggestion('\n}');
          setPhase(1);
        }
      }, 120);
    } else if (phase === 1) {
      timer = setTimeout(() => {
        setCode('// Auto-completing sum function...\nfunction calculateSum(a, b) {\n  return a + b;\n}');
        setSuggestion('');
        setPhase(2);
      }, 1200);
    } else if (phase === 2) {
      timer = setTimeout(() => {
        setPhase(3);
      }, 1500);
    } else if (phase === 3) {
      timer = setTimeout(() => {
        setCode('// Auto-completing sum function...\nfunction calculateSum(a, b) {\n  ');
        setSuggestion('');
        setPhase(0);
      }, 4000);
    }
    return () => {
      clearInterval(timer);
      clearTimeout(timer);
    };
  }, [phase]);

  return (
    <div className="w-full rounded-xl border border-border/60 bg-card/80 backdrop-blur-md shadow-2xl overflow-hidden font-mono text-[13px] leading-relaxed">
      {/* OS window header */}
      <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border/30">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
        </div>
        <div className="text-xs text-neutral-400 font-sans font-medium select-none">
          sum.js — Volid Editor
        </div>
        <div className="w-12" />
      </div>

      <div className="flex">
        {/* Editor Sidebar Mock */}
        <div className="hidden sm:flex flex-col items-center py-4 px-2 w-11 bg-muted/15 border-r border-border/30 text-neutral-500 gap-4">
          <Code2 size={18} className="text-primary" />
          <FolderTree size={18} />
          <Cpu size={18} />
          <Globe size={18} />
        </div>

        {/* Code Content */}
        <div className="flex-1 p-4 overflow-x-auto text-left relative min-h-[160px]">
          <div className="flex gap-4">
            {/* Line numbers */}
            <div className="select-none text-neutral-500 text-right pr-2 border-r border-border/20">
              <div>1</div>
              <div>2</div>
              <div>3</div>
              <div>4</div>
            </div>
            
            {/* The actual code with suggestion overlay */}
            <div className="flex-1 whitespace-pre text-neutral-200">
              {code}
              {suggestion && (
                <span className="text-neutral-400 bg-neutral-800/60 rounded px-1 animate-pulse border-b border-neutral-600">
                  {suggestion} <span className="text-[10px] font-sans bg-neutral-700 text-neutral-200 px-1 py-0.5 rounded ml-1 font-semibold uppercase tracking-wider">Tab to Accept</span>
                </span>
              )}
              {/* cursor */}
              <span className="inline-block w-1.5 h-4 bg-primary ml-0.5 align-middle animate-pulse" />
            </div>
          </div>

          {/* Autocomplete micro-status toast */}
          {phase === 1 && (
            <div className="absolute bottom-4 right-4 bg-background/95 border border-primary/40 rounded-lg py-1.5 px-3 flex items-center gap-2 shadow-lg animate-in slide-in-from-bottom-2 duration-300">
              <Sparkles size={13} className="text-primary animate-pulse" />
              <span className="text-[11px] font-sans text-neutral-300">AI completion available</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { isLoading, isAuthenticated } = useConvexAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="font-mono text-sm text-neutral-400">Loading Volid workspace...</span>
        </div>
      </div>
    );
  }

  // If logged in, show the main coding project manager dashboard
  if (isAuthenticated) {
    return <ProjectView />;
  }

  // If logged out, render the anti-slop, professional landing page
  return (
    <div 
      data-type="software"
      data-radius="soft"
      className="min-h-screen bg-background text-foreground flex flex-col font-sans overflow-x-hidden selection:bg-primary/30 selection:text-white"
    >
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="font-mono text-2xl font-black tracking-wider text-foreground">
              VOLID
            </Link>
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition-colors">Features</a>
              <a href="#demo" className="hover:text-foreground transition-colors">Interactive Editor</a>
              <a href="#stack" className="hover:text-foreground transition-colors">Architecture</a>
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            <Link 
              href="/sign-in" 
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-muted/50"
            >
              Sign In to Volid
            </Link>
            <Link 
              href="/sign-up" 
              className="bg-primary text-primary-foreground hover:brightness-105 active:scale-[0.98] transition-all text-sm font-medium px-4 py-2 rounded-lg shadow-xs"
            >
              Start Free Workspace
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow">
        <section className="relative pt-20 pb-16 md:pt-28 md:pb-24 overflow-hidden border-b border-border/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/80 bg-muted/40 text-xs text-muted-foreground font-mono mb-6">
              <span className="inline-block size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Browser Code Editor and Workspace</span>
            </div>

            {/* Category-focused Title */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight mb-6 max-w-4xl mx-auto leading-[1.1]">
              Browser Code Editor for Web Developers
            </h1>

            {/* Hard Fact Subtitle */}
            <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
              Volid runs Node.js in WebContainers with 0ms server boots, Monaco editor syntax highlighting, and live Convex database synchronization.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link 
                href="/sign-up" 
                className="group w-full sm:w-auto bg-primary text-primary-foreground hover:brightness-105 active:scale-[0.98] font-medium px-6 py-3.5 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <span>Start Free Workspace</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <a 
                href="#demo" 
                className="w-full sm:w-auto border border-border/70 bg-card hover:bg-accent/40 font-medium px-6 py-3.5 rounded-lg flex items-center justify-center gap-2 transition-all"
              >
                <Eye size={16} />
                <span>See Interactive Editor</span>
              </a>
            </div>

            {/* Mock Editor Showcase */}
            <div id="demo" className="max-w-3xl mx-auto pt-4 scroll-mt-24">
              <MockEditor />
            </div>
          </div>
        </section>

        {/* Feature Cards Grid */}
        <section id="features" className="py-20 border-b border-border/30 bg-muted/5 scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">Editor features and workspace tools</h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
                Everything required to write and run web projects from any Chromium browser.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="group border border-border/60 bg-card p-8 rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 group-hover:scale-105 transition-transform">
                  <FolderTree size={22} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Organize files and nested folders</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Manage projects with a nested tree structure. Create, rename, and delete files with instant cloud persistence.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="group border border-border/60 bg-card p-8 rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 group-hover:scale-105 transition-transform">
                  <Zap size={22} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Edit with the Monaco engine</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Same core code editor as VS Code. Includes syntax highlighting, bracket colorization, and customizable editor preferences.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="group border border-border/60 bg-card p-8 rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm">
                <div className="w-12 h-12 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 group-hover:scale-105 transition-transform">
                  <Cpu size={22} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Accept inline code suggestions</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Powered by OpenRouter models to place contextual completions directly at your cursor as you type.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Tech Stack Matrix Section */}
        <section id="stack" className="py-20 border-b border-border/30 scroll-mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">Architecture and runtime technologies</h2>
              <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
                Modern primitives engineered for reliability, local browser execution, and instant sync.
              </p>
            </div>

            <div className="max-w-3xl mx-auto border border-border/60 bg-card rounded-xl overflow-hidden shadow-xs">
              <div className="grid grid-cols-2 border-b border-border/40 bg-muted/30 px-6 py-4 text-xs font-mono uppercase tracking-wider text-muted-foreground">
                <div>Layer</div>
                <div>Technology</div>
              </div>
              <div className="divide-y divide-border/20 font-sans text-sm">
                <div className="grid grid-cols-2 px-6 py-4 hover:bg-muted/20 transition-colors">
                  <div className="font-semibold text-foreground">Framework</div>
                  <div className="text-muted-foreground font-mono">Next.js 16 + React 19</div>
                </div>
                <div className="grid grid-cols-2 px-6 py-4 hover:bg-muted/20 transition-colors">
                  <div className="font-semibold text-foreground">Realtime Database</div>
                  <div className="text-muted-foreground font-mono">Convex Live Queries</div>
                </div>
                <div className="grid grid-cols-2 px-6 py-4 hover:bg-muted/20 transition-colors">
                  <div className="font-semibold text-foreground">Authentication</div>
                  <div className="text-muted-foreground font-mono">Clerk JWT Bridge</div>
                </div>
                <div className="grid grid-cols-2 px-6 py-4 hover:bg-muted/20 transition-colors">
                  <div className="font-semibold text-foreground">In-Browser Runtime</div>
                  <div className="text-muted-foreground font-mono">WebContainer API</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-20 bg-muted/10">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4 tracking-tight">Start coding in your browser</h2>
            <p className="text-muted-foreground text-base mb-8 max-w-xl mx-auto leading-relaxed">
              Open a workspace in seconds, create project files, and run code directly in your browser.
            </p>
            <Link 
              href="/sign-up" 
              className="bg-primary text-primary-foreground hover:brightness-105 active:scale-[0.98] font-medium px-8 py-4 rounded-xl inline-flex items-center gap-2 shadow-xs transition-all"
            >
              <span>Create Free Account</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-8 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-muted-foreground text-xs font-mono gap-4">
          <div>© {new Date().getFullYear()} Volid. Licensed under MIT License.</div>
          <div className="flex gap-6">
            <Link href="/sign-in" className="hover:text-foreground transition-colors">Sign In</Link>
            <Link href="/sign-up" className="hover:text-foreground transition-colors">Sign Up</Link>
            <a href="https://openrouter.ai" target="_blank" rel="noreferrer" className="hover:text-foreground transition-colors">OpenRouter</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
