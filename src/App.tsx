/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  ChevronRight, 
  LayoutDashboard, 
  Home, 
  BookOpen, 
  Zap, 
  Timer, 
  TrendingUp, 
  AlertTriangle,
  FileText,
  Calculator,
  Target,
  Clock,
  ChevronLeft,
  X,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { JEE_SYLLABUS } from './constants';
import { cn } from '@/lib/utils';

// Types
type Subject = 'Physics' | 'Chemistry' | 'Maths';
type Step = 'onboarding' | 'home' | 'dashboard' | 'focus' | 'impact' | 'pareto' | 'roadmap';

export default function App() {
  const [step, setStep] = useState<Step>('onboarding');
  const [backlog, setBacklog] = useState<Record<Subject, string[]>>({
    Physics: [],
    Chemistry: [],
    Maths: []
  });
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('jee_backlog');
    if (saved) {
      setBacklog(JSON.parse(saved));
      setStep('home');
    }
    setIsInitialized(true);
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (isInitialized) {
      localStorage.setItem('jee_backlog', JSON.stringify(backlog));
    }
  }, [backlog, isInitialized]);

  const totalChapters = useMemo(() => {
    return Object.values(JEE_SYLLABUS).reduce((acc, curr) => acc + curr.length, 0);
  }, []);

  const backlogCount = useMemo(() => {
    return Object.values(backlog).reduce((acc, curr) => acc + curr.length, 0);
  }, [backlog]);

  const completionPercentage = ((totalChapters - backlogCount) / totalChapters) * 100;

  const toggleChapter = (subject: Subject, chapter: string) => {
    setBacklog(prev => {
      const current = prev[subject];
      if (current.includes(chapter)) {
        return { ...prev, [subject]: current.filter(c => c !== chapter) };
      } else {
        return { ...prev, [subject]: [...current, chapter] };
      }
    });
  };

  if (!isInitialized) return null;

  const showNav = !(['onboarding', 'focus'] as string[]).includes(step);

  return (
    <div className="app-container">
      <AnimatePresence mode="wait">
        {step === 'onboarding' && (
          <Onboarding 
            backlog={backlog} 
            toggleChapter={toggleChapter} 
            onComplete={() => setStep('home')} 
          />
        )}
        {step === 'home' && (
          <HomeView 
            backlog={backlog}
            backlogCount={backlogCount} 
            completionPercentage={completionPercentage}
            setStep={setStep} 
            toggleChapter={toggleChapter}
          />
        )}
        {step === 'dashboard' && (
          <DashboardView 
            backlog={backlog} 
            setStep={setStep} 
          />
        )}
        {step === 'focus' && (
          <FocusView 
            backlog={backlog} 
            setStep={setStep} 
          />
        )}
        {step === 'impact' && (
          <ImpactView 
            backlogCount={backlogCount} 
            setStep={setStep} 
          />
        )}
        {step === 'pareto' && (
          <ParetoView 
            setStep={setStep} 
          />
        )}
        {step === 'roadmap' && (
          <RoadmapView 
            backlog={backlog}
            setStep={setStep} 
          />
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      {showNav && (
        <motion.div 
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="absolute bottom-0 left-0 right-0 h-20 glass-panel flex items-center justify-around px-6 z-50 border-t border-gold/20"
        >
          <NavButton icon={<Home size={20} />} label="Home" active={step === 'home'} onClick={() => setStep('home')} />
          <NavButton icon={<LayoutDashboard size={20} />} label="Stats" active={step === 'dashboard'} onClick={() => setStep('dashboard')} />
          <NavButton icon={<Zap size={20} />} label="Roadmap" active={step === 'roadmap'} onClick={() => setStep('roadmap')} />
          <NavButton icon={<Timer size={20} />} label="Focus" active={step === 'focus'} onClick={() => setStep('focus')} />
        </motion.div>
      )}
    </div>
  );
}

// --- Sub-Components ---

function NavButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-300",
        active ? "text-gold scale-110" : "text-white/60 hover:text-white/80"
      )}
    >
      {icon}
      <span className="text-[10px] uppercase tracking-widest font-medium">{label}</span>
    </button>
  );
}

