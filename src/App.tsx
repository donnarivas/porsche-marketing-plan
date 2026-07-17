/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  TrendingUp, 
  Compass, 
  Users, 
  Settings, 
  CheckCircle, 
  MessageSquare, 
  Cpu, 
  Award, 
  Sliders, 
  Plus, 
  Trash, 
  Download, 
  Search, 
  Share2, 
  MapPin, 
  Activity, 
  FileText, 
  ChevronRight, 
  Car, 
  DollarSign, 
  Flame,
  User as UserIcon,
  Zap,
  Sparkles,
  ClipboardList,
  Printer,
  CloudLightning,
  CloudOff,
  CloudRain,
  Cloud
} from 'lucide-react';
import { INITIAL_ACTION_ITEMS, PROSPECT_PERSONAS, PORSCHE_MODELS, SENSORY_ROUTES } from './data';
import { ActionItem, CarModel, ProspectPersona, KPI, BrainstormResponse } from './types';
import { 
  isFirebaseReady, 
  loginWithGoogle, 
  logout, 
  loadAppState, 
  saveAppState, 
  auth, 
  isFirebaseInitialized,
  subscribeToAuthChanges
} from './lib/firebase';
import { User as FirebaseUser } from 'firebase/auth';

export default function App() {
  // Firebase Authentication & Sync state
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);

  // Navigation & Interactive Tabs
  const [activeTab, setActiveTab] = useState<'roadmap' | 'journey' | 'calculator' | 'copilot' | 'executive'>(() => {
    try {
      const saved = localStorage.getItem('porsche_activeTab');
      return (saved as any) || 'roadmap';
    } catch {
      return 'roadmap';
    }
  });
  
  // Roadmap & Checklists State
  const [selectedPhase, setSelectedPhase] = useState<'30' | '60' | '90'>(() => {
    try {
      const saved = localStorage.getItem('porsche_selectedPhase');
      return (saved as any) || '30';
    } catch {
      return '30';
    }
  });

  const [actionItems, setActionItems] = useState<ActionItem[]>(() => {
    try {
      const saved = localStorage.getItem('porsche_actionItems');
      return saved ? JSON.parse(saved) : INITIAL_ACTION_ITEMS;
    } catch {
      return INITIAL_ACTION_ITEMS;
    }
  });

  const [newActionText, setNewActionText] = useState('');
  const [newActionCategory, setNewActionCategory] = useState<'Evangelize' | 'Bespoke Journey' | 'Demonstration' | 'Community' | 'Mastery' | 'Systems'>('Evangelize');

  // Journey Designer State
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>(() => {
    try {
      return localStorage.getItem('porsche_selectedPersonaId') || 'per-1';
    } catch {
      return 'per-1';
    }
  });

  const [selectedCarId, setSelectedCarId] = useState<string>(() => {
    try {
      return localStorage.getItem('porsche_selectedCarId') || 'car-1';
    } catch {
      return 'car-1';
    }
  });

  const [selectedRouteId, setSelectedRouteId] = useState<string>(() => {
    try {
      return localStorage.getItem('porsche_selectedRouteId') || 'route-1';
    } catch {
      return 'route-1';
    }
  });

  // Interactive Pipeline Calculator Sliders
  const [monthlyOutreach, setMonthlyOutreach] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('porsche_sliders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.monthlyOutreach === 'number') return parsed.monthlyOutreach;
      }
    } catch {}
    return 200;
  });

  const [outreachToLeadRate, setOutreachToLeadRate] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('porsche_sliders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.outreachToLeadRate === 'number') return parsed.outreachToLeadRate;
      }
    } catch {}
    return 15;
  });

  const [leadToTestDriveRate, setLeadToTestDriveRate] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('porsche_sliders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.leadToTestDriveRate === 'number') return parsed.leadToTestDriveRate;
      }
    } catch {}
    return 40;
  });

  const [testDriveToCloseRate, setTestDriveToCloseRate] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('porsche_sliders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.testDriveToCloseRate === 'number') return parsed.testDriveToCloseRate;
      }
    } catch {}
    return 25;
  });

  const [avgPrice, setAvgPrice] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('porsche_sliders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.avgPrice === 'number') return parsed.avgPrice;
      }
    } catch {}
    return 165000;
  });

  const [commissionRate, setCommissionRate] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('porsche_sliders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.commissionRate === 'number') return parsed.commissionRate;
      }
    } catch {}
    return 1.0101;
  });

  // AI Strategy Co-Pilot State
  const [customNiche, setCustomNiche] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('porsche_ai_inputs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.customNiche === 'string') return parsed.customNiche;
      }
    } catch {}
    return '';
  });

  const [customVehicle, setCustomVehicle] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('porsche_ai_inputs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.customVehicle === 'string') return parsed.customVehicle;
      }
    } catch {}
    return 'Porsche 911 GT3 RS';
  });

  const [customFocus, setCustomFocus] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('porsche_ai_inputs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.customFocus === 'string') return parsed.customFocus;
      }
    } catch {}
    return 'Exclusive Motorsport Heritage Storytelling';
  });

  const [customTimelineDay, setCustomTimelineDay] = useState<'30' | '60' | '90'>(() => {
    try {
      const saved = localStorage.getItem('porsche_ai_inputs');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.customTimelineDay === '30' || parsed.customTimelineDay === '60' || parsed.customTimelineDay === '90') {
          return parsed.customTimelineDay;
        }
      }
    } catch {}
    return '30';
  });

  const [generatedStrategy, setGeneratedStrategy] = useState<BrainstormResponse | null>(() => {
    try {
      const saved = localStorage.getItem('porsche_generatedStrategy');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [generating, setGenerating] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Sync Roadmap states
  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_activeTab', activeTab);
    } catch (e) {
      console.error(e);
    }
  }, [activeTab]);

  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_selectedPhase', selectedPhase);
    } catch (e) {
      console.error(e);
    }
  }, [selectedPhase]);

  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_actionItems', JSON.stringify(actionItems));
    } catch (e) {
      console.error(e);
    }
  }, [actionItems]);

  // Sync Journey states
  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_selectedPersonaId', selectedPersonaId);
    } catch (e) {
      console.error(e);
    }
  }, [selectedPersonaId]);

  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_selectedCarId', selectedCarId);
    } catch (e) {
      console.error(e);
    }
  }, [selectedCarId]);

  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_selectedRouteId', selectedRouteId);
    } catch (e) {
      console.error(e);
    }
  }, [selectedRouteId]);

  // Sync Sliders state
  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_sliders', JSON.stringify({
        monthlyOutreach,
        outreachToLeadRate,
        leadToTestDriveRate,
        testDriveToCloseRate,
        avgPrice,
        commissionRate
      }));
    } catch (e) {
      console.error(e);
    }
  }, [monthlyOutreach, outreachToLeadRate, leadToTestDriveRate, testDriveToCloseRate, avgPrice, commissionRate]);

  // Sync AI inputs state
  React.useEffect(() => {
    try {
      localStorage.setItem('porsche_ai_inputs', JSON.stringify({
        customNiche,
        customVehicle,
        customFocus,
        customTimelineDay
      }));
    } catch (e) {
      console.error(e);
    }
  }, [customNiche, customVehicle, customFocus, customTimelineDay]);

  // Sync AI strategy output state
  React.useEffect(() => {
    try {
      if (generatedStrategy) {
        localStorage.setItem('porsche_generatedStrategy', JSON.stringify(generatedStrategy));
      } else {
        localStorage.removeItem('porsche_generatedStrategy');
      }
    } catch (e) {
      console.error(e);
    }
  }, [generatedStrategy]);

  // Firebase Authentication listener
  React.useEffect(() => {
    if (!isFirebaseReady()) {
      setAuthLoading(false);
      return;
    }
    const unsubscribe = subscribeToAuthChanges((user) => {
      setCurrentUser(user);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Fetch state from Firestore on successful login
  React.useEffect(() => {
    if (currentUser) {
      const loadSync = async () => {
        setSyncing(true);
        try {
          const cloudState = await loadAppState(currentUser.uid);
          if (cloudState) {
            if (cloudState.activeTab) setActiveTab(cloudState.activeTab as any);
            if (cloudState.selectedPhase) setSelectedPhase(cloudState.selectedPhase as any);
            if (cloudState.actionItemsJson) {
              try {
                setActionItems(JSON.parse(cloudState.actionItemsJson));
              } catch (e) {
                console.error("Failed to parse actionItemsJson", e);
              }
            }
            if (cloudState.selectedPersonaId) setSelectedPersonaId(cloudState.selectedPersonaId);
            if (cloudState.selectedCarId) setSelectedCarId(cloudState.selectedCarId);
            if (cloudState.selectedRouteId) setSelectedRouteId(cloudState.selectedRouteId);
            if (cloudState.slidersJson) {
              try {
                const parsed = JSON.parse(cloudState.slidersJson);
                if (typeof parsed.monthlyOutreach === 'number') setMonthlyOutreach(parsed.monthlyOutreach);
                if (typeof parsed.outreachToLeadRate === 'number') setOutreachToLeadRate(parsed.outreachToLeadRate);
                if (typeof parsed.leadToTestDriveRate === 'number') setLeadToTestDriveRate(parsed.leadToTestDriveRate);
                if (typeof parsed.testDriveToCloseRate === 'number') setTestDriveToCloseRate(parsed.testDriveToCloseRate);
                if (typeof parsed.avgPrice === 'number') setAvgPrice(parsed.avgPrice);
                if (typeof parsed.commissionRate === 'number') setCommissionRate(parsed.commissionRate);
              } catch (e) {
                console.error("Failed to parse slidersJson", e);
              }
            }
            if (cloudState.aiInputsJson) {
              try {
                const parsed = JSON.parse(cloudState.aiInputsJson);
                if (parsed.customNiche) setCustomNiche(parsed.customNiche);
                if (parsed.customVehicle) setCustomVehicle(parsed.customVehicle);
                if (parsed.customFocus) setCustomFocus(parsed.customFocus);
                if (parsed.customTimelineDay) setCustomTimelineDay(parsed.customTimelineDay);
              } catch (e) {
                console.error("Failed to parse aiInputsJson", e);
              }
            }
            if (cloudState.generatedStrategyJson) {
              try {
                setGeneratedStrategy(JSON.parse(cloudState.generatedStrategyJson));
              } catch (e) {
                console.error("Failed to parse generatedStrategyJson", e);
              }
            }
          }
        } catch (e) {
          console.error("Error downloading cloud state", e);
        } finally {
          setSyncing(false);
        }
      };
      loadSync();
    }
  }, [currentUser]);

  // Autosave to Firestore on state changes
  React.useEffect(() => {
    if (!currentUser) return;
    const saveTimer = setTimeout(async () => {
      setSyncing(true);
      try {
        await saveAppState(currentUser.uid, {
          activeTab,
          selectedPhase,
          actionItemsJson: JSON.stringify(actionItems),
          selectedPersonaId,
          selectedCarId,
          selectedRouteId,
          slidersJson: JSON.stringify({
            monthlyOutreach,
            outreachToLeadRate,
            leadToTestDriveRate,
            testDriveToCloseRate,
            avgPrice,
            commissionRate
          }),
          aiInputsJson: JSON.stringify({
            customNiche,
            customVehicle,
            customFocus,
            customTimelineDay
          }),
          generatedStrategyJson: JSON.stringify(generatedStrategy)
        });
      } catch (e) {
        console.error("Error autosaving to cloud", e);
      } finally {
        setSyncing(false);
      }
    }, 2000);
    return () => clearTimeout(saveTimer);
  }, [
    currentUser,
    activeTab,
    selectedPhase,
    actionItems,
    selectedPersonaId,
    selectedCarId,
    selectedRouteId,
    monthlyOutreach,
    outreachToLeadRate,
    leadToTestDriveRate,
    testDriveToCloseRate,
    avgPrice,
    commissionRate,
    customNiche,
    customVehicle,
    customFocus,
    customTimelineDay,
    generatedStrategy
  ]);

  // Active items for the selected phase
  const activePhaseItems = actionItems.filter(item => item.timeline === selectedPhase);

  // Toggle completion of action items
  const handleToggleItem = (id: string) => {
    setActionItems(prev => prev.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ));
  };

  // Add custom action item
  const handleAddActionItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionText.trim()) return;

    const newItem: ActionItem = {
      id: `custom-${Date.now()}`,
      text: newActionText.trim(),
      completed: false,
      category: newActionCategory,
      timeline: selectedPhase,
      custom: true
    };

    setActionItems(prev => [...prev, newItem]);
    setNewActionText('');
  };

  // Delete custom action item
  const handleDeleteItem = (id: string) => {
    setActionItems(prev => prev.filter(item => item.id !== id));
  };

  // Reset default checklists
  const handleResetChecklist = () => {
    if (confirm("Reset action items back to default? All custom items will be cleared.")) {
      setActionItems(INITIAL_ACTION_ITEMS);
    }
  };

  // API Client-side fetch helper
  const handleGenerateStrategy = async () => {
    setGenerating(true);
    setAiError(null);
    try {
      const response = await fetch('/api/generate-strategy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          niche: customNiche,
          vehicle: customVehicle,
          focus: customFocus,
          timelineDay: `Day ${customTimelineDay === '30' ? '1-30' : customTimelineDay === '60' ? '31-60' : '61-90'}`
        })
      });

      if (!response.ok) {
        throw new Error('Server returned an error. Please ensure the server is fully running.');
      }

      const data = await response.json();
      setGeneratedStrategy(data);
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || 'Failed to communicate with the Porsche Strategist backend.');
    } finally {
      setGenerating(false);
    }
  };

  // Automatically inject AI generated tactics into active checklist
  const handleAddAITacticalGoals = () => {
    if (!generatedStrategy) return;

    const newItems: ActionItem[] = generatedStrategy.tactics.map((tactic, idx) => ({
      id: `ai-${Date.now()}-${idx}`,
      text: `[AI Goal] ${tactic.title}: ${tactic.description} (Target: ${tactic.metric})`,
      completed: false,
      category: 'Bespoke Journey',
      timeline: customTimelineDay,
      custom: true
    }));

    setActionItems(prev => [...prev, ...newItems]);
    alert(`Successfully added ${newItems.length} custom tactical action items to your Day ${customTimelineDay === '30' ? '1-30' : customTimelineDay === '60' ? '31-60' : '61-90'} roadmap!`);
  };

  // Interactive Pipeline Calculations
  const leadsGenerated = Math.round(monthlyOutreach * (outreachToLeadRate / 100));
  const testDrivesBooked = Math.round(leadsGenerated * (leadToTestDriveRate / 100));
  const deliveriesCompleted = Math.round(testDrivesBooked * (testDriveToCloseRate / 100));
  const totalSalesVolume = deliveriesCompleted * avgPrice;
  const projectedEarnings = Math.round(totalSalesVolume * (commissionRate / 100));

  // Cumulative projection helper
  const getProjections = (months: number) => {
    const outreach = monthlyOutreach * months;
    const leads = Math.round(outreach * (outreachToLeadRate / 100));
    const drives = Math.round(leads * (leadToTestDriveRate / 100));
    const sales = Math.round(drives * (testDriveToCloseRate / 100));
    const volume = sales * avgPrice;
    const earnings = Math.round(volume * (commissionRate / 100));
    return { outreach, leads, drives, sales, volume, earnings };
  };

  const m1 = getProjections(1);
  const m2 = getProjections(2);
  const m3 = getProjections(3);

  // Selected details for Customer Journey Designer
  const selectedPersona = PROSPECT_PERSONAS.find(p => p.id === selectedPersonaId) || PROSPECT_PERSONAS[0];
  const selectedCar = PORSCHE_MODELS.find(c => c.id === selectedCarId) || PORSCHE_MODELS[0];
  const selectedRoute = SENSORY_ROUTES.find(r => r.id === selectedRouteId) || SENSORY_ROUTES[0];

  return (
    <div className="min-h-screen bg-[#F9F7F2] text-[#1D1D1B] flex flex-col font-sans selection:bg-[#1D1D1B] selection:text-[#F9F7F2]">
      {/* Top Luxury Banner */}
      <header className="border-b border-[#1D1D1B] bg-[#F9F7F2] sticky top-0 z-50 px-4 py-4 sm:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          {/* Custom Sleek Shield Emblem styling */}
          <div className="w-20 h-24 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 100 120" className="w-20 h-24 drop-shadow-md select-none" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                {/* Gold Metallic Gradient */}
                <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#9a7424" />
                  <stop offset="25%" stopColor="#f4d068" />
                  <stop offset="50%" stopColor="#fff6bd" />
                  <stop offset="75%" stopColor="#e5ba45" />
                  <stop offset="100%" stopColor="#7a5813" />
                </linearGradient>

                {/* Premium Red Gradient for Textured Look */}
                <linearGradient id="red-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#9e1b1b" />
                  <stop offset="50%" stopColor="#d32f2f" />
                  <stop offset="100%" stopColor="#7b1111" />
                </linearGradient>

                {/* Black Enamel Gradient */}
                <linearGradient id="black-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0a0a0a" />
                  <stop offset="50%" stopColor="#252525" />
                  <stop offset="100%" stopColor="#000000" />
                </linearGradient>

                {/* Granular Knurling Pattern for authentic gold background */}
                <pattern id="gold-pebbling" width="1.5" height="1.5" patternUnits="userSpaceOnUse">
                  <rect width="1.5" height="1.5" fill="#d0ab47" />
                  <circle cx="0.4" cy="0.4" r="0.35" fill="#ffeaa7" opacity="0.8" />
                  <circle cx="1.1" cy="1.1" r="0.3" fill="#8e6a17" opacity="0.6" />
                </pattern>

                {/* Clipping Paths for perfect boundary fit */}
                <clipPath id="shield-clip">
                  <path d="M50 8 C72 8 81 17 81 45 C81 72 65 91 50 105 C35 91 19 72 19 45 C19 17 28 8 50 8 Z" />
                </clipPath>
                
                <clipPath id="top-right-clip">
                  <rect x="50" y="8" width="31" height="47" />
                </clipPath>

                <clipPath id="bottom-left-clip">
                  <rect x="19" y="55" width="31" height="50" />
                </clipPath>

                {/* Arch Path for Arched PORSCHE Text */}
                <path id="porsche-arch" d="M 23 18.5 C 36 12.5, 64 12.5, 77 18.5" fill="none" />
              </defs>

              {/* 1. Base Outer Gold Shield */}
              <path d="M50 5 C75 5 85 15 85 45 C85 75 68 95 50 110 C32 95 15 75 15 45 C15 15 25 5 50 5 Z" fill="url(#gold-grad)" stroke="#1d1d1b" strokeWidth="2.5" strokeLinejoin="round" />
              
              {/* 2. Inner Shield with Granular Pebbled Gold Background */}
              <path d="M50 8 C72 8 81 17 81 45 C81 72 65 91 50 105 C35 91 19 72 19 45 C19 17 28 8 50 8 Z" fill="url(#gold-grad)" />
              <path d="M50 8 C72 8 81 17 81 45 C81 72 65 91 50 105 C35 91 19 72 19 45 C19 17 28 8 50 8 Z" fill="url(#gold-pebbling)" opacity="0.55" />

              {/* 3. Outer Boundary Stroke */}
              <path d="M50 8 C72 8 81 17 81 45 C81 72 65 91 50 105 C35 91 19 72 19 45 C19 17 28 8 50 8 Z" stroke="#1d1d1b" strokeWidth="1.2" fill="none" />

              {/* 4. Cross Dividers (Black Lines separating the quadrants) */}
              <path d="M50 8 L50 105" stroke="#1d1d1b" strokeWidth="1.5" />
              <path d="M19 55 L81 55" stroke="#1d1d1b" strokeWidth="1.5" />

              {/* 5. TOP-RIGHT QUADRANT: Horizontal Stripes (Black, Red, Black, Red, Black, Red) */}
              <g clipPath="url(#shield-clip)">
                <g clipPath="url(#top-right-clip)">
                  <rect x="50" y="8" width="32" height="7.8" fill="url(#black-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="50" y="15.8" width="32" height="7.8" fill="url(#red-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="50" y="23.6" width="32" height="7.8" fill="url(#black-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="50" y="31.4" width="32" height="7.8" fill="url(#red-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="50" y="39.2" width="32" height="7.8" fill="url(#black-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="50" y="47.0" width="32" height="8.0" fill="url(#red-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                </g>
              </g>

              {/* 6. BOTTOM-LEFT QUADRANT: Horizontal Stripes (Black, Red, Black, Red, Black, Red) */}
              <g clipPath="url(#shield-clip)">
                <g clipPath="url(#bottom-left-clip)">
                  <rect x="18" y="55" width="32" height="8.3" fill="url(#black-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="18" y="63.3" width="32" height="8.3" fill="url(#red-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="18" y="71.6" width="32" height="8.3" fill="url(#black-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="18" y="79.9" width="32" height="8.3" fill="url(#red-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="18" y="88.2" width="32" height="8.3" fill="url(#black-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                  <rect x="18" y="96.5" width="32" height="9.5" fill="url(#red-grad)" stroke="#1d1d1b" strokeWidth="0.5" />
                </g>
              </g>

              {/* 7. TOP-LEFT QUADRANT: 3 Beautiful Black Stag Horns on granular gold background */}
              <g fill="#1d1d1b">
                <path d="M46 29 C40 28, 32 29, 25 34 C25.5 32.5, 27 31, 29.5 30 C28.5 27, 27.5 25, 29 25 C30.5 25, 31 27, 31.5 29.5 C34 29.2, 36.5 29.2, 38 29.2 C37 26.2, 36 24.2, 37.5 24.2 C39 24.2, 39.5 26.2, 40 29.2 C42 29.2, 44 29.2, 46 29.2 Z" />
                <path d="M46 38 C39 37, 30 38, 23 43 C23.5 41.5, 25 40, 27.5 39 C26.5 36, 25.5 34, 27 34 C28.5 34, 29 36, 29.5 38.5 C32 38.2, 34.5 38.2, 36 38.2 C35 35.2, 34 33.2, 35.5 33.2 C37 33.2, 37.5 35.2, 38 38.2 C41 38.2, 43 38.2, 46 38.2 Z" />
                <path d="M46 47 C38 46, 29 47, 22 52 C22.5 50.5, 24 49, 26.5 48 C25.5 45, 24.5 43, 26 43 C27.5 43, 28 45, 28.5 47.5 C31 47.2, 33.5 47.2, 35 47.2 C34 44.2, 33 42.2, 34.5 42.2 C36 42.2, 36.5 44.2, 37 47.2 C40 47.2, 42 47.2, 46 47.2 Z" />
              </g>

              {/* 8. BOTTOM-RIGHT QUADRANT: 3 Beautiful Black Stag Horns on granular gold background */}
              <g fill="#1d1d1b">
                <path d="M54 60 C61 59, 70 60, 77 65 C76.5 63.5, 75 62, 72.5 61 C73.5 58, 74.5 56, 73 56 C71.5 56, 71 58, 70.5 60.5 C68 60.2, 65.5 60.2, 64 60.2 C65 57.2, 66 55.2, 64.5 55.2 C63 55.2, 62.5 57.2, 62 60.2 C59 60.2, 57 60.2, 54 60.2 Z" />
                <path d="M54 69 C61 68, 69 69, 76 74 C75.5 72.5, 74 71, 71.5 70 C72.5 67, 73.5 65, 72 65 C70.5 65, 70 67, 69.5 69.5 C67 69.2, 64.5 69.2, 63 69.2 C64 66.2, 65 64.2, 63.5 64.2 C62 64.2, 61.5 66.2, 61 69.2 C58 69.2, 56 69.2, 54 69.2 Z" />
                <path d="M54 78 C60 77, 67 78, 73 83 C72.5 81.5, 71 80, 68.5 79 C69.5 76, 70.5 74, 69 74 C67.5 74, 67 76, 66.5 78.5 C64 78.2, 61.5 78.2, 60 78.2 C61 75.2, 62 73.2, 60.5 73.2 C59 73.2, 58.5 75.2, 58 78.2 C56 78.2, 55 78.2, 54 78.2 Z" />
              </g>

              {/* 9. Center Shield (Stuttgart Horse Coat of Arms - Horse removed) */}
              <path d="M50 36 C64 36 70 42 70 56 C70 70 62 80 50 88 C38 80 30 70 30 56 C30 42 36 36 50 36 Z" fill="url(#gold-grad)" stroke="#1d1d1b" strokeWidth="1.5" />
              
              {/* STUTTGART Text beautifully centered inside the Center Shield */}
              <text x="50" y="62.5" fill="#1d1d1b" fontSize="4.8" fontFamily="'Space Grotesk', 'Inter', sans-serif" fontWeight="900" textAnchor="middle" letterSpacing="0.4">STUTTGART</text>

              {/* 10. Arched Gold "PORSCHE" Text Banner at the top */}
              <path d="M22 17 C35 12 65 12 78 17" stroke="#1d1d1b" strokeWidth="5" strokeLinecap="round" />
              <path d="M22 17 C35 12 65 12 78 17" stroke="url(#gold-grad)" strokeWidth="3.2" strokeLinecap="round" />
              
              {/* Render arched text with the path */}
              <text fill="#1d1d1b" fontSize="5.2" fontFamily="'Space Grotesk', 'Inter', sans-serif" fontWeight="900" letterSpacing="1.2">
                <textPath href="#porsche-arch" startOffset="50%" textAnchor="middle">PORSCHE</textPath>
              </text>
            </svg>
          </div>
          <div>
            <h1 className="text-xs font-semibold uppercase tracking-widest text-[#1D1D1B]/60 font-sans">Porsche Riverside</h1>
            <p className="text-xl font-display font-bold italic text-[#1D1D1B]">Ambassador Strategic Roadmap</p>
          </div>
        </div>

        {/* Center Console Tab Selector */}
        <nav className="flex bg-[#EBE9E2] p-1 rounded-none border border-[#1D1D1B] text-xs font-semibold">
          <button 
            id="tab-btn-roadmap"
            onClick={() => setActiveTab('roadmap')}
            className={`px-3 py-1.5 rounded-none transition-all duration-300 ${activeTab === 'roadmap' ? 'bg-[#1D1D1B] text-white shadow-sm' : 'text-[#1D1D1B]/70 hover:text-[#1D1D1B] hover:bg-[#EBE9E2]/50'}`}
          >
            Strategic Roadmap
          </button>
          <button 
            id="tab-btn-journey"
            onClick={() => setActiveTab('journey')}
            className={`px-3 py-1.5 rounded-none transition-all duration-300 ${activeTab === 'journey' ? 'bg-[#1D1D1B] text-white shadow-sm' : 'text-[#1D1D1B]/70 hover:text-[#1D1D1B] hover:bg-[#EBE9E2]/50'}`}
          >
            Bespoke Journey Planner
          </button>
          <button 
            id="tab-btn-calculator"
            onClick={() => setActiveTab('calculator')}
            className={`px-3 py-1.5 rounded-none transition-all duration-300 ${activeTab === 'calculator' ? 'bg-[#1D1D1B] text-white shadow-sm' : 'text-[#1D1D1B]/70 hover:text-[#1D1D1B] hover:bg-[#EBE9E2]/50'}`}
          >
            Metrics & Calculator
          </button>
          <button 
            id="tab-btn-copilot"
            onClick={() => setActiveTab('copilot')}
            className={`px-3 py-1.5 rounded-none transition-all duration-300 ${activeTab === 'copilot' ? 'bg-[#1D1D1B] text-white shadow-sm' : 'text-[#1D1D1B]/70 hover:text-[#1D1D1B] hover:bg-[#EBE9E2]/50'}`}
          >
            AI Strategy Co-Pilot
          </button>
          <button 
            id="tab-btn-executive"
            onClick={() => setActiveTab('executive')}
            className={`px-3 py-1.5 rounded-none transition-all duration-300 ${activeTab === 'executive' ? 'bg-[#1D1D1B] text-white shadow-sm' : 'text-[#1D1D1B]/70 hover:text-[#1D1D1B] hover:bg-[#EBE9E2]/50'}`}
          >
            Executive Summary
          </button>
        </nav>
      </header>

      {/* Dynamic Sync Status Ribbon */}
      <div className="bg-[#1D1D1B] text-[#F9F7F2]/90 px-4 py-2 text-xs flex justify-between items-center border-b border-[#1D1D1B] font-mono select-none">
        <div className="flex items-center gap-2">
          {!isFirebaseInitialized ? (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>Offline Auto-Save Mode (Active)</span>
            </>
          ) : authLoading ? (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-[#F9F7F2]/40 animate-pulse" />
              <span>Checking Cloud Status...</span>
            </>
          ) : currentUser ? (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Cloud Syncing Active • {currentUser.email}</span>
              {syncing && <span className="text-[10px] text-emerald-400 font-sans italic ml-1">(Saving...)</span>}
            </>
          ) : (
            <>
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span>Cloud Storage Available • Sign in to sync your custom roadmap</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isFirebaseInitialized && !authLoading && (
            currentUser ? (
              <button 
                onClick={logout}
                className="bg-transparent hover:text-white transition-colors underline cursor-pointer text-[10px] uppercase tracking-wider font-bold"
              >
                Sign Out
              </button>
            ) : (
              <button 
                onClick={loginWithGoogle}
                className="bg-[#F9F7F2] text-[#1D1D1B] px-3 py-0.5 font-bold hover:bg-[#F9F7F2]/90 transition-colors uppercase text-[10px] tracking-wider"
              >
                Sign In with Google
              </button>
            )
          )}
        </div>
      </div>

      {/* Main Container */}
      <main className="flex-grow p-4 sm:p-8 max-w-7xl mx-auto w-full">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: ROADMAP & TACTICAL CHECKLISTS */}
          {activeTab === 'roadmap' && (
            <motion.div 
              key="roadmap"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Introduction Card */}
              <div className="bg-[#EBE9E2] p-6 rounded-none border border-[#1D1D1B] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-[#1D1D1B] text-[#F9F7F2] rounded-none text-[10px] font-sans font-bold uppercase tracking-widest">Strategic Mission</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-display italic text-[#1D1D1B]">Driving Brand Awareness & Metric Optimization</h2>
                  <p className="text-sm text-[#1D1D1B]/80 max-w-3xl leading-relaxed">
                    This interactive roadmap integrates high-touch heritage storytelling, structured CRM metrics, custom-designed canyon test drives, and elite VIP events to expand Porsche Riverside's brand equity and accelerate direct lead velocity.
                  </p>
                </div>

                <div className="flex gap-3 self-stretch md:self-auto">
                  <button 
                    onClick={handleResetChecklist}
                    className="px-3 py-2 border border-[#1D1D1B] hover:bg-[#1D1D1B] hover:text-[#F9F7F2] bg-[#F9F7F2] text-[#1D1D1B] text-xs font-mono rounded-none transition-all duration-300 flex items-center justify-center gap-2 flex-grow sm:flex-grow-0"
                  >
                    Reset Defaults
                  </button>
                  <button 
                    onClick={() => setActiveTab('executive')}
                    className="px-4 py-2 bg-[#1D1D1B] hover:bg-[#1D1D1B]/90 text-[#F9F7F2] text-xs font-semibold rounded-none transition-all duration-300 flex items-center justify-center gap-2 flex-grow sm:flex-grow-0"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Executive Brief
                  </button>
                </div>
              </div>

              {/* Progress Gauges & Highlights Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    phase: '30',
                    label: 'Audit & Alignment',
                    sub: 'Day 1–30: Brand Foundations',
                    desc: 'Dormant CRM audit, Porsche certification, classic story mapping.',
                    color: 'bg-white',
                    badge: 'bg-[#EBE9E2] text-[#1D1D1B] border-[#1D1D1B]'
                  },
                  {
                    phase: '60',
                    label: 'Launch & Amplify',
                    sub: 'Day 31–60: Bespoke Cultivation',
                    desc: 'Sensory test routes, micro-events planning, and referral channels.',
                    color: 'bg-white',
                    badge: 'bg-[#1D1D1B] text-[#F9F7F2] border-[#1D1D1B]'
                  },
                  {
                    phase: '90',
                    label: 'Scale & Refine',
                    sub: 'Day 61–90: Scale & Closing',
                    desc: 'Elite Owner Circle launch, track-day drives, and close velocity optimization.',
                    color: 'bg-white',
                    badge: 'bg-[#1D1D1B] text-white border-transparent'
                  }
                ].map((item) => {
                  const itemsInPhase = actionItems.filter(i => i.timeline === item.phase);
                  const completedInPhase = itemsInPhase.filter(i => i.completed).length;
                  const pct = itemsInPhase.length ? Math.round((completedInPhase / itemsInPhase.length) * 100) : 0;
                  const isSelected = selectedPhase === item.phase;
                  
                  return (
                    <div 
                      key={item.phase}
                      onClick={() => setSelectedPhase(item.phase as any)}
                      className={`cursor-pointer ${item.color} p-5 rounded-none border border-[#1D1D1B] transition-all relative overflow-hidden group ${isSelected ? 'ring-2 ring-[#1D1D1B] bg-[#EBE9E2]/30 border-l-4' : 'hover:bg-[#EBE9E2]/10 hover:translate-y-[-2px]'}`}
                    >
                      {item.phase === '60' && (
                        <div className="absolute top-0 right-0 px-2 bg-black text-[#F9F7F2] text-[9px] font-bold uppercase py-0.5 rounded-none">
                          Execution Phase
                        </div>
                      )}
                      
                      <div className="flex justify-between items-baseline mb-4">
                        <span className="text-5xl font-display font-bold text-[#1D1D1B]">{item.phase}</span>
                        <span className="font-mono text-xs font-semibold text-[#1D1D1B]/70">{pct}% Complete</span>
                      </div>
                      <h3 className="text-base font-sans font-extrabold uppercase tracking-tighter text-[#1D1D1B] mb-0.5">{item.label}</h3>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-[#1D1D1B]/50 mb-2">{item.sub}</p>
                      <p className="text-xs text-[#1D1D1B]/80 leading-relaxed mb-4">{item.desc}</p>
                      
                      {/* Bar indicator */}
                      <div className="w-full h-1.5 bg-[#EBE9E2] rounded-none overflow-hidden">
                        <div 
                          className="h-full bg-[#1D1D1B] rounded-none transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Dynamic Task Management Section */}
              <div className="bg-white rounded-none border border-[#1D1D1B] overflow-hidden">
                <div className="p-5 border-b border-[#1D1D1B] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#EBE9E2]">
                  <div className="space-y-1">
                    <span className="text-xs font-mono text-[#1D1D1B]/60 uppercase tracking-widest font-semibold">Active Checklist</span>
                    <h3 className="text-base font-bold font-display italic text-[#1D1D1B]">
                      Day {selectedPhase === '30' ? '1-30' : selectedPhase === '60' ? '31-60' : '61-90'} Specific Action Items
                    </h3>
                  </div>

                  {/* Add action item mini-form */}
                  <form onSubmit={handleAddActionItem} className="flex gap-2 w-full sm:w-auto">
                    <select 
                      value={newActionCategory}
                      onChange={(e: any) => setNewActionCategory(e.target.value)}
                      className="bg-white border border-[#1D1D1B] rounded-none px-2.5 py-1 text-xs font-sans text-[#1D1D1B] focus:outline-none focus:border-black"
                    >
                      <option value="Evangelize">Evangelize</option>
                      <option value="Bespoke Journey">Journey</option>
                      <option value="Demonstration">Demonstration</option>
                      <option value="Community">Community</option>
                      <option value="Mastery">Mastery</option>
                      <option value="Systems">Systems</option>
                    </select>
                    <input 
                      type="text" 
                      placeholder="Add custom task..."
                      value={newActionText}
                      onChange={(e) => setNewActionText(e.target.value)}
                      className="bg-white border border-[#1D1D1B] rounded-none px-3 py-1 text-xs text-[#1D1D1B] focus:outline-none focus:border-black flex-grow max-w-xs"
                    />
                    <button 
                      type="submit"
                      className="bg-[#1D1D1B] hover:bg-black text-[#F9F7F2] rounded-none p-1 px-2.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>
                </div>

                <div className="divide-y divide-[#1D1D1B]/10">
                  {activePhaseItems.length === 0 ? (
                    <div className="p-8 text-center text-[#1D1D1B]/50 text-sm">
                      No tasks created for this phase yet. Add some custom tasks using the panel above!
                    </div>
                  ) : (
                    activePhaseItems.map((item) => (
                      <div 
                        key={item.id}
                        className={`p-4 flex items-start gap-4 transition-colors ${item.completed ? 'bg-[#EBE9E2]/20' : 'hover:bg-[#EBE9E2]/10'}`}
                      >
                        <input 
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => handleToggleItem(item.id)}
                          className="mt-1 w-4 h-4 rounded-none border-[#1D1D1B] text-[#1D1D1B] focus:ring-[#1D1D1B] cursor-pointer accent-black"
                        />
                        
                        <div className="flex-grow space-y-1">
                          <span className={`inline-block px-1.5 py-0.5 rounded-none text-[9px] font-sans font-bold tracking-wider uppercase border ${
                            item.category === 'Evangelize' ? 'bg-[#EBE9E2] text-[#1D1D1B] border-[#1D1D1B]/40' :
                            item.category === 'Bespoke Journey' ? 'bg-[#1D1D1B] text-[#F9F7F2] border-transparent' :
                            item.category === 'Demonstration' ? 'bg-[#F9F7F2] text-[#1D1D1B] border-[#1D1D1B]/40' :
                            item.category === 'Community' ? 'bg-[#EBE9E2] text-[#1D1D1B] border-transparent' :
                            item.category === 'Mastery' ? 'bg-[#1D1D1B] text-[#EBE9E2] border-transparent' :
                            'bg-white text-[#1D1D1B]/50 border-[#1D1D1B]/20'
                          }`}>
                            {item.category}
                          </span>
                          <p className={`text-sm leading-relaxed ${item.completed ? 'text-[#1D1D1B]/40 line-through' : 'text-[#1D1D1B]'}`}>
                            {item.text}
                          </p>
                        </div>

                        {item.custom && (
                          <button 
                            onClick={() => handleDeleteItem(item.id)}
                            className="text-[#1D1D1B]/40 hover:text-black p-1 transition-colors self-center"
                            title="Delete custom task"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* JD Responsibilities Alignment Footer */}
              <div className="p-5 bg-[#EBE9E2]/50 rounded-none border border-[#1D1D1B] grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="space-y-1">
                  <h4 className="text-xs font-mono font-bold text-[#1D1D1B] uppercase tracking-wider">Evangelize & Master</h4>
                  <p className="text-xs text-[#1D1D1B]/70 leading-relaxed">
                    Strategies focus heavily on Porsche motorsport legacy and factory certified configurations to educate and inspire.
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-mono font-bold text-[#1D1D1B] uppercase tracking-wider">Bespoke Consultations</h4>
                  <p className="text-xs text-[#1D1D1B]/70 leading-relaxed">
                    Designed to map the exact emotional trigger, lifestyle niche, and customized paint-to-sample configurations of high-net-worth clients.
                  </p>
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-mono font-bold text-[#1D1D1B] uppercase tracking-wider">Community Integration</h4>
                  <p className="text-xs text-[#1D1D1B]/70 leading-relaxed">
                    Fosters lifetime relationships through track days, Riverside Coffee & Cars events, and structured elite referral networks.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: BESPOKE CLIENT JOURNEY DESIGNER */}
          {activeTab === 'journey' && (
            <motion.div 
              key="journey"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-[#EBE9E2] p-5 rounded-none border border-[#1D1D1B] space-y-2">
                <span className="text-xs font-mono text-[#1D1D1B]/60 uppercase tracking-widest font-semibold">Interactive Narrative Suite</span>
                <h2 className="text-xl sm:text-2xl font-bold font-display italic text-[#1D1D1B]">Bespoke Client Journey Curation</h2>
                <p className="text-sm text-[#1D1D1B]/80 leading-relaxed">
                  Porsche sales are purely relational and sensory. Use this interactive tool to design a high-touch outreach framework targeting specialized high-net-worth segments in the Inland Empire corridor.
                </p>
              </div>

              {/* Selector Panels Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* 1. Target Persona Selection */}
                <div className="bg-white p-5 rounded-none border border-[#1D1D1B] space-y-4">
                  <h3 className="text-xs font-mono font-bold text-[#1D1D1B]/80 uppercase tracking-widest flex items-center gap-2 pb-2 border-b border-[#1D1D1B]/20">
                    <Users className="w-4 h-4 text-[#1D1D1B]" />
                    1. Target HNWI Segment
                  </h3>
                  <div className="space-y-2.5">
                    {PROSPECT_PERSONAS.map((persona) => (
                      <div 
                        key={persona.id}
                        onClick={() => setSelectedPersonaId(persona.id)}
                        className={`p-3.5 rounded-none border text-left cursor-pointer transition-all duration-300 ${selectedPersonaId === persona.id ? 'border-[#1D1D1B] bg-[#EBE9E2]/60' : 'border-[#1D1D1B]/20 hover:border-[#1D1D1B] bg-transparent'}`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full ${selectedPersonaId === persona.id ? 'bg-[#1D1D1B]' : 'bg-[#1D1D1B]/20'}`} />
                          <h4 className="text-xs font-bold text-[#1D1D1B] uppercase tracking-tight">{persona.name}</h4>
                        </div>
                        <p className="text-[11px] text-[#1D1D1B]/70 font-mono mb-1">{persona.role}</p>
                        <p className="text-[11px] text-[#1D1D1B]/60 line-clamp-2 leading-relaxed">{persona.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Featured Porsche Model */}
                <div className="bg-white p-5 rounded-none border border-[#1D1D1B] space-y-4">
                  <h3 className="text-xs font-mono font-bold text-[#1D1D1B]/80 uppercase tracking-widest flex items-center gap-2 pb-2 border-b border-[#1D1D1B]/20">
                    <Car className="w-4 h-4 text-[#1D1D1B]" />
                    2. Featured Vehicle
                  </h3>
                  <div className="space-y-2.5">
                    {PORSCHE_MODELS.map((car) => (
                      <div 
                        key={car.id}
                        onClick={() => setSelectedCarId(car.id)}
                        className={`p-3.5 rounded-none border text-left cursor-pointer transition-all duration-300 ${selectedCarId === car.id ? 'border-[#1D1D1B] bg-[#EBE9E2]/60' : 'border-[#1D1D1B]/20 hover:border-[#1D1D1B] bg-transparent'}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="text-xs font-bold text-[#1D1D1B] uppercase tracking-tight">{car.name}</h4>
                          <span className="text-[10px] text-[#1D1D1B]/60 font-mono font-semibold">{car.priceRange}</span>
                        </div>
                        <p className="text-[11px] text-[#1D1D1B]/80 italic font-display mb-1">{car.slogan}</p>
                        <p className="text-[11px] text-[#1D1D1B]/60 line-clamp-2 leading-relaxed">{car.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Sensory Test Route */}
                <div className="bg-white p-5 rounded-none border border-[#1D1D1B] space-y-4">
                  <h3 className="text-xs font-mono font-bold text-[#1D1D1B]/80 uppercase tracking-widest flex items-center gap-2 pb-2 border-b border-[#1D1D1B]/20">
                    <Compass className="w-4 h-4 text-[#1D1D1B]" />
                    3. Sensory Demo Route
                  </h3>
                  <div className="space-y-2.5">
                    {SENSORY_ROUTES.map((route) => (
                      <div 
                        key={route.id}
                        onClick={() => setSelectedRouteId(route.id)}
                        className={`p-3.5 rounded-none border text-left cursor-pointer transition-all duration-300 ${selectedRouteId === route.id ? 'border-[#1D1D1B] bg-[#EBE9E2]/60' : 'border-[#1D1D1B]/20 hover:border-[#1D1D1B] bg-transparent'}`}
                      >
                        <div className="flex justify-between items-start mb-1">
                          <h4 className="text-xs font-bold text-[#1D1D1B] uppercase tracking-tight">{route.name}</h4>
                          <span className="text-[10px] text-[#1D1D1B]/60 font-mono font-semibold">{route.mileage}</span>
                        </div>
                        <p className="text-[11px] text-[#1D1D1B]/70 font-mono mb-1">{route.vibe}</p>
                        <p className="text-[11px] text-[#1D1D1B]/60 line-clamp-2 leading-relaxed">{route.focus}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bespoke Customer Timeline Result */}
              <div className="bg-white p-6 rounded-none border border-[#1D1D1B] space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#1D1D1B]/20 pb-4 gap-4">
                  <div>
                    <span className="text-[10px] font-mono text-[#1D1D1B]/60 uppercase tracking-widest font-semibold">Curation Output</span>
                    <h3 className="text-lg font-bold font-display italic text-[#1D1D1B]">5-Step Bespoke Customer Journey</h3>
                  </div>
                  <div className="text-xs font-mono text-[#1D1D1B] bg-[#EBE9E2] px-3 py-1.5 rounded-none border border-[#1D1D1B]">
                    Target Niche Product Match: <span className="font-bold underline">{selectedCar.name}</span>
                  </div>
                </div>

                {/* Vertical or Horizontal Chronology */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
                  
                  {[
                    {
                      step: '01',
                      title: 'The Heritage Spark',
                      description: `Send a curated handwritten letter highlighting Porsche's racing lineage matching the customer's background. Mention ${selectedCar.highlights[0]}.`,
                      focus: 'Initial Direct Outreach'
                    },
                    {
                      step: '02',
                      title: 'Exclusive Config',
                      description: `Invite them to our private Riverside salon to custom configure color options using Paint to Sample (e.g. ${selectedCar.colors[2] || 'Oak Green'}).`,
                      focus: 'Consultative Curation'
                    },
                    {
                      step: '03',
                      title: 'Sensory Demo',
                      description: `Conduct precision drive on ${selectedRoute.name} (${selectedRoute.mileage}). Focus points: ${selectedRoute.focus}`,
                      focus: 'Emotional Connection'
                    },
                    {
                      step: '04',
                      title: 'Allocation Lock',
                      description: `Secure the factory production allocation. Review telemetry preferences, high-fidelity acoustics, and custom track timing telemetry features.`,
                      focus: 'Sales Target Capture'
                    },
                    {
                      step: '05',
                      title: 'Elite Circle Entry',
                      description: `Conduct classic showroom handover. Gift personalized motorsports literature and enroll them into the Riverside Owners Elite Circle.`,
                      focus: 'Lifetime Relationship'
                    }
                  ].map((stage, idx) => (
                    <div key={stage.step} className="space-y-3 relative group">
                      {/* Connection bar */}
                      {idx < 4 && (
                        <div className="hidden md:block absolute top-5 left-1/2 w-full h-[1px] bg-[#1D1D1B]/20 group-hover:bg-[#1D1D1B] transition-colors" />
                      )}

                      <div className="flex items-center gap-3 md:flex-col md:items-start relative z-10">
                        <div className="w-10 h-10 rounded-full bg-[#1D1D1B] border border-[#1D1D1B] flex items-center justify-center font-display text-xs font-bold text-white shadow-sm">
                          {stage.step}
                        </div>
                        <div>
                          <span className="text-[9px] font-mono text-[#1D1D1B]/60 uppercase block tracking-wider">{stage.focus}</span>
                          <h4 className="text-xs font-bold text-[#1D1D1B] uppercase tracking-tight mt-0.5">{stage.title}</h4>
                        </div>
                      </div>

                      <p className="text-xs text-[#1D1D1B]/80 leading-relaxed pl-13 md:pl-0">{stage.description}</p>
                    </div>
                  ))}
                </div>

                {/* Interactive Dynamic Sensory Story Box */}
                <div className="bg-[#1D1D1B] text-[#F9F7F2] p-5 rounded-none border border-[#1D1D1B] space-y-2">
                  <h4 className="text-xs font-mono font-bold text-[#F9F7F2]/80 uppercase tracking-widest flex items-center gap-2">
                    <Flame className="w-3.5 h-3.5 text-[#F9F7F2]" />
                    Interactive Demonstration Script (Porsche Sound & Soul Experience)
                  </h4>
                  <p className="text-sm font-display italic leading-relaxed text-[#F9F7F2]/90">
                    "As we enter the apex of the canyon curves on <strong className="text-[#F9F7F2] font-semibold">{selectedRoute.name}</strong>, toggle the steering wheel drive mode switch to Sport Plus. Feel how the chassis instantly firms up. Porsche is about balance. Listen to the distinct acoustic timber of the engine—that is the mechanical soul of Stuttgart. This isn't just transportation; it is high-precision engineering curated exactly for your collection."
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: METRICS & PIPELINE CALCULATOR */}
          {activeTab === 'calculator' && (
            <motion.div 
              key="calculator"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-[#EBE9E2] p-5 rounded-none border border-[#1D1D1B] space-y-2">
                <span className="text-xs font-mono text-[#1D1D1B]/60 uppercase tracking-widest font-semibold">Interactive Forecasting</span>
                <h2 className="text-xl sm:text-2xl font-bold font-display italic text-[#1D1D1B]">Interactive Lead Generation & Performance Calculator</h2>
                <p className="text-sm text-[#1D1D1B]/80 leading-relaxed">
                  Porsche Riverside demands top-tier results. Adjust the strategic sliders below to visualize the performance funnel, projected vehicle deliveries, and estimated commission revenues across the 30-60-90 day timeline.
                </p>
              </div>

              {/* Sliders and Calculations Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Sliders - 5 Columns */}
                <div className="lg:col-span-5 bg-white p-5 rounded-none border border-[#1D1D1B] space-y-6">
                  <h3 className="text-xs font-mono font-bold text-[#1D1D1B]/80 uppercase tracking-widest flex items-center gap-2 pb-2 border-b border-[#1D1D1B]/20">
                    <Sliders className="w-4 h-4 text-[#1D1D1B]" />
                    Conversion Variables
                  </h3>

                  {/* Slider 1 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#1D1D1B]/70 font-medium">Monthly Direct Outreach</span>
                      <span className="font-mono text-[#1D1D1B] font-bold bg-[#EBE9E2] px-2 py-0.5 rounded-none">{monthlyOutreach} individuals</span>
                    </div>
                    <input 
                      type="range" 
                      min="50" 
                      max="1000" 
                      step="25"
                      value={monthlyOutreach} 
                      onChange={(e) => setMonthlyOutreach(parseInt(e.target.value))}
                      className="w-full h-1 bg-[#EBE9E2] rounded-none accent-[#1D1D1B] appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-[#1D1D1B]/50 italic">Target cold database segmenting, letters, and high-net-worth calls.</p>
                  </div>

                  {/* Slider 2 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#1D1D1B]/70 font-medium">Outreach-to-Lead Rate</span>
                      <span className="font-mono text-[#1D1D1B] font-bold bg-[#EBE9E2] px-2 py-0.5 rounded-none">{outreachToLeadRate}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="50" 
                      step="1"
                      value={outreachToLeadRate} 
                      onChange={(e) => setOutreachToLeadRate(parseInt(e.target.value))}
                      className="w-full h-1 bg-[#EBE9E2] rounded-none accent-[#1D1D1B] appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-[#1D1D1B]/50 italic">Warm callbacks and customized config requests received.</p>
                  </div>

                  {/* Slider 3 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#1D1D1B]/70 font-medium">Lead-to-Test-Drive Rate</span>
                      <span className="font-mono text-[#1D1D1B] font-bold bg-[#EBE9E2] px-2 py-0.5 rounded-none">{leadToTestDriveRate}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="60" 
                      step="1"
                      value={leadToTestDriveRate} 
                      onChange={(e) => setLeadToTestDriveRate(parseInt(e.target.value))}
                      className="w-full h-1 bg-[#EBE9E2] rounded-none accent-[#1D1D1B] appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-[#1D1D1B]/50 italic">Qualified prospects booking the canyon sensory driving route.</p>
                  </div>

                  {/* Slider 4 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#1D1D1B]/70 font-medium">Test-Drive-to-Close Rate</span>
                      <span className="font-mono text-[#1D1D1B] font-bold bg-[#EBE9E2] px-2 py-0.5 rounded-none">{testDriveToCloseRate}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="40" 
                      step="1"
                      value={testDriveToCloseRate} 
                      onChange={(e) => setTestDriveToCloseRate(parseInt(e.target.value))}
                      className="w-full h-1 bg-[#EBE9E2] rounded-none accent-[#1D1D1B] appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-[#1D1D1B]/50 italic">Signed deposits and allocations secured post driving experience.</p>
                  </div>

                  {/* Slider 5 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#1D1D1B]/70 font-medium">Average Vehicle Deal Value</span>
                      <span className="font-mono text-[#1D1D1B] font-bold bg-[#EBE9E2] px-2 py-0.5 rounded-none">${avgPrice.toLocaleString()}</span>
                    </div>
                    <input 
                      type="range" 
                      min="80000" 
                      max="300000" 
                      step="5000"
                      value={avgPrice} 
                      onChange={(e) => setAvgPrice(parseInt(e.target.value))}
                      className="w-full h-1 bg-[#EBE9E2] rounded-none accent-[#1D1D1B] appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-[#1D1D1B]/50 italic">Curated allocation configuration price point average.</p>
                  </div>

                  {/* Slider 6 */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-[#1D1D1B]/70 font-medium">Sales Commission Rate</span>
                      <span className="font-mono text-[#1D1D1B] font-bold bg-[#EBE9E2] px-2 py-0.5 rounded-none">{commissionRate.toFixed(2)}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="5.0" 
                      step="0.01"
                      value={commissionRate} 
                      onChange={(e) => setCommissionRate(parseFloat(e.target.value))}
                      className="w-full h-1 bg-[#EBE9E2] rounded-none accent-[#1D1D1B] appearance-none cursor-pointer"
                    />
                    <p className="text-[10px] text-[#1D1D1B]/50 italic">Ambassador commission structure matching regional luxury standards.</p>
                  </div>
                </div>

                {/* Calculations Output & Charts - 7 Columns */}
                <div className="lg:col-span-7 bg-white p-5 rounded-none border border-[#1D1D1B] space-y-6">
                  
                  {/* Performance Indicators */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-[#EBE9E2]/50 p-4 rounded-none border border-[#1D1D1B] text-center">
                      <span className="text-[10px] font-mono text-[#1D1D1B]/60 uppercase block tracking-wider">Leads/Month</span>
                      <strong className="text-xl sm:text-2xl font-bold font-mono text-[#1D1D1B] mt-1 block">{leadsGenerated}</strong>
                    </div>
                    <div className="bg-[#EBE9E2]/50 p-4 rounded-none border border-[#1D1D1B] text-center">
                      <span className="text-[10px] font-mono text-[#1D1D1B]/60 uppercase block tracking-wider">Drives/Month</span>
                      <strong className="text-xl sm:text-2xl font-bold font-mono text-[#1D1D1B] mt-1 block">{testDrivesBooked}</strong>
                    </div>
                    <div className="bg-[#EBE9E2]/50 p-4 rounded-none border border-[#1D1D1B] text-center">
                      <span className="text-[10px] font-mono text-[#1D1D1B]/60 uppercase block tracking-wider">Deliveries/Mo</span>
                      <strong className="text-xl sm:text-2xl font-bold font-mono text-[#1D1D1B] mt-1 block">{deliveriesCompleted}</strong>
                    </div>
                    <div className="bg-[#EBE9E2]/50 p-4 rounded-none border border-[#1D1D1B] text-center">
                      <span className="text-[10px] font-mono text-[#1D1D1B]/60 uppercase block tracking-wider">Earnings/Mo</span>
                      <strong className="text-xl sm:text-2xl font-bold font-mono text-emerald-700 mt-1 block">${projectedEarnings.toLocaleString()}</strong>
                    </div>
                  </div>

                  {/* Stunning Custom SVG Funnel Chart */}
                  <div className="bg-[#EBE9E2]/30 p-5 rounded-none border border-[#1D1D1B] space-y-3">
                    <h4 className="text-xs font-mono font-bold text-[#1D1D1B]/80 uppercase tracking-widest flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#1D1D1B] animate-pulse" />
                      Lead Conversion Funnel Cascade (Per 30-Day Cycle)
                    </h4>
                    
                    {/* SVG graphic */}
                    <div className="w-full h-44 bg-transparent rounded-none relative flex items-center justify-center p-2">
                      <svg viewBox="0 0 500 160" className="w-full h-full">
                        {/* Funnel Steps */}
                        
                        {/* Step 1: Outreach */}
                        <polygon points="10,10 490,10 410,40 90,40" fill="#EBE9E2" stroke="#1D1D1B" strokeWidth="1" />
                        <text x="250" y="25" fill="#1D1D1B" fontSize="10" textAnchor="middle" fontWeight="bold">
                          OUTREACH: {monthlyOutreach} Prospects (100%)
                        </text>

                        {/* Step 2: Leads */}
                        <polygon points="90,45 410,45 340,75 160,75" fill="#D6D3C9" stroke="#1D1D1B" strokeWidth="1" />
                        <text x="250" y="60" fill="#1D1D1B" fontSize="10" textAnchor="middle" fontWeight="bold">
                          QUALIFIED LEADS: {leadsGenerated} ({outreachToLeadRate}%)
                        </text>

                        {/* Step 3: Drives */}
                        <polygon points="160,80 340,80 290,110 210,110" fill="#C0BCAE" stroke="#1D1D1B" strokeWidth="1" />
                        <text x="250" y="95" fill="#1D1D1B" fontSize="10" textAnchor="middle" fontWeight="bold">
                          SENSORY DRIVES: {testDrivesBooked} ({leadToTestDriveRate}%)
                        </text>

                        {/* Step 4: Deliveries */}
                        <polygon points="210,115 290,115 260,145 240,145" fill="#1D1D1B" stroke="#1D1D1B" strokeWidth="1" />
                        <text x="250" y="132" fill="#F9F7F2" fontSize="10" textAnchor="middle" fontWeight="bold">
                          DELIVERIES: {deliveriesCompleted} ({testDriveToCloseRate}%)
                        </text>
                      </svg>
                    </div>
                  </div>

                  {/* 30-60-90 Day Aggregated Pipeline Forecast */}
                  <div className="bg-white p-5 rounded-none border border-[#1D1D1B] space-y-4">
                    <h4 className="text-xs font-mono font-bold text-[#1D1D1B]/80 uppercase tracking-widest flex items-center justify-between">
                      <span>30-60-90 Day Timeline Projections</span>
                      <span className="text-[10px] text-[#1D1D1B]/50 font-normal">Cumulative Calculations</span>
                    </h4>

                    <div className="grid grid-cols-3 gap-4">
                      {/* 30 Days */}
                      <div className="border-r border-[#1D1D1B]/20 pr-2">
                        <span className="px-1.5 py-0.5 bg-[#EBE9E2] text-[#1D1D1B] border border-[#1D1D1B]/30 text-[9px] font-mono uppercase">Month 1 (30d)</span>
                        <div className="mt-2 space-y-1 text-xs">
                          <p className="text-[#1D1D1B]/70">Outreach: <strong className="text-[#1D1D1B] font-mono">{m1.outreach}</strong></p>
                          <p className="text-[#1D1D1B]/70">Leads: <strong className="text-[#1D1D1B] font-mono">{m1.leads}</strong></p>
                          <p className="text-[#1D1D1B]/70">Deliveries: <strong className="text-[#1D1D1B] font-mono">{m1.sales}</strong></p>
                          <p className="text-[#1D1D1B]/70">Volume: <strong className="text-[#1D1D1B] font-mono">${(m1.volume/1000).toFixed(0)}k</strong></p>
                          <p className="text-emerald-700 font-semibold">Comm: <strong className="font-mono">${m1.earnings.toLocaleString()}</strong></p>
                        </div>
                      </div>

                      {/* 60 Days */}
                      <div className="border-r border-[#1D1D1B]/20 pr-2">
                        <span className="px-1.5 py-0.5 bg-[#1D1D1B] text-[#F9F7F2] text-[9px] font-mono uppercase">Month 2 (60d)</span>
                        <div className="mt-2 space-y-1 text-xs">
                          <p className="text-[#1D1D1B]/70">Outreach: <strong className="text-[#1D1D1B] font-mono">{m2.outreach}</strong></p>
                          <p className="text-[#1D1D1B]/70">Leads: <strong className="text-[#1D1D1B] font-mono">{m2.leads}</strong></p>
                          <p className="text-[#1D1D1B]/70">Deliveries: <strong className="text-[#1D1D1B] font-mono">{m2.sales}</strong></p>
                          <p className="text-[#1D1D1B]/70">Volume: <strong className="text-[#1D1D1B] font-mono">${(m2.volume/1000).toFixed(0)}k</strong></p>
                          <p className="text-emerald-700 font-semibold">Comm: <strong className="font-mono">${m2.earnings.toLocaleString()}</strong></p>
                        </div>
                      </div>

                      {/* 90 Days */}
                      <div>
                        <span className="px-1.5 py-0.5 bg-[#EBE9E2] text-[#1D1D1B] border border-[#1D1D1B]/30 text-[9px] font-mono uppercase">Month 3 (90d)</span>
                        <div className="mt-2 space-y-1 text-xs">
                          <p className="text-[#1D1D1B]/70">Outreach: <strong className="text-[#1D1D1B] font-mono">{m3.outreach}</strong></p>
                          <p className="text-[#1D1D1B]/70">Leads: <strong className="text-[#1D1D1B] font-mono">{m3.leads}</strong></p>
                          <p className="text-[#1D1D1B]/70">Deliveries: <strong className="text-[#1D1D1B] font-mono">{m3.sales}</strong></p>
                          <p className="text-[#1D1D1B]/70">Volume: <strong className="text-[#1D1D1B] font-mono">${(m3.volume/1000).toFixed(0)}k</strong></p>
                          <p className="text-emerald-700 font-semibold">Comm: <strong className="font-mono">${m3.earnings.toLocaleString()}</strong></p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: AI STRATEGY CO-PILOT */}
          {activeTab === 'copilot' && (
            <motion.div 
              key="copilot"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              <div className="bg-[#EBE9E2] p-5 rounded-none border border-[#1D1D1B] space-y-2">
                <span className="text-xs font-mono text-[#1D1D1B]/60 uppercase tracking-widest font-semibold">Gemini Intelligence Engine</span>
                <h2 className="text-xl sm:text-2xl font-bold font-display italic text-[#1D1D1B]">AI Strategy Co-Pilot</h2>
                <p className="text-sm text-[#1D1D1B]/80 leading-relaxed">
                  Brainstorm custom localized marketing strategies targeting specialized regional demographic pockets using server-side Gemini intelligence.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Inputs - 4 Columns */}
                <div className="lg:col-span-4 bg-white p-5 rounded-none border border-[#1D1D1B] space-y-5">
                  <h3 className="text-xs font-mono font-bold text-[#1D1D1B]/80 uppercase tracking-widest pb-2 border-b border-[#1D1D1B]/20 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#1D1D1B]" />
                    Target Brainstorm Parameters
                  </h3>

                  {/* Input 1 */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-[#1D1D1B]/70 font-medium block">Niche/Target Demographics</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Cardiologists in Palm Springs, Temecula winery owners"
                      value={customNiche}
                      onChange={(e) => setCustomNiche(e.target.value)}
                      className="w-full bg-[#F9F7F2] border border-[#1D1D1B] rounded-none px-3 py-2 text-xs text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>

                  {/* Input 2 */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-[#1D1D1B]/70 font-medium block">Featured Porsche Model</label>
                    <select 
                      value={customVehicle}
                      onChange={(e: any) => setCustomVehicle(e.target.value)}
                      className="w-full bg-[#F9F7F2] border border-[#1D1D1B] rounded-none px-3 py-2 text-xs text-[#1D1D1B] focus:outline-none focus:border-black"
                    >
                      <option value="Porsche 911 GT3 RS">Porsche 911 GT3 RS</option>
                      <option value="Porsche Taycan Turbo S">Porsche Taycan Turbo S</option>
                      <option value="Porsche Macan Turbo Electric">Porsche Macan Turbo Electric</option>
                      <option value="Porsche Cayenne Turbo GT">Porsche Cayenne Turbo GT</option>
                    </select>
                  </div>

                  {/* Input 3 */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-[#1D1D1B]/70 font-medium block">Campaign Core Focus</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Classic vintage heritage, electric lap records"
                      value={customFocus}
                      onChange={(e) => setCustomFocus(e.target.value)}
                      className="w-full bg-[#F9F7F2] border border-[#1D1D1B] rounded-none px-3 py-2 text-xs text-[#1D1D1B] focus:outline-none focus:border-black"
                    />
                  </div>

                  {/* Input 4 */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-[#1D1D1B]/70 font-medium block">Incorporate Into Timeline Phase</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['30', '60', '90'].map((p) => (
                        <button 
                          key={p}
                          type="button"
                          onClick={() => setCustomTimelineDay(p as any)}
                          className={`py-1.5 rounded-none text-xs font-mono font-medium border transition-colors ${customTimelineDay === p ? 'bg-[#1D1D1B] text-white border-[#1D1D1B]' : 'bg-transparent border-[#1D1D1B]/30 text-[#1D1D1B]/70 hover:border-[#1D1D1B] hover:text-[#1D1D1B]'}`}
                        >
                          Month {p === '30' ? '1' : p === '60' ? '2' : '3'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handleGenerateStrategy}
                    disabled={generating}
                    className="w-full py-2.5 bg-[#1D1D1B] hover:bg-black disabled:bg-[#1D1D1B]/40 text-white font-semibold rounded-none text-xs transition-colors flex items-center justify-center gap-2 mt-4 cursor-pointer"
                  >
                    {generating ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Analyzing via Gemini...
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        Generate Bespoke Strategy
                      </>
                    )}
                  </button>
                </div>

                {/* Outputs - 8 Columns */}
                <div className="lg:col-span-8 space-y-6">
                  {aiError && (
                    <div className="bg-rose-50 border border-rose-900/30 p-4 rounded-none text-xs text-rose-800 leading-relaxed">
                      <strong>Initialization Warning:</strong> {aiError}
                    </div>
                  )}

                  {!generatedStrategy ? (
                    <div className="bg-[#EBE9E2]/30 p-12 text-center rounded-none border border-[#1D1D1B] text-[#1D1D1B]/60 space-y-2">
                      <Sparkles className="w-8 h-8 text-[#1D1D1B]/40 mx-auto" />
                      <p className="text-sm font-sans">Enter your custom target metrics on the left, then click generate to craft localized tactics via Gemini AI.</p>
                      <p className="text-xs text-[#1D1D1B]/50">The generated campaign details, outreach script, and target KPIs can be loaded directly into your active roadmap checklist.</p>
                    </div>
                  ) : (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white p-6 rounded-none border border-[#1D1D1B] space-y-6"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#1D1D1B]/20 pb-4 gap-4">
                        <div>
                          <span className="px-2 py-0.5 rounded-none bg-[#EBE9E2] text-[#1D1D1B] border border-[#1D1D1B]/20 text-[9px] font-mono uppercase block tracking-wider w-max mb-1">AI Curated Output</span>
                          <h3 className="text-lg font-bold font-display italic text-[#1D1D1B] tracking-tight">{generatedStrategy.title}</h3>
                        </div>
                        <button 
                          onClick={handleAddAITacticalGoals}
                          className="px-3 py-1.5 bg-[#1D1D1B] hover:bg-black text-white text-xs font-semibold rounded-none transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add to Active Roadmap
                        </button>
                      </div>

                      <div className="space-y-4">
                        {/* Executive Summary */}
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-mono font-bold text-[#1D1D1B] uppercase tracking-widest border-b border-[#1D1D1B]/10 pb-1">Executive Summary</h4>
                          <p className="text-xs text-[#1D1D1B]/80 leading-relaxed">{generatedStrategy.executiveSummary}</p>
                        </div>

                        {/* Tactics */}
                        <div className="space-y-3">
                          <h4 className="text-xs font-mono font-bold text-[#1D1D1B] uppercase tracking-widest border-b border-[#1D1D1B]/10 pb-1">Actionable Marketing Tactics</h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {generatedStrategy.tactics.map((tactic, idx) => (
                              <div key={idx} className="bg-[#EBE9E2]/30 p-4 rounded-none border border-[#1D1D1B] space-y-1.5">
                                <h5 className="text-xs font-extrabold text-[#1D1D1B] uppercase tracking-tight">{tactic.title}</h5>
                                <p className="text-[11px] text-[#1D1D1B]/80 leading-relaxed">{tactic.description}</p>
                                <span className="text-[10px] text-emerald-800 font-mono block font-bold">Metric: {tactic.metric}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Outreach Script */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <h4 className="text-xs font-mono font-bold text-[#1D1D1B] uppercase tracking-widest">Elite Direct Outreach Script</h4>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(generatedStrategy.outreachScript);
                                alert('Elite Outreach Script copied to clipboard!');
                              }}
                              className="text-[10px] font-mono text-[#1D1D1B]/50 hover:text-black transition-colors flex items-center gap-1"
                            >
                              <ClipboardList className="w-3 h-3" />
                              Copy Script
                            </button>
                          </div>
                          <div className="bg-[#F9F7F2] p-4 rounded-none border border-[#1D1D1B]/20 text-xs text-[#1D1D1B]/90 font-mono whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                            {generatedStrategy.outreachScript}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: EXECUTIVE SUMMARY */}
          {activeTab === 'executive' && (
            <motion.div 
              key="executive"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-8 max-w-4xl mx-auto bg-white text-slate-900 p-8 sm:p-12 rounded-none border border-[#1D1D1B] shadow-none print:shadow-none print:border-none print:p-0"
              id="executive-print-container"
            >
              {/* Print Header */}
              <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div className="space-y-1">
                  <h1 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-500">Porsche Riverside Executive Brief</h1>
                  <h2 className="text-2xl sm:text-3xl font-bold font-display italic tracking-tight text-slate-950 uppercase">30-60-90 Day Marketing Plan</h2>
                  <p className="text-xs text-slate-500 font-mono">Role: Brand Ambassador & Sales Specialist</p>
                </div>
                <button 
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold rounded-none transition-colors flex items-center gap-2 print:hidden cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
              </div>

              {/* Executive Summary Narrative */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">Executive Intent</h3>
                <p className="text-sm text-slate-700 leading-relaxed font-sans">
                  The primary objective of this 30-60-90 day roadmap is to establish a high-performance marketing and lead generation ecosystem that aligns directly with Porsche’s premium legacy. By leveraging structured CRM segmentation, highly sensory canyon driving routes, custom allocation mechanics, and private track micro-events, the Sales Specialist transforms transactional outreach into long-term customer equity.
                </p>
              </div>

              {/* Horizontal Split metrics summary */}
              <div className="grid grid-cols-3 gap-6 border-y border-slate-900 py-6 font-mono text-center">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase block">Outreach Targets</span>
                  <strong className="text-lg text-slate-950 font-bold">{m3.outreach} Prospects</strong>
                </div>
                <div className="space-y-1 border-x border-slate-200">
                  <span className="text-[10px] text-slate-500 uppercase block">Projected Leads</span>
                  <strong className="text-lg text-slate-950 font-bold">{m3.leads} Warm Leads</strong>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase block">Total Deliveries</span>
                  <strong className="text-lg text-slate-950 font-bold">{m3.sales} Vehicles</strong>
                </div>
              </div>

              {/* Phase Breakdowns */}
              <div className="space-y-8">
                
                {/* Month 1 */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-300 pb-1">
                    <h4 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-widest">Phase 1: Days 1–30 — Foundations, CRM Segmenting & Evangelism</h4>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">First 30 Days</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    Focus centers on mechanical and brand heritage mastery. By conducting an audit of the previous 12 months of Porsche Riverside sales records, the Brand Ambassador identifies dormant high-net-worth clients, mapping out personal stories (such as the 1970 Le Mans victories) to initiate high-touch, customized reconnect points.
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 leading-relaxed">
                    {actionItems.filter(i => i.timeline === '30').map(item => (
                      <li key={item.id} className={item.completed ? 'opacity-60 text-slate-500' : ''}>{item.text}</li>
                    ))}
                  </ul>
                </div>

                {/* Month 2 */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-300 pb-1">
                    <h4 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-widest">Phase 2: Days 31–60 — Relationship Cultivation & Bespoke Demonstrations</h4>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Days 31–60</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    The focus pivots to high-sensory experiences. Designing customized canyon test drive routes (e.g., Ortega Canyon Sweeps) allows candidates to feel the torque vectors, PDK acoustic downshifts, and mechanical soul of Stuttgart. This is supported by custom configuration workshops and specialized luxury lifestyle partner networks.
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 leading-relaxed">
                    {actionItems.filter(i => i.timeline === '60').map(item => (
                      <li key={item.id} className={item.completed ? 'opacity-60 text-slate-500' : ''}>{item.text}</li>
                    ))}
                  </ul>
                </div>

                {/* Month 3 */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center border-b border-slate-300 pb-1">
                    <h4 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-widest">Phase 3: Days 61–90 — Closing Velocity & Elite Circle Retention</h4>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">Days 61–90</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">
                    The final phase emphasizes closing and community scale. Activating the "Porsche Riverside Owners Elite Circle" automates referral loops and loyalty programs. Track day clinics are introduced to convert high-value allocations into finalized vehicle order submissions.
                  </p>
                  <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1 leading-relaxed">
                    {actionItems.filter(i => i.timeline === '90').map(item => (
                      <li key={item.id} className={item.completed ? 'opacity-60 text-slate-500' : ''}>{item.text}</li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Sign-off box */}
              <div className="mt-12 pt-8 border-t border-slate-950 grid grid-cols-2 gap-8 text-xs font-mono text-slate-500">
                <div className="space-y-1">
                  <p className="uppercase tracking-wider">Prepared By:</p>
                  <strong className="text-slate-950 block font-sans text-sm font-bold mt-1">Porsche Riverside Sales Ambassador</strong>
                  <p className="mt-1">Inland Empire Luxury Sales Division</p>
                </div>
                <div className="space-y-1 text-right">
                  <p className="uppercase tracking-wider">Plan Authorized Date:</p>
                  <strong className="text-slate-950 block mt-1 font-sans text-sm font-bold">July 17, 2026</strong>
                  <p className="mt-1">Porsche Riverside Administration</p>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Global CSS Inject to support clean print layouts */}
      <style>{`
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          header, footer, nav, button, input, select, form {
            display: none !important;
          }
          #executive-print-container {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            background: white !important;
            color: black !important;
          }
        }
      `}</style>

      {/* Global Footer */}
      <footer className="mt-auto py-8 border-t border-[#1D1D1B]/10 bg-[#EBE9E2] text-center text-[11px] text-[#1D1D1B]/60 font-mono">
        <p>© 2026 Porsche Riverside. Elite Sales Ambassador 30-60-90 Day Marketing Dashboard.</p>
        <p className="mt-1 text-[#1D1D1B]/40">Email: Dar159@georgetown.edu | Phone: (424) 478-1969</p>
      </footer>
    </div>
  );
}