function Onboarding({ backlog, toggleChapter, onComplete }: { 
  backlog: Record<Subject, string[]>, 
  toggleChapter: (s: Subject, c: string) => void,
  onComplete: () => void 
}) {
  const [activeTab, setActiveTab] = useState<Subject>('Physics');

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex-1 flex flex-col p-6 pt-12"
    >
      <div className="mb-8">
        <h1 className="text-4xl font-light mb-2">Select Your <span className="gold-text-gradient font-medium italic">Backlogs</span></h1>
        <p className="text-white/50 text-sm font-light leading-relaxed">Identify the chapters you need to revisit. We'll help you build a recovery path.</p>
      </div>

      <Tabs defaultValue="Physics" className="flex-1 flex flex-col" onValueChange={(v) => setActiveTab(v as Subject)}>
        <TabsList className="bg-white/5 border border-white/10 p-1 mb-6 rounded-full">
          <TabsTrigger value="Physics" className="rounded-full data-[state=active]:bg-gold data-[state=active]:text-black">Physics</TabsTrigger>
          <TabsTrigger value="Chemistry" className="rounded-full data-[state=active]:bg-gold data-[state=active]:text-black">Chemistry</TabsTrigger>
          <TabsTrigger value="Maths" className="rounded-full data-[state=active]:bg-gold data-[state=active]:text-black">Maths</TabsTrigger>
        </TabsList>

        <ScrollArea className="flex-1 -mx-2 px-2">
          <div className="space-y-3 pb-24">
            {JEE_SYLLABUS[activeTab].map((chapter) => (
              <div 
                key={chapter}
                onClick={() => toggleChapter(activeTab, chapter)}
                className={cn(
                  "p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center justify-between",
                  backlog[activeTab].includes(chapter) 
                    ? "bg-gold/10 border-gold/40" 
                    : "bg-white/5 border-white/10 hover:border-white/20"
                )}
              >
                <span className={cn(
                  "text-sm font-light transition-colors",
                  backlog[activeTab].includes(chapter) ? "text-gold" : "text-white/80"
                )}>{chapter}</span>
                <Checkbox 
                  checked={backlog[activeTab].includes(chapter)}
                  className="border-gold/50 data-[state=checked]:bg-gold data-[state=checked]:text-black"
                />
              </div>
            ))}
          </div>
        </ScrollArea>
      </Tabs>

      <div className="absolute bottom-8 left-6 right-6">
        <Button 
          onClick={onComplete}
          className="w-full h-14 rounded-full bg-gold hover:bg-gold-light text-black font-semibold text-lg shadow-xl shadow-gold/20"
        >
          Initialize Recovery <ChevronRight className="ml-2" />
        </Button>
      </div>
    </motion.div>
  );
}

function HomeView({ backlog, backlogCount, completionPercentage, setStep, toggleChapter }: { 
  backlog: Record<Subject, string[]>,
  backlogCount: number, 
  completionPercentage: number,
  setStep: (s: Step) => void,
  toggleChapter: (s: Subject, c: string) => void
}) {
  const [isManaging, setIsManaging] = useState(false);
  const [activeTab, setActiveTab] = useState<Subject>('Physics');

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="flex-1 flex flex-col p-6 pt-12 overflow-y-auto pb-24"
    >
      <AnimatePresence>
        {isManaging && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 bg-luxury-black/95 backdrop-blur-xl z-[100] p-6 flex flex-col"
          >
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-serif">Manage <span className="gold-text-gradient italic">Backlogs</span></h2>
              <Button variant="ghost" size="icon" onClick={() => setIsManaging(false)} className="rounded-full text-white/40">
                <X />
              </Button>
            </div>

            <Tabs defaultValue="Physics" className="flex-1 flex flex-col" onValueChange={(v) => setActiveTab(v as Subject)}>
              <TabsList className="bg-white/5 border border-white/10 p-1 mb-6 rounded-full">
                <TabsTrigger value="Physics" className="rounded-full data-[state=active]:bg-gold data-[state=active]:text-black">Physics</TabsTrigger>
                <TabsTrigger value="Chemistry" className="rounded-full data-[state=active]:bg-gold data-[state=active]:text-black">Chemistry</TabsTrigger>
                <TabsTrigger value="Maths" className="rounded-full data-[state=active]:bg-gold data-[state=active]:text-black">Maths</TabsTrigger>
              </TabsList>

              <ScrollArea className="flex-1 -mx-2 px-2">
                <div className="grid grid-cols-1 gap-3 pb-8">
                  {JEE_SYLLABUS[activeTab].map((chapter) => (
                    <div 
                      key={chapter}
                      onClick={() => toggleChapter(activeTab, chapter)}
                      className={cn(
                        "p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex items-center justify-between",
                        backlog[activeTab].includes(chapter) 
                          ? "bg-gold/10 border-gold/40" 
                          : "bg-white/5 border-white/10 hover:border-white/20"
                      )}
                    >
                      <span className={cn(
                        "text-xs font-light transition-colors",
                        backlog[activeTab].includes(chapter) ? "text-gold" : "text-white/80"
                      )}>{chapter}</span>
                      <Checkbox 
                        checked={backlog[activeTab].includes(chapter)}
                        className="border-gold/50 data-[state=checked]:bg-gold data-[state=checked]:text-black"
                      />
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Tabs>
            <Button 
              onClick={() => setIsManaging(false)}
              className="w-full h-14 rounded-full bg-gold text-black font-bold uppercase tracking-widest mt-4"
            >
              Save Changes
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-sm uppercase tracking-[0.3em] text-white/60 mb-1">Elite Aspirant</h2>
          <h1 className="text-3xl font-serif">Welcome Back</h1>
        </div>
        <div className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center bg-gold/5">
          <Target className="text-gold" size={24} />
        </div>
      </div>

      {/* Progress Card */}
      <Card className="glass-panel border-gold/20 mb-8 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <TrendingUp size={80} className="text-gold" />
        </div>
        <CardContent className="pt-6">
          <div className="flex justify-between items-end mb-4">
            <div>
              <p className="text-white/60 text-xs uppercase tracking-widest mb-1">Syllabus Mastery</p>
              <h3 className="text-4xl font-display font-bold">{Math.round(completionPercentage)}%</h3>
            </div>
            <div className="text-right">
              <p className="text-gold text-xs font-medium uppercase tracking-widest mb-1">Backlogs</p>
              <p className="text-2xl font-display">{backlogCount} Chapters</p>
            </div>
          </div>
          <Progress value={completionPercentage} className="h-2 bg-white/10" />
        </CardContent>
      </Card>

      {/* Main Actions */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <MenuCard 
          icon={<Zap className="text-gold" />} 
          title="Elite Roadmap" 
          description="Rank Recovery" 
          onClick={() => setStep('roadmap')}
        />
        <MenuCard 
          icon={<Calculator className="text-gold" />} 
          title="80/20 Rule" 
          description="Pareto Focus" 
          onClick={() => setStep('pareto')}
        />
        <MenuCard 
          icon={<TrendingUp className="text-gold" />} 
          title="Impact Analysis" 
          description="Rank Predictor" 
          onClick={() => setStep('impact')}
        />
        <MenuCard 
          icon={<Zap className="text-gold" />} 
          title="Revision Sprint" 
          description="Quick Recall" 
          onClick={() => setStep('focus')}
        />
        <MenuCard 
          icon={<FileText className="text-gold" />} 
          title="Syllabus PDF" 
          description="Official 2026 Guide" 
          onClick={() => window.open('https://jeemain.nta.ac.in/', '_blank')}
        />
      </div>

      {/* Current Backlogs Preview */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm uppercase tracking-widest text-white/40">Current Backlogs</h3>
          <Button 
            variant="link" 
            onClick={() => setIsManaging(true)}
            className="text-gold text-xs uppercase tracking-widest p-0 h-auto"
          >
            Manage List <Plus size={14} className="ml-1" />
          </Button>
        </div>
        <div className="space-y-2">
          {backlogCount === 0 ? (
            <p className="text-xs text-white/20 italic py-4 text-center border border-dashed border-white/10 rounded-xl">No active backlogs. You're on track!</p>
          ) : (
            (Object.entries(backlog) as [Subject, string[]][]).map(([subject, chapters]) => 
              chapters.slice(0, 1).map(chapter => (
                <div key={chapter} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                    <span className="text-xs text-white/80">{chapter}</span>
                  </div>
                  <span className="text-[10px] text-white/30 uppercase tracking-tighter">{subject}</span>
                </div>
              ))
            )
          )}
        </div>
      </div>

      {/* Quick Start Focus */}
      <div className="mt-auto">
        <h3 className="text-sm uppercase tracking-widest text-white/40 mb-4">Ready to clear?</h3>
        <Button 
          onClick={() => setStep('focus')}
          className="w-full h-20 rounded-2xl bg-white/5 border border-white/10 hover:border-gold/50 transition-all flex items-center justify-between px-6 group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
              <Timer className="text-gold" />
            </div>
            <div className="text-left">
              <p className="text-white font-medium">Start Focus Session</p>
              <p className="text-white/40 text-xs">Distraction-free environment</p>
            </div>
          </div>
          <ChevronRight className="text-white/20 group-hover:text-gold transition-colors" />
        </Button>
      </div>
    </motion.div>
  );
}

function MenuCard({ icon, title, description, onClick }: { icon: React.ReactNode, title: string, description: string, onClick: () => void }) {
  return (
    <Card 
      onClick={onClick}
      className="glass-panel border-white/5 hover:border-gold/30 transition-all cursor-pointer group"
    >
      <CardContent className="p-5">
        <div className="mb-4 group-hover:scale-110 transition-transform duration-300">{icon}</div>
        <h4 className="text-sm font-medium mb-1">{title}</h4>
        <p className="text-[10px] text-white/60 uppercase tracking-wider">{description}</p>
      </CardContent>
    </Card>
  );
}

function DashboardView({ backlog, setStep }: { backlog: Record<Subject, string[]>, setStep: (s: Step) => void }) {
  const subjects: Subject[] = ['Physics', 'Chemistry', 'Maths'];
  
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex-1 flex flex-col p-6 pt-12 overflow-y-auto pb-24"
    >
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setStep('home')} className="rounded-full text-white/40">
          <ChevronLeft />
        </Button>
        <h1 className="text-2xl font-serif">Performance <span className="gold-text-gradient italic">Analysis</span></h1>
      </div>

      <div className="space-y-6">
        {subjects.map(subject => (
          <div key={subject}>
            <div className="flex justify-between items-end mb-3">
              <h3 className="text-lg font-medium">{subject}</h3>
              <span className="text-xs text-white/40">{backlog[subject].length} Backlogs</span>
            </div>
            <Progress 
              value={((JEE_SYLLABUS[subject].length - backlog[subject].length) / JEE_SYLLABUS[subject].length) * 100} 
              className="h-1.5 bg-white/5"
            />
            <div className="mt-4 grid grid-cols-1 gap-2">
              {backlog[subject].slice(0, 3).map(chapter => (
                <div key={chapter} className="flex items-center gap-2 text-xs text-white/60 bg-white/5 p-2 rounded-lg border border-white/5">
                  <AlertTriangle size={12} className="text-gold/50" />
                  {chapter}
                </div>
              ))}
              {backlog[subject].length > 3 && (
                <p className="text-[10px] text-center text-white/30 italic">+{backlog[subject].length - 3} more chapters</p>
              )}
            </div>
          </div>
        ))}
      </div>

      <Card className="mt-8 bg-gold/5 border-gold/20">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="text-gold" size={20} />
            <h4 className="text-sm font-bold uppercase tracking-widest text-gold">Pro Tip</h4>
          </div>
          <p className="text-sm text-white/70 leading-relaxed italic">
            "Focus on high-weightage chapters first. In Physics, Modern Physics and Heat & Thermodynamics contribute to 25% of the paper."
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function FocusView({ backlog, setStep }: { backlog: Record<Subject, string[]>, setStep: (s: Step) => void }) {
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [duration, setDuration] = useState([25]); // Default 25 mins
  const [timer, setTimer] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isActive) {
      setTimer(duration[0] * 60);
    }
  }, [duration, isActive]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timer > 0) {
      interval = setInterval(() => {
        setTimer(timer => timer - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsActive(false);
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, timer]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const allBacklogs = Object.values(backlog).flat();

  if (!selectedChapter) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 flex flex-col p-6 pt-12"
      >
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => setStep('home')} className="rounded-full text-white/40">
            <ChevronLeft />
          </Button>
          <h1 className="text-2xl font-serif">Select <span className="gold-text-gradient italic">Mission</span></h1>
        </div>
        
        <ScrollArea className="flex-1 -mx-2 px-2">
          <div className="space-y-3 pb-12">
            {allBacklogs.length === 0 ? (
              <div className="text-center py-20 opacity-40 italic">No backlogs selected.</div>
            ) : (
              allBacklogs.map(chapter => (
                <button 
                  key={chapter}
                  onClick={() => setSelectedChapter(chapter)}
                  className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-gold/40 transition-all text-left group"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-light group-hover:text-gold transition-colors">{chapter}</span>
                    <ChevronRight size={16} className="text-white/20" />
                  </div>
                </button>
              ))
            )}
          </div>
        </ScrollArea>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex-1 flex flex-col items-center justify-center p-6 bg-luxury-black z-[100]"
    >
      {!isActive && (
        <button 
          onClick={() => {
            setSelectedChapter(null);
            setIsActive(false);
          }}
          className="absolute top-12 right-6 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 z-50"
        >
          <X size={20} />
        </button>
      )}

      {isActive && (
        <div className="absolute top-12 left-6 right-6 flex justify-center">
          <div className="px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] uppercase tracking-[0.3em] font-bold animate-pulse">
            Psychological Lockdown Active
          </div>
        </div>
      )}

      <div className="text-center mb-8">
        <p className="text-gold text-xs uppercase tracking-[0.4em] mb-2">Currently Mastering</p>
        <h2 className="text-2xl font-serif italic">{selectedChapter}</h2>
      </div>

      {!isActive && (
        <div className="w-full max-w-[200px] mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-[10px] uppercase tracking-widest text-white/40">Set Duration</span>
            <span className="text-xs font-bold text-gold">{duration[0]}m</span>
          </div>
          <Slider 
            value={duration} 
            onValueChange={(val) => setDuration(Array.isArray(val) ? val : [val])} 
            max={120} 
            min={5}
            step={5} 
          />
        </div>
      )}

      <div className="relative w-64 h-64 flex items-center justify-center mb-12">
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle 
            cx="128" cy="128" r="120" 
            fill="none" stroke="currentColor" strokeWidth="2" 
            className="text-white/5"
          />
          <motion.circle 
            cx="128" cy="128" r="120" 
            fill="none" stroke="currentColor" strokeWidth="4" 
            strokeDasharray="753.6"
            animate={{ strokeDashoffset: 753.6 * (1 - timer / (duration[0] * 60)) }}
            className="text-gold"
          />
        </svg>
        <div className="text-center">
          <span className="text-6xl font-display font-bold tracking-tighter">{formatTime(timer)}</span>
          <p className="text-[10px] uppercase tracking-widest text-white/30 mt-2">Focus Remaining</p>
        </div>
      </div>

      <div className="flex gap-4">
        <Button 
          onClick={() => setIsActive(!isActive)}
          className={cn(
            "h-16 px-12 rounded-full font-bold uppercase tracking-widest transition-all",
            isActive ? "bg-white/5 text-white border border-white/10" : "bg-gold text-black shadow-lg shadow-gold/20"
          )}
        >
          {isActive ? 'Pause' : 'Start Focus'}
        </Button>
      </div>

      <p className="absolute bottom-12 text-white/20 text-[10px] uppercase tracking-[0.3em]">Distraction-Free Interface Active</p>
    </motion.div>
  );
}

function ImpactView({ backlogCount, setStep }: { backlogCount: number, setStep: (s: Step) => void }) {
  const [wastedHours, setWastedHours] = useState([10]);
  
  // Simple heuristic for rank impact
  const potentialRank = useMemo(() => {
    const baseRank = 5000;
    const impactPerChapter = 2000;
    const impactPerHour = 500;
    return baseRank + (backlogCount * impactPerChapter) + (wastedHours[0] * impactPerHour);
  }, [backlogCount, wastedHours]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex-1 flex flex-col p-6 pt-12 overflow-y-auto pb-24"
    >
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setStep('home')} className="rounded-full text-white/40">
          <ChevronLeft />
        </Button>
        <h1 className="text-2xl font-serif">Impact <span className="gold-text-gradient italic">Analysis</span></h1>
      </div>

      <div className="space-y-8">
        <Card className="glass-panel border-red-500/20 bg-red-500/5">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="text-red-400" size={24} />
            <h4 className="text-sm font-bold uppercase tracking-widest text-red-400">Critical Risk Assessment</h4>
          </div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-white/70 text-[10px] uppercase tracking-widest mb-1">Potential AIR Impact</p>
              <h3 className="text-5xl font-display font-bold text-white">~{potentialRank.toLocaleString()}</h3>
            </div>
            <div className="text-right">
              <p className="text-red-400 text-[10px] font-bold uppercase tracking-widest mb-1">Status</p>
              <p className="text-xl font-bold text-red-400">CRITICAL</p>
            </div>
          </div>
        </CardContent>
        </Card>

        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-4">
              <label className="text-sm font-medium">Wasted Hours / Week</label>
              <span className="text-gold font-bold">{wastedHours[0]}h</span>
            </div>
            <Slider 
              value={wastedHours} 
              onValueChange={(val) => setWastedHours(Array.isArray(val) ? val : [val])} 
              max={100} 
              step={1} 
              className="py-4"
            />
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs text-white/60">Backlog Chapters</span>
              <span className="text-xs font-bold">{backlogCount}</span>
            </div>
            <Separator className="bg-white/5" />
            <div className="flex justify-between items-center">
              <span className="text-xs text-white/60">Time to Recover</span>
              <span className="text-xs font-bold text-gold">{backlogCount * 6} Hours</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl border border-gold/20 bg-gold/5 italic text-sm text-white/70 leading-relaxed">
          "Every hour wasted today adds approximately 500 ranks to your potential AIR. The competition is moving while you wait."
        </div>
      </div>
    </motion.div>
  );
}

function ParetoView({ setStep }: { setStep: (s: Step) => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex-1 flex flex-col p-6 pt-12 overflow-y-auto pb-24"
    >
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setStep('home')} className="rounded-full text-white/40">
          <ChevronLeft />
        </Button>
        <h1 className="text-2xl font-serif">80/20 <span className="gold-text-gradient italic">Strategy</span></h1>
      </div>

      <div className="space-y-6">
        <div className="p-6 rounded-3xl luxury-gradient border border-gold/20">
          <h3 className="text-xl font-serif mb-4">The Pareto Principle</h3>
          <p className="text-sm text-white/60 leading-relaxed mb-6">
            80% of your JEE marks will come from 20% of the syllabus. Stop trying to finish everything; start mastering what matters.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-gold/10 border border-gold/20">
              <p className="text-[10px] uppercase tracking-widest text-gold mb-1">Focus</p>
              <p className="text-lg font-bold">High Weightage</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-[10px] uppercase tracking-widest text-white/40 mb-1">Ignore</p>
              <p className="text-lg font-bold">Low Yield</p>
            </div>
          </div>
        </div>

        <h3 className="text-sm uppercase tracking-widest text-white/40 mt-8 mb-4">High Yield Chapters</h3>
        <div className="space-y-3">
          <YieldItem subject="Physics" chapters={["Modern Physics", "Heat & Thermo", "Current Electricity"]} />
          <YieldItem subject="Chemistry" chapters={["General Organic Chem", "Chemical Bonding", "Equilibrium"]} />
          <YieldItem subject="Maths" chapters={["Calculus", "Vectors & 3D", "Matrices"]} />
        </div>
      </div>
    </motion.div>
  );
}

function YieldItem({ subject, chapters }: { subject: string, chapters: string[] }) {
  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-bold text-gold uppercase tracking-widest">{subject}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {chapters.map(c => (
          <span key={c} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-white/60">
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}

function RoadmapView({ backlog, setStep }: { backlog: Record<Subject, string[]>, setStep: (s: Step) => void }) {
  const allBacklogs = useMemo(() => {
    return Object.entries(backlog).flatMap(([subject, chapters]) => 
      chapters.map(chapter => ({ subject, chapter }))
    );
  }, [backlog]);

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      className="flex-1 flex flex-col p-6 pt-12 overflow-y-auto pb-24"
    >
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => setStep('home')} className="rounded-full text-white/40">
          <ChevronLeft />
        </Button>
        <h1 className="text-2xl font-serif">Elite <span className="gold-text-gradient italic">Roadmap</span></h1>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-end mb-2">
          <p className="text-xs uppercase tracking-widest text-white/40">Recovery Progress</p>
          <p className="text-xs font-bold text-gold">0 / {allBacklogs.length} Chapters</p>
        </div>
        <Progress value={0} className="h-1 bg-white/5" />
      </div>

      <div className="space-y-4">
        {allBacklogs.length === 0 ? (
          <div className="text-center py-20 opacity-40 italic">No backlogs to map. Add some to begin.</div>
        ) : (
          allBacklogs.map((item, index) => (
            <div key={index} className="relative pl-8 pb-8 last:pb-0">
              {/* Timeline Line */}
              {index !== allBacklogs.length - 1 && (
                <div className="absolute left-[11px] top-6 bottom-0 w-[2px] bg-white/5" />
              )}
              
              {/* Timeline Dot */}
              <div className="absolute left-0 top-1 w-6 h-6 rounded-full border-2 border-gold/30 bg-luxury-black flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-gold" />
              </div>

              <div className="p-4 rounded-2xl glass-panel border-white/5 hover:border-gold/20 transition-all">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-gold/60">{item.subject}</span>
                  <span className="text-[10px] text-white/20 font-mono">STEP {index + 1}</span>
                </div>
                <h4 className="text-sm font-medium mb-3">{item.chapter}</h4>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Clock size={10} className="text-white/30" />
                    <span className="text-[10px] text-white/40">6h Est.</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Target size={10} className="text-white/30" />
                    <span className="text-[10px] text-white/40">High Weightage</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {allBacklogs.length > 0 && (
        <div className="mt-8 p-6 rounded-3xl bg-gold/5 border border-gold/20 text-center">
          <p className="text-xs text-white/60 mb-4 italic">"This roadmap is optimized for maximum rank recovery in minimum time."</p>
          <Button 
            onClick={() => setStep('focus')}
            className="w-full rounded-full bg-gold text-black font-bold uppercase tracking-widest"
          >
            Begin First Mission
          </Button>
        </div>
      )}
    </motion.div>
  );
}
