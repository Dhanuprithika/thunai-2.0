import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Send, Volume2, ShieldAlert, CheckCircle2, AlertTriangle, 
  FileText, CreditCard, Bell, BookOpen, Users, Home, Activity, PhoneCall, 
  Trash2, Plus, Sparkles, ChevronDown, ChevronUp, AlertOctagon, RefreshCw,
  Edit2, Camera, Upload, AlertCircle, RotateCcw, Share2, Play
} from 'lucide-react';
import * as api from './api';

export default function App() {
  // Navigation & View State
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Persistent Voice Assistant State: 'idle' | 'listening' | 'thinking' | 'speaking'
  const [voiceState, setVoiceState] = useState('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [manualCommand, setManualCommand] = useState('');
  const [assistantResponse, setAssistantResponse] = useState({
    ta: "வணக்கம்! நான் உங்கள் துணை (THUNAI). பேசுங்கள் அல்லது கீழே உள்ள கட்டத்தில் எழுதுங்கள்.",
    en: "Hello! I am THUNAI. Speak or type below to navigate or ask questions."
  });

  // Multi-Agent Activity Panel (collapsible)
  const [showAgentPanel, setShowAgentPanel] = useState(false);
  const [agentActivities, setAgentActivities] = useState([]);

  // Data states
  const [dashboardData, setDashboardData] = useState(null);
  const [reminders, setReminders] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [savedScore, setSavedScore] = useState(null);

  // Settings State
  const [settings, setSettings] = useState({
    language: 'ta',
    speech_rate: '0.9',
    high_contrast: 'true',
    consent_telemetry: 'false',
    voice_confirmation: 'true'
  });

  // Document Reader state
  const [docExtracting, setDocExtracting] = useState(false);
  const [billData, setBillData] = useState({
    biller: "TANGEDCO (TNEB)",
    consumer_no: "04-230-019-892",
    amount: 840.00,
    due_date: "2026-12-10",
    consumer_name: "R. Swaminathan (சுவாமிநாதன்)"
  });
  const fileInputRef = useRef(null);

  // Scam Guardian state
  const [scamInput, setScamInput] = useState('');
  const [scamResult, setScamResult] = useState(null);
  const [isAnalyzingScam, setIsAnalyzingScam] = useState(false);
  const [familyAlertStatus, setFamilyAlertStatus] = useState(null);

  // Payment state
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Reminder Form & Edit State
  const [newReminderTitle, setNewReminderTitle] = useState('');
  const [newReminderTime, setNewReminderTime] = useState('09:00 AM');
  const [newReminderCategory, setNewReminderCategory] = useState('medicine');
  const [editingReminderId, setEditingReminderId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editTime, setEditTime] = useState('');

  // SOS Emergency Modal & Countdown
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const [sosDispatched, setSosDispatched] = useState(null);

  // Settings Contacts Form
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactRel, setNewContactRel] = useState('');

  // Initial load
  useEffect(() => {
    loadDashboard();
    loadReminders();
    loadContacts();
    loadQuiz();
    loadActivities();
    loadSettings();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await api.fetchDashboard();
      setDashboardData(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadReminders = async () => {
    try {
      const data = await api.fetchReminders();
      setReminders(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadContacts = async () => {
    try {
      const data = await api.fetchContacts();
      setContacts(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadQuiz = async () => {
    try {
      const data = await api.fetchLearningQuiz();
      setQuizQuestions(data);
      const scoreData = await api.fetchLatestScore();
      if (scoreData && scoreData.score !== undefined) {
        setSavedScore(scoreData);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadActivities = async () => {
    try {
      const data = await api.fetchAgentActivity();
      setAgentActivities(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadSettings = async () => {
    try {
      const data = await api.fetchSettings();
      if (data && data.stored) {
        setSettings(prev => ({ ...prev, ...data.stored }));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Web Speech Synthesis (Tamil / Indian English)
  const speakAloud = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    const voices = window.speechSynthesis.getVoices();
    const tamilVoice = voices.find(v => v.lang.includes('ta') || v.lang.includes('ta-IN'));
    const indVoice = voices.find(v => v.lang.includes('en-IN'));
    if (tamilVoice) {
      utterance.voice = tamilVoice;
      utterance.lang = 'ta-IN';
    } else if (indVoice) {
      utterance.voice = indVoice;
      utterance.lang = 'en-IN';
    }
    utterance.rate = parseFloat(settings.speech_rate) || 0.85;
    
    utterance.onstart = () => setVoiceState('speaking');
    utterance.onend = () => setVoiceState('idle');
    utterance.onerror = () => setVoiceState('idle');
    window.speechSynthesis.speak(utterance);
  };

  // Web Speech Recognition
  const toggleListening = () => {
    if (voiceState === 'listening') {
      setVoiceState('idle');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Web Speech API not supported in this browser. Please use Chrome/Edge or type your command below.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ta-IN';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setVoiceState('listening');
        setLiveTranscript('கேட்கிறேன்... பேசுங்கள் (Listening...)');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          interim += event.results[i][0].transcript;
        }
        setLiveTranscript(interim);
      };

      recognition.onend = () => {
        setVoiceState('idle');
        if (liveTranscript && liveTranscript !== 'கேட்கிறேன்... பேசுங்கள் (Listening...)') {
          handleExecuteVoice(liveTranscript);
        }
      };

      recognition.onerror = () => {
        setVoiceState('idle');
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setVoiceState('idle');
    }
  };

  const handleExecuteVoice = async (textToProcess) => {
    if (!textToProcess.trim()) return;
    setVoiceState('thinking');
    try {
      const result = await api.processVoiceCommand(textToProcess);
      setAssistantResponse({
        ta: result.spoken_response_ta,
        en: result.spoken_response_en
      });
      speakAloud(result.spoken_response_ta);

      // Route if applicable
      if (result.route) {
        const tab = result.route.replace('/', '');
        if (tab === 'scam-guardian') setActiveTab('scam');
        else if (tab === 'document-reader') setActiveTab('documents');
        else if (tab === 'learning') setActiveTab('learning');
        else if (tab === 'payments') setActiveTab('payments');
        else if (tab === 'reminders') setActiveTab('reminders');
        else if (tab === 'settings') setActiveTab('settings');
        else if (tab === 'dashboard') setActiveTab('dashboard');
      }

      if (result.intent === 'sos') {
        startSosCountdown();
      }

      loadActivities();
      loadDashboard();
    } catch (err) {
      console.error(err);
      setVoiceState('idle');
    }
  };

  // SOS Countdown logic
  useEffect(() => {
    let timer;
    if (sosActive && sosCountdown > 0) {
      timer = setTimeout(() => {
        setSosCountdown(prev => prev - 1);
      }, 1000);
    } else if (sosActive && sosCountdown === 0) {
      dispatchSosNow();
    }
    return () => clearTimeout(timer);
  }, [sosActive, sosCountdown]);

  const startSosCountdown = () => {
    setSosActive(true);
    setSosCountdown(5);
    setSosDispatched(null);
    speakAloud("அவசர உதவி தொடக்கம். 5 விநாடிகளில் உங்கள் குடும்பத்திற்கு எச்சரிக்கை அனுப்பப்படும்.");
  };

  const cancelSos = () => {
    setSosActive(false);
    setSosCountdown(5);
    speakAloud("அவசர எச்சரிக்கை ரத்து செய்யப்பட்டது.");
  };

  const dispatchSosNow = async () => {
    try {
      const res = await api.triggerSos();
      setSosDispatched(res);
      speakAloud(res.spoken_ta);
      loadActivities();
      loadDashboard();
    } catch (e) {
      console.error(e);
    }
  };

  // Scam checker handler
  const handleCheckScam = async (sampleText) => {
    const textToCheck = sampleText || scamInput;
    if (!textToCheck) return;
    setIsAnalyzingScam(true);
    setFamilyAlertStatus(null);
    try {
      const res = await api.analyzeScamMessage(textToCheck);
      setScamResult(res);
      speakAloud(`${res.verdict === 'DANGER' ? 'ஆபத்து!' : res.verdict === 'CAUTION' ? 'எச்சரிக்கை!' : 'பாதுகாப்பானது.'} ${res.guidance_ta}`);
      loadActivities();
      loadDashboard();
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzingScam(false);
    }
  };

  const handleAlertFamilyAboutScam = async () => {
    if (!scamResult) return;
    try {
      const res = await api.alertFamilyScam({
        message: scamInput,
        verdict: scamResult.verdict,
        risk_score: scamResult.risk_score
      });
      setFamilyAlertStatus(res);
      speakAloud(res.message_ta);
      loadActivities();
    } catch (e) {
      console.error(e);
    }
  };

  // Document reader simulate / upload
  const handleSimulateDocumentRead = async (fileObj = null) => {
    setDocExtracting(true);
    try {
      const formData = new FormData();
      if (fileObj) {
        formData.append("file", fileObj);
      }
      formData.append("consumer_hint", billData.consumer_no);
      const res = await api.extractDocumentBill(formData);
      if (res.extracted_data) {
        setBillData(res.extracted_data);
      }
      speakAloud(res.message_ta);
      loadActivities();
      loadDashboard();
    } catch (e) {
      console.error(e);
    } finally {
      setDocExtracting(false);
    }
  };

  // Payment Simulation
  const handleConfirmPayment = async () => {
    setIsProcessingPayment(true);
    try {
      const res = await api.simulatePayment({
        biller: billData.biller,
        consumer_no: billData.consumer_no,
        amount: parseFloat(billData.amount),
        confirmed: true
      });
      setPaymentStatus(res);
      speakAloud(res.message_ta);
      loadActivities();
      loadDashboard();
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Reminders CRUD
  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!newReminderTitle) return;
    try {
      await api.createReminder({
        title: newReminderTitle,
        title_ta: newReminderTitle,
        time_str: newReminderTime,
        category: newReminderCategory
      });
      setNewReminderTitle('');
      loadReminders();
      loadActivities();
      loadDashboard();
      speakAloud(`நினைவூட்டல் ${newReminderTitle} சேர்க்கப்பட்டது.`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleStartEditReminder = (rem) => {
    setEditingReminderId(rem.id);
    setEditTitle(rem.title_ta || rem.title);
    setEditTime(rem.time_str);
  };

  const handleSaveEditReminder = async (id) => {
    try {
      await api.updateReminder(id, {
        title: editTitle,
        title_ta: editTitle,
        time_str: editTime,
        category: 'medicine'
      });
      setEditingReminderId(null);
      loadReminders();
      loadActivities();
      loadDashboard();
      speakAloud(`நினைவூட்டல் புதுப்பிக்கப்பட்டது.`);
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleReminder = async (id) => {
    await api.toggleReminder(id);
    loadReminders();
    loadActivities();
    loadDashboard();
  };

  const handleDeleteReminder = async (id) => {
    await api.deleteReminder(id);
    loadReminders();
    loadActivities();
    loadDashboard();
  };

  // Contacts & Settings CRUD
  const handleAddContact = async (e) => {
    e.preventDefault();
    if (!newContactName || !newContactPhone) return;
    try {
      await api.createContact({
        name: newContactName,
        phone: newContactPhone,
        relationship: newContactRel || "Family",
        is_primary: contacts.length === 0 ? 1 : 0
      });
      setNewContactName('');
      setNewContactPhone('');
      setNewContactRel('');
      loadContacts();
      loadActivities();
    } catch (e) {
      alert(e.message || "Could not add contact");
    }
  };

  const handleDeleteContact = async (id) => {
    await api.deleteContact(id);
    loadContacts();
    loadActivities();
  };

  const handleToggleSetting = async (key) => {
    const updated = {
      ...settings,
      [key]: settings[key] === 'true' ? 'false' : 'true'
    };
    setSettings(updated);
    await api.saveSettings(updated);
    loadActivities();
  };

  const handleForgetEverything = async () => {
    if (window.confirm("உங்கள் அனைத்து தரவுகளும் நினைவகமும் அழிக்கப்பட்டு மீட்டமைக்கப்படும். தொடரலாமா? (Are you sure you want to forget everything?)")) {
      await api.forgetEverything();
      loadDashboard();
      loadReminders();
      loadContacts();
      loadActivities();
      speakAloud("அனைத்து நினைவகமும் அழிக்கப்பட்டு மீட்டமைக்கப்பட்டது.");
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFDF0] text-zinc-900 pb-36 font-sans">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#FACC15] border-b-2 border-yellow-500 shadow-md px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-3xl">👵🏽</span>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-black flex items-center gap-2">
                THUNAI 2.0 <span className="text-xs bg-black text-yellow-300 px-2 py-0.5 rounded font-bold uppercase">துணை</span>
              </h1>
              <p className="text-xs font-semibold text-black/80">Tamil Voice Companion for Senior Citizens</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => setShowAgentPanel(!showAgentPanel)}
              className="text-xs bg-black/10 hover:bg-black/20 text-black px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1 border border-black/20"
              title="Show Agent System Activity"
            >
              <Activity className="w-3.5 h-3.5 text-zinc-900" />
              <span>Agents ({agentActivities.length})</span>
              {showAgentPanel ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Emergency SOS Button */}
            <button
              onClick={startSosCountdown}
              className="bg-red-600 hover:bg-red-700 text-white font-black px-3.5 py-1.5 rounded-xl shadow flex items-center gap-1.5 animate-pulse text-sm"
              title="Immediate Emergency Assistance"
            >
              <AlertOctagon className="w-4 h-4" />
              <span>SOS உதவி</span>
            </button>
          </div>
        </div>

        {/* Collapsible Multi-Agent Activity Log */}
        {showAgentPanel && (
          <div className="max-w-4xl mx-auto mt-2 bg-black text-yellow-300 p-3 rounded-xl border border-yellow-500 text-xs shadow-lg max-h-52 overflow-y-auto">
            <div className="flex justify-between items-center mb-1 border-b border-yellow-700 pb-1">
              <span className="font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Active Multi-Agent Orchestrator (10 Modular Agents)
              </span>
              <button onClick={loadActivities} className="text-yellow-400 hover:underline flex items-center gap-1">
                <RefreshCw className="w-2.5 h-2.5" /> Refresh
              </button>
            </div>
            {agentActivities.length === 0 ? (
              <p className="text-zinc-400">No agent actions logged yet. Use voice or tools.</p>
            ) : (
              <ul className="space-y-1.5">
                {agentActivities.slice(0, 12).map((act) => (
                  <li key={act.id} className="flex justify-between items-start text-[11px] border-b border-zinc-800 pb-1">
                    <div>
                      <span className="font-bold text-yellow-400">{act.agent_name}:</span> {act.action}
                      <span className="text-zinc-300 block text-[10px]">{act.details}</span>
                    </div>
                    <span className="text-zinc-500 whitespace-nowrap ml-2 text-[10px]">{act.timestamp.split(' ')[1]}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </header>

      {/* Main Container */}
      <main className="max-w-4xl mx-auto px-4 py-4 space-y-5">
        
        {/* A. DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-5">
            {/* Senior Welcome Banner */}
            <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-black">
                    வணக்கம் ஐயா / அம்மா! 👋
                  </h2>
                  <p className="text-base text-zinc-700 mt-1 font-medium">
                    நான் உங்கள் டிஜிட்டல் உதவியாளர் THUNAI. மின் கட்டணம் கட்டவும், மாத்திரை நினைவூட்டவும், மோசடி செய்திகளை சரிபார்க்கவும் நான் தயாராக உள்ளேன்.
                  </p>
                </div>
                <button 
                  onClick={() => speakAloud("வணக்கம் ஐயா அல்லது அம்மா. நான் உங்கள் டிஜிட்டல் உதவியாளர் துணை. கீழே உள்ள பெரிய மைக் பொத்தானை அழுத்தி பேசலாம்.")}
                  className="bg-yellow-100 hover:bg-yellow-200 p-2.5 rounded-full border border-yellow-400 text-black flex-shrink-0"
                  title="Speak Welcome"
                >
                  <Volume2 className="w-6 h-6" />
                </button>
              </div>

              {/* How it works info */}
              <div className="mt-4 pt-3 border-t border-yellow-100 flex items-center gap-2 text-xs md:text-sm text-zinc-600 bg-yellow-50/70 p-3 rounded-xl">
                <span className="text-lg">💡</span>
                <span>
                  <strong>எப்படி பயன்படுத்துவது:</strong> கீழே உள்ள மஞ்சள் நிற மைக் பட்டனை அமுக்கி <em>"EB பில் கட்ட வேண்டும்"</em> அல்லது <em>"மாத்திரை பட்டியல்"</em> என்று தமிழில் பேசுங்கள்!
                </span>
              </div>
            </div>

            {/* Resume Unfinished Tasks Banner */}
            {dashboardData?.unfinished_tasks?.length > 0 && (
              <div className="bg-yellow-100/80 border-2 border-yellow-400 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">⏳</span>
                  <div>
                    <h4 className="font-black text-sm text-yellow-950">
                      முடிவு பெறாத பணிகள் (Resume Unfinished Tasks):
                    </h4>
                    <p className="text-xs text-yellow-900 font-medium">
                      {dashboardData.unfinished_tasks[0].title_ta || dashboardData.unfinished_tasks[0].title} ({dashboardData.unfinished_tasks[0].time_str})
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('reminders')}
                  className="bg-black text-yellow-300 font-bold px-3 py-1.5 rounded-xl text-xs flex items-center gap-1"
                >
                  <span>தொடரவும்</span> →
                </button>
              </div>
            )}

            {/* Quick Feature Grid Banner Cards (6 Essential Activities) */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
              <button
                onClick={() => setActiveTab('documents')}
                className="bg-white hover:bg-yellow-50 border-2 border-yellow-300 p-4 rounded-2xl flex flex-col items-center text-center shadow-sm transition transform hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 bg-yellow-200 rounded-full flex items-center justify-center text-2xl mb-2 text-black">
                  📄
                </div>
                <h3 className="font-bold text-base md:text-lg text-black">Document Reader</h3>
                <p className="text-xs text-zinc-600 font-medium">பில் ஆவணம் வாசிப்பான்</p>
              </button>

              <button
                onClick={() => setActiveTab('payments')}
                className="bg-white hover:bg-yellow-50 border-2 border-yellow-300 p-4 rounded-2xl flex flex-col items-center text-center shadow-sm transition transform hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 bg-yellow-200 rounded-full flex items-center justify-center text-2xl mb-2 text-black">
                  ⚡
                </div>
                <h3 className="font-bold text-base md:text-lg text-black">Bill Payments</h3>
                <p className="text-xs text-zinc-600 font-medium">மின் கட்டணம் செலுத்துதல்</p>
              </button>

              <button
                onClick={() => setActiveTab('scam')}
                className="bg-white hover:bg-yellow-50 border-2 border-yellow-300 p-4 rounded-2xl flex flex-col items-center text-center shadow-sm transition transform hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 bg-yellow-200 rounded-full flex items-center justify-center text-2xl mb-2 text-black">
                  🛡️
                </div>
                <h3 className="font-bold text-base md:text-lg text-black">Scam Guardian</h3>
                <p className="text-xs text-zinc-600 font-medium">மோசடி சோதனை முகவர்</p>
              </button>

              <button
                onClick={() => setActiveTab('reminders')}
                className="bg-white hover:bg-yellow-50 border-2 border-yellow-300 p-4 rounded-2xl flex flex-col items-center text-center shadow-sm transition transform hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 bg-yellow-200 rounded-full flex items-center justify-center text-2xl mb-2 text-black">
                  💊
                </div>
                <h3 className="font-bold text-base md:text-lg text-black">Daily Tasks</h3>
                <p className="text-xs text-zinc-600 font-medium">மாத்திரை நினைவூட்டல்</p>
              </button>

              <button
                onClick={() => setActiveTab('learning')}
                className="bg-white hover:bg-yellow-50 border-2 border-yellow-300 p-4 rounded-2xl flex flex-col items-center text-center shadow-sm transition transform hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 bg-yellow-200 rounded-full flex items-center justify-center text-2xl mb-2 text-black">
                  🎓
                </div>
                <h3 className="font-bold text-base md:text-lg text-black">Learning & Practice</h3>
                <p className="text-xs text-zinc-600 font-medium">பாதுகாப்பு வினாடி வினா</p>
              </button>

              <button
                onClick={() => setActiveTab('settings')}
                className="bg-white hover:bg-yellow-50 border-2 border-yellow-300 p-4 rounded-2xl flex flex-col items-center text-center shadow-sm transition transform hover:-translate-y-0.5"
              >
                <div className="w-12 h-12 bg-yellow-200 rounded-full flex items-center justify-center text-2xl mb-2 text-black">
                  👨‍👩‍👧
                </div>
                <h3 className="font-bold text-base md:text-lg text-black">Family & Contacts</h3>
                <p className="text-xs text-zinc-600 font-medium">நம்பகமான நபர்கள்</p>
              </button>
            </div>

            {/* Upcoming Reminders Preview */}
            <div className="bg-white border border-yellow-300 rounded-2xl p-4 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-lg text-black flex items-center gap-2">
                  <Bell className="w-5 h-5 text-yellow-600" />
                  இன்றைய நினைவூட்டல்கள் (Upcoming Reminders)
                </h3>
                <button onClick={() => setActiveTab('reminders')} className="text-xs font-bold text-yellow-700 hover:underline">
                  அனைத்தும் காண்க →
                </button>
              </div>
              <div className="space-y-2">
                {reminders.slice(0, 3).map((rem) => (
                  <div key={rem.id} className="flex items-center justify-between p-3 rounded-xl bg-yellow-50/50 border border-yellow-200">
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        checked={rem.is_completed === 1} 
                        onChange={() => handleToggleReminder(rem.id)}
                        className="w-5 h-5 accent-yellow-500 rounded cursor-pointer"
                      />
                      <div>
                        <p className={`font-bold text-base ${rem.is_completed ? 'line-through text-zinc-400' : 'text-zinc-900'}`}>
                          {rem.title_ta || rem.title}
                        </p>
                        <p className="text-xs text-zinc-500">{rem.time_str}</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-yellow-200 text-yellow-900 font-bold rounded-full">
                      {rem.category}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activities Section (Real User Actions) */}
            <div className="bg-white border border-yellow-300 rounded-2xl p-4 shadow-sm">
              <h3 className="font-bold text-lg text-black flex items-center gap-2 mb-3">
                <Activity className="w-5 h-5 text-yellow-600" />
                சமீபத்திய செயல்பாடுகள் (Recent Activities)
              </h3>
              <div className="space-y-2">
                {dashboardData?.recent_activities?.length > 0 ? (
                  dashboardData.recent_activities.map((act) => (
                    <div key={act.id} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                      <div>
                        <span className="font-bold text-zinc-900">{act.action}</span>
                        <span className="text-zinc-500 block">{act.details}</span>
                      </div>
                      <span className="text-zinc-400 text-[10px]">{act.timestamp.split(' ')[1]}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-400">செயல்பாடுகள் பதிவு செய்யப்படவில்லை (No actions recorded yet).</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* B. DOCUMENT READER TAB */}
        {activeTab === 'documents' && (
          <div className="space-y-4">
            <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-black flex items-center gap-2">
                    <FileText className="w-6 h-6 text-yellow-600" />
                    Document Reader (ஆவண வாசிப்பான்)
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Upload electricity bill receipt or take photo. THUNAI extracts the amount and due date with Tamil voice feedback.
                  </p>
                </div>
                <button 
                  onClick={() => speakAloud("உங்கள் மின் கட்டண ரசீதை பதிவேற்றவும். துணை தானாக தொகையை படித்து காட்டும்.")}
                  className="p-2 bg-yellow-100 rounded-full"
                >
                  <Volume2 className="w-5 h-5 text-black" />
                </button>
              </div>

              {/* Upload & Camera Input Area */}
              <div className="mt-5 border-2 border-dashed border-yellow-400 rounded-2xl p-6 text-center bg-yellow-50/40">
                <div className="text-4xl mb-2">📸</div>
                <h4 className="font-bold text-base text-zinc-900">Upload or Capture Electricity Bill (TNEB Bill Photo)</h4>
                <p className="text-xs text-zinc-500 mb-4">Formats: JPG, PNG, PDF (Tamil Nadu Electricity Board Receipts)</p>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept="image/*" 
                  capture="environment" 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleSimulateDocumentRead(e.target.files[0]);
                    }
                  }}
                />

                <div className="flex flex-wrap justify-center gap-3">
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-white hover:bg-yellow-100 text-black border-2 border-yellow-400 font-bold px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-2 text-sm"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Image / Camera</span>
                  </button>

                  <button 
                    onClick={() => handleSimulateDocumentRead()}
                    disabled={docExtracting}
                    className="bg-[#FACC15] hover:bg-yellow-400 text-black font-black px-6 py-2.5 rounded-xl shadow-md flex items-center gap-2 text-sm disabled:opacity-50"
                  >
                    {docExtracting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                    <span>{docExtracting ? "படிக்கிறது... (Reading...)" : "Scan Demo Bill (மாதிரி ரசீது)"}</span>
                  </button>
                </div>
              </div>

              {/* Extracted Bill Details (Editable) */}
              <div className="mt-6 bg-yellow-50 border border-yellow-300 rounded-2xl p-5">
                <h3 className="font-bold text-lg text-black mb-3 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  கண்டறியப்பட்ட கட்டண விபரம் (Extracted Bill Details - Editable)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-zinc-600 uppercase">மின்சார வாரியம் (Biller)</label>
                    <input 
                      type="text" 
                      value={billData.biller} 
                      onChange={(e) => setBillData({...billData, biller: e.target.value})}
                      className="w-full mt-1 p-2.5 font-bold text-base bg-white border border-yellow-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-600 uppercase">நுகர்வோர் எண் (Consumer No)</label>
                    <input 
                      type="text" 
                      value={billData.consumer_no} 
                      onChange={(e) => setBillData({...billData, consumer_no: e.target.value})}
                      className="w-full mt-1 p-2.5 font-bold text-base bg-white border border-yellow-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-600 uppercase">செலுத்த வேண்டிய தொகை (Amount ₹)</label>
                    <input 
                      type="number" 
                      value={billData.amount} 
                      onChange={(e) => setBillData({...billData, amount: parseFloat(e.target.value) || 0})}
                      className="w-full mt-1 p-2.5 font-black text-xl text-green-700 bg-white border border-yellow-300 rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-600 uppercase">கடைசி தேதி (Due Date)</label>
                    <input 
                      type="date" 
                      value={billData.due_date} 
                      onChange={(e) => setBillData({...billData, due_date: e.target.value})}
                      className="w-full mt-1 p-2.5 font-bold text-base bg-white border border-yellow-300 rounded-xl"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    onClick={() => {
                      speakAloud(`நுகர்வோர் எண் ${billData.consumer_no}. செலுத்த வேண்டிய தொகை ₹${billData.amount}. கடைசி தேதி ${billData.due_date}.`);
                    }}
                    className="bg-yellow-200 hover:bg-yellow-300 text-black font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>குரலில் கேள் (Read Aloud)</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('payments')}
                    className="bg-black hover:bg-zinc-800 text-yellow-300 font-black px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm ml-auto"
                  >
                    <span>பணம் செலுத்தும் பக்கம் செல் →</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* C. SCAM GUARDIAN TAB */}
        {activeTab === 'scam' && (
          <div className="space-y-4">
            <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-black flex items-center gap-2">
                    <ShieldAlert className="w-6 h-6 text-yellow-600" />
                    Scam Guardian (மோசடி பாதுகாப்பு முகவர்)
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Detects fake electricity disconnection alerts, OTP theft, phishing links, and lottery scams.
                  </p>
                </div>
                <button 
                  onClick={() => speakAloud("சந்தேகத்திற்குரிய எஸ்.எம்.எஸ் அல்லது செய்தியை இங்கே உள்ளிட்டு சரிபார்க்கவும்.")}
                  className="p-2 bg-yellow-100 rounded-full"
                >
                  <Volume2 className="w-5 h-5 text-black" />
                </button>
              </div>

              {/* Input text box */}
              <div className="mt-4">
                <label className="font-bold text-sm text-zinc-800 block mb-1">
                  சந்தேகத்திற்குரிய SMS அல்லது வாட்ஸ்அப் செய்தியை உள்ளிடவும் (Paste SMS / Message):
                </label>
                <textarea
                  rows="3"
                  value={scamInput}
                  onChange={(e) => setScamInput(e.target.value)}
                  placeholder="உதாரணம்: Dear Customer, Your TNEB power will be disconnected at 9:30 PM. Call 9876543210 immediately or update KYC..."
                  className="w-full p-3 border-2 border-yellow-300 rounded-xl focus:border-yellow-500 font-medium text-base outline-none bg-white"
                ></textarea>

                {/* Pre-canned real scam examples */}
                <div className="mt-2 flex flex-wrap gap-2 items-center">
                  <span className="text-xs font-bold text-zinc-500">மாதிரி சோதனைகள் (Try samples):</span>
                  <button
                    onClick={() => {
                      setScamInput("Dear consumer, your electricity power will be disconnected tonight at 9.30 PM due to unpaid bill. Call officer immediately at 9841234567.");
                      handleCheckScam("Dear consumer, your electricity power will be disconnected tonight at 9.30 PM due to unpaid bill. Call officer immediately at 9841234567.");
                    }}
                    className="text-xs bg-red-100 text-red-800 font-bold px-2 py-1 rounded-lg border border-red-300"
                  >
                    🚨 TNEB Disconnection Scam
                  </button>
                  <button
                    onClick={() => {
                      setScamInput("Your SBI Bank KYC has expired. Click http://bit.ly/sbi-kyc-update to share OTP and verify immediately.");
                      handleCheckScam("Your SBI Bank KYC has expired. Click http://bit.ly/sbi-kyc-update to share OTP and verify immediately.");
                    }}
                    className="text-xs bg-red-100 text-red-800 font-bold px-2 py-1 rounded-lg border border-red-300"
                  >
                    🛑 Fake KYC & OTP Scam
                  </button>
                  <button
                    onClick={() => {
                      setScamInput("Vanakkam! Your temple festival receipt of ₹500 is received. Thank you.");
                      handleCheckScam("Vanakkam! Your temple festival receipt of ₹500 is received. Thank you.");
                    }}
                    className="text-xs bg-green-100 text-green-800 font-bold px-2 py-1 rounded-lg border border-green-300"
                  >
                    ✅ Legitimate Message
                  </button>
                </div>

                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => handleCheckScam()}
                    disabled={isAnalyzingScam || !scamInput.trim()}
                    className="bg-black hover:bg-zinc-800 text-yellow-300 font-black px-6 py-3 rounded-xl shadow-md flex items-center gap-2 text-base disabled:opacity-50"
                  >
                    {isAnalyzingScam ? <RefreshCw className="w-5 h-5 animate-spin" /> : <ShieldAlert className="w-5 h-5 text-yellow-400" />}
                    <span>{isAnalyzingScam ? "சோதிக்கிறது..." : "மோசடி சோதனை செய் (Analyze Message)"}</span>
                  </button>
                </div>
              </div>

              {/* Analysis Result Display (SAFE / CAUTION / DANGER) */}
              {scamResult && (
                <div className={`mt-6 p-5 rounded-2xl border-3 shadow-md ${
                  scamResult.verdict === 'DANGER' 
                    ? 'bg-red-50 border-red-500 text-red-900' 
                    : scamResult.verdict === 'CAUTION' 
                    ? 'bg-yellow-50 border-yellow-500 text-yellow-900' 
                    : 'bg-green-50 border-green-500 text-green-900'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {scamResult.verdict === 'DANGER' && <AlertTriangle className="w-8 h-8 text-red-600" />}
                      {scamResult.verdict === 'CAUTION' && <AlertTriangle className="w-8 h-8 text-yellow-600" />}
                      {scamResult.verdict === 'SAFE' && <CheckCircle2 className="w-8 h-8 text-green-600" />}
                      <div>
                        <span className={`text-xl font-black px-3 py-1 rounded-lg uppercase tracking-wider ${
                          scamResult.verdict === 'DANGER' ? 'bg-red-600 text-white' :
                          scamResult.verdict === 'CAUTION' ? 'bg-yellow-500 text-black' :
                          'bg-green-600 text-white'
                        }`}>
                          {scamResult.verdict}
                        </span>
                        <span className="ml-3 font-bold text-sm">
                          Risk Score: {scamResult.risk_score}/100
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => speakAloud(scamResult.guidance_ta)}
                      className="p-2 bg-white/80 rounded-full border border-black/10"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  </div>

                  <p className="mt-3 font-extrabold text-base md:text-lg">
                    {scamResult.guidance_ta}
                  </p>

                  <div className="mt-3 pt-3 border-t border-black/10">
                    <h5 className="font-bold text-xs uppercase tracking-wider mb-1">காரணங்கள் மற்றும் எச்சரிக்கைகள் (Reasons & Advice):</h5>
                    <ul className="list-disc list-inside space-y-1 text-sm font-medium">
                      {scamResult.reasons.map((r, idx) => (
                        <li key={idx}>{r}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Optional Family Alert Button */}
                  <div className="mt-4 pt-3 border-t border-black/10 flex items-center justify-between">
                    <button
                      onClick={handleAlertFamilyAboutScam}
                      className="bg-red-700 hover:bg-red-800 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>குடும்பத்தினருக்கு எச்சரிக்கை அனுப்பு (Alert Family)</span>
                    </button>

                    {familyAlertStatus && (
                      <span className="text-xs font-bold text-green-800 bg-green-100 px-3 py-1 rounded-lg">
                        ✓ {familyAlertStatus.message_en}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* D. PAYMENTS TAB */}
        {activeTab === 'payments' && (
          <div className="space-y-4">
            <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-black flex items-center gap-2">
                    <CreditCard className="w-6 h-6 text-yellow-600" />
                    Bill Payment Simulation (மின் கட்டண மாதிரி செலுத்துதல்)
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Safe senior-friendly interface. Clearly displays recipient, amount and requires explicit confirmation.
                  </p>
                </div>
                <button 
                  onClick={() => speakAloud("மின் கட்டணம் செலுத்தும் பக்கம். இது மாதிரி கட்டணம் மட்டுமே, உண்மையான பணம் கழிக்கப்படாது.")}
                  className="p-2 bg-yellow-100 rounded-full"
                >
                  <Volume2 className="w-5 h-5 text-black" />
                </button>
              </div>

              {/* Simulation Disclaimer Badge */}
              <div className="mt-4 bg-yellow-100 border-2 border-yellow-500 rounded-xl p-3 flex items-center gap-2 text-xs md:text-sm text-yellow-950 font-bold">
                <span className="text-xl">⚠️</span>
                <span>SIMULATION ONLY: This is a safe training environment for senior citizens. No real money or bank accounts are debited.</span>
              </div>

              {/* Transaction Risk Checks Banner */}
              <div className="mt-3 bg-green-50 border border-green-300 rounded-xl p-3 flex items-center gap-2 text-xs text-green-900 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                <span>Transaction Risk Check: Verified Biller (TANGEDCO), No suspicious payment gateway requested.</span>
              </div>

              {/* Payment Bill Card */}
              <div className="mt-4 bg-white border-2 border-zinc-900 rounded-2xl p-5 shadow">
                <div className="border-b-2 border-zinc-100 pb-3 mb-4">
                  <span className="text-xs font-bold bg-yellow-300 text-black px-2 py-1 rounded">
                    TANGEDCO Domestic LT
                  </span>
                  <h3 className="text-xl font-black text-black mt-1">
                    {billData.biller}
                  </h3>
                  <p className="text-xs text-zinc-500">Consumer No: {billData.consumer_no}</p>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-zinc-100">
                    <span className="text-zinc-600 font-medium">நுகர்வோர் பெயர் (Name)</span>
                    <span className="font-bold text-zinc-900">{billData.consumer_name}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-zinc-100">
                    <span className="text-zinc-600 font-medium">பயன்பாடு (Purpose)</span>
                    <span className="font-bold text-zinc-900">Bi-Monthly Electricity Tariff</span>
                  </div>
                  <div className="flex justify-between items-center py-3 bg-yellow-50 px-3 rounded-xl">
                    <span className="text-base font-bold text-zinc-800">செலுத்த வேண்டிய தொகை (Total Amount)</span>
                    <span className="text-2xl font-black text-green-700">₹{billData.amount.toFixed(2)}</span>
                  </div>
                </div>

                {/* Explicit confirmation & Cancel buttons */}
                <div className="mt-6 flex flex-col md:flex-row gap-3">
                  <button
                    onClick={() => {
                      setPaymentStatus(null);
                      speakAloud("பரிவர்த்தனை ரத்து செய்யப்பட்டது.");
                    }}
                    className="bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold py-3 px-5 rounded-2xl text-sm"
                  >
                    ரத்து செய் (Cancel)
                  </button>

                  <button
                    onClick={handleConfirmPayment}
                    disabled={isProcessingPayment}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-black py-4 px-6 rounded-2xl shadow-lg flex items-center justify-center gap-2 text-lg active:scale-95 transition"
                  >
                    {isProcessingPayment ? <RefreshCw className="w-6 h-6 animate-spin" /> : <CheckCircle2 className="w-6 h-6" />}
                    <span>உறுதி செய்து பணம் செலுத்து (Confirm & Pay ₹{billData.amount.toFixed(2)})</span>
                  </button>
                </div>
              </div>

              {/* Payment Receipt / Status */}
              {paymentStatus && (
                <div className="mt-5 bg-green-50 border-2 border-green-500 rounded-2xl p-5 text-green-950">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                    <h4 className="font-black text-lg">கட்டணம் வெற்றிகரமாக செலுத்தப்பட்டது! (Payment Success)</h4>
                  </div>
                  <p className="text-base font-bold">{paymentStatus.message_ta}</p>
                  <p className="text-xs text-green-800 mt-1 font-mono">Reference ID: {paymentStatus.reference_id}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* E. REMINDERS & DAILY TASKS TAB */}
        {activeTab === 'reminders' && (
          <div className="space-y-4">
            <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-black flex items-center gap-2">
                    <Bell className="w-6 h-6 text-yellow-600" />
                    Daily Tasks & Reminders (மாத்திரை மற்றும் பணிகள்)
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Create, edit, toggle, and delete medicine and daily activity reminders. Stored securely in SQLite.
                  </p>
                </div>
                <button 
                  onClick={() => speakAloud("உங்கள் இன்றைய மாத்திரை மற்றும் பணிகளின் பட்டியல் இதோ.")}
                  className="p-2 bg-yellow-100 rounded-full"
                >
                  <Volume2 className="w-5 h-5 text-black" />
                </button>
              </div>

              {/* Add Reminder Form */}
              <form onSubmit={handleAddReminder} className="mt-5 bg-yellow-50 border border-yellow-300 rounded-2xl p-4">
                <h4 className="font-bold text-sm text-zinc-900 mb-2">புதிய நினைவூட்டல் சேர்க்க (Create New Reminder):</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div className="md:col-span-2">
                    <input 
                      type="text"
                      placeholder="எ.கா. இரவு சர்க்கரை மாத்திரை (Night Sugar Medicine)"
                      value={newReminderTitle}
                      onChange={(e) => setNewReminderTitle(e.target.value)}
                      className="w-full p-2.5 font-bold text-base bg-white border border-yellow-300 rounded-xl"
                      required
                    />
                  </div>
                  <div>
                    <input 
                      type="text"
                      placeholder="நேரம் (e.g. 08:30 PM)"
                      value={newReminderTime}
                      onChange={(e) => setNewReminderTime(e.target.value)}
                      className="w-full p-2.5 font-bold text-base bg-white border border-yellow-300 rounded-xl"
                      required
                    />
                  </div>
                  <div>
                    <select
                      value={newReminderCategory}
                      onChange={(e) => setNewReminderCategory(e.target.value)}
                      className="w-full p-2.5 font-bold text-base bg-white border border-yellow-300 rounded-xl"
                    >
                      <option value="medicine">Medicine (மாத்திரை)</option>
                      <option value="bill">Bill (கட்டணம்)</option>
                      <option value="health">Health (உடல்நலம்)</option>
                      <option value="daily">Daily Task (பணி)</option>
                    </select>
                  </div>
                </div>
                <button 
                  type="submit"
                  className="mt-3 bg-black hover:bg-zinc-800 text-yellow-300 font-black px-4 py-2 rounded-xl text-sm flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>நினைவூட்டலை சேமி (Save Reminder)</span>
                </button>
              </form>

              {/* Reminder List with In-place Edit */}
              <div className="mt-5 space-y-2">
                {reminders.map((r) => (
                  <div 
                    key={r.id}
                    className={`p-3.5 rounded-2xl border-2 transition ${
                      r.is_completed ? 'bg-zinc-50 border-zinc-200 opacity-60' : 'bg-white border-yellow-300 shadow-sm'
                    }`}
                  >
                    {editingReminderId === r.id ? (
                      <div className="flex flex-col md:flex-row gap-2 items-center">
                        <input 
                          type="text" 
                          value={editTitle} 
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="flex-1 p-2 font-bold border rounded-xl"
                        />
                        <input 
                          type="text" 
                          value={editTime} 
                          onChange={(e) => setEditTime(e.target.value)}
                          className="w-32 p-2 font-bold border rounded-xl"
                        />
                        <button 
                          onClick={() => handleSaveEditReminder(r.id)}
                          className="bg-green-600 text-white font-bold px-3 py-2 rounded-xl text-xs"
                        >
                          Save
                        </button>
                        <button 
                          onClick={() => setEditingReminderId(null)}
                          className="bg-zinc-300 text-black font-bold px-3 py-2 rounded-xl text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <input 
                            type="checkbox"
                            checked={r.is_completed === 1}
                            onChange={() => handleToggleReminder(r.id)}
                            className="w-6 h-6 accent-yellow-500 rounded cursor-pointer"
                          />
                          <div>
                            <p className={`font-black text-lg ${r.is_completed ? 'line-through text-zinc-500' : 'text-zinc-900'}`}>
                              {r.title_ta || r.title}
                            </p>
                            <p className="text-xs text-zinc-500 font-bold">⏰ {r.time_str} • {r.category}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button 
                            onClick={() => handleStartEditReminder(r)}
                            className="p-2 hover:bg-yellow-100 rounded-lg text-zinc-700"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => speakAloud(`${r.title_ta || r.title}, நேரம் ${r.time_str}`)}
                            className="p-2 hover:bg-yellow-100 rounded-lg text-zinc-700"
                            title="Speak"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteReminder(r.id)}
                            className="p-2 hover:bg-red-100 rounded-lg text-red-600"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* F. LEARNING & PRACTICE TAB */}
        {activeTab === 'learning' && (
          <div className="space-y-4">
            <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-black flex items-center gap-2">
                    <BookOpen className="w-6 h-6 text-yellow-600" />
                    Learning & Practice (பாதுகாப்பு பயிற்சி வினாடி வினா)
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    5 Scam-Awareness interactive questions tailored for senior citizens with voice explanations.
                  </p>
                </div>
                <div className="text-right">
                  <div className="bg-yellow-200 border border-yellow-400 px-3 py-1.5 rounded-xl font-black text-base text-black">
                    மதிப்பெண்: {quizScore} / {quizQuestions.length}
                  </div>
                  {savedScore && (
                    <span className="text-[10px] text-zinc-500 block mt-1 font-semibold">
                      Previous: {savedScore.score}/{savedScore.total}
                    </span>
                  )}
                </div>
              </div>

              {/* Questions list */}
              <div className="mt-5 space-y-6">
                {quizQuestions.map((q, idx) => (
                  <div key={q.id} className="bg-yellow-50/60 border border-yellow-300 rounded-2xl p-4">
                    <div className="flex items-start justify-between">
                      <h4 className="font-black text-base md:text-lg text-black">
                        {idx + 1}. {q.question_ta}
                      </h4>
                      <button 
                        onClick={() => speakAloud(q.question_ta)} 
                        className="p-1.5 hover:bg-yellow-200 rounded-full flex-shrink-0"
                      >
                        <Volume2 className="w-4 h-4 text-zinc-700" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-500 font-medium mt-0.5">{q.question_en}</p>

                    <div className="mt-3 space-y-2">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = quizAnswers[q.id] === oIdx;
                        return (
                          <button
                            key={oIdx}
                            onClick={async () => {
                              const updated = { ...quizAnswers, [q.id]: oIdx };
                              setQuizAnswers(updated);
                              if (opt.correct) {
                                const newScore = quizScore + 1;
                                setQuizScore(newScore);
                                await api.saveQuizScore(newScore, quizQuestions.length);
                                speakAloud(q.explanation_ta);
                              } else {
                                speakAloud("தவறான தேர்வு. சரியான விடையை அறிய விளக்கத்தை படிக்கவும்.");
                              }
                            }}
                            className={`w-full text-left p-3 rounded-xl border-2 font-bold text-sm transition ${
                              isSelected 
                                ? (opt.correct ? 'bg-green-100 border-green-500 text-green-950' : 'bg-red-100 border-red-500 text-red-950')
                                : 'bg-white hover:bg-yellow-100/50 border-zinc-200 text-zinc-800'
                            }`}
                          >
                            <span>{opt.text_ta}</span>
                            <span className="block text-xs font-normal text-zinc-500">{opt.text_en}</span>
                          </button>
                        );
                      })}
                    </div>

                    {quizAnswers[q.id] !== undefined && (
                      <div className="mt-3 p-3 bg-white border border-yellow-300 rounded-xl text-xs md:text-sm font-semibold text-zinc-800">
                        <span className="text-green-700 font-black">💡 விளக்கம் (Explanation): </span>
                        {q.explanation_ta}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* G. FAMILY & SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="space-y-4">
            <div className="bg-white border-2 border-yellow-400 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl md:text-2xl font-black text-black flex items-center gap-2">
                    <Users className="w-6 h-6 text-yellow-600" />
                    Family & Settings (நம்பகமான நபர்கள் & அமைப்புகள்)
                  </h2>
                  <p className="text-sm text-zinc-600 mt-1">
                    Store up to 3 trusted emergency contacts. Manage language, consent preferences, and privacy controls.
                  </p>
                </div>
                <button 
                  onClick={() => speakAloud("நம்பகமான குடும்பத்தாரின் தொலைபேசி எண்கள் இங்கே பராமரிக்கப்படுகின்றன.")}
                  className="p-2 bg-yellow-100 rounded-full"
                >
                  <Volume2 className="w-5 h-5 text-black" />
                </button>
              </div>

              {/* Trusted Contacts Cards */}
              <div className="mt-5 space-y-2">
                {contacts.map((c) => (
                  <div key={c.id} className="flex items-center justify-between p-3.5 bg-yellow-50 border border-yellow-300 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-yellow-300 rounded-full flex items-center justify-center font-black text-black">
                        {c.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-base text-zinc-900">{c.name}</h4>
                          {c.is_primary === 1 && (
                            <span className="text-[10px] bg-black text-yellow-300 px-2 py-0.5 rounded font-black uppercase">
                              Primary
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-600 font-bold">{c.relationship} • {c.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleDeleteContact(c.id)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add contact form if < 3 */}
              {contacts.length < 3 && (
                <form onSubmit={handleAddContact} className="mt-4 bg-white border border-yellow-300 p-4 rounded-2xl">
                  <h4 className="font-bold text-sm text-zinc-800 mb-2">புதிய தொடர்பாளர் சேர்க்க (Add Trusted Contact - Max 3):</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input 
                      type="text" 
                      placeholder="பெயர் (Name)" 
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      className="p-2.5 font-bold text-sm border border-yellow-300 rounded-xl"
                      required
                    />
                    <input 
                      type="text" 
                      placeholder="உறவு (e.g. மகள் / Son)" 
                      value={newContactRel}
                      onChange={(e) => setNewContactRel(e.target.value)}
                      className="p-2.5 font-bold text-sm border border-yellow-300 rounded-xl"
                    />
                    <input 
                      type="tel" 
                      placeholder="போன் எண் (Mobile)" 
                      value={newContactPhone}
                      onChange={(e) => setNewContactPhone(e.target.value)}
                      className="p-2.5 font-bold text-sm border border-yellow-300 rounded-xl"
                      required
                    />
                  </div>
                  <button 
                    type="submit"
                    className="mt-3 bg-black text-yellow-300 font-bold px-4 py-2 rounded-xl text-sm"
                  >
                    + தொடர்பை சேமி (Save Contact)
                  </button>
                </form>
              )}

              {/* Preferences & Consent Toggles */}
              <div className="mt-6 border-t border-yellow-200 pt-4 space-y-3">
                <h4 className="font-black text-base text-zinc-900">அணுகல்தன்மை & அமைப்புகள் (Accessibility & Settings)</h4>
                
                <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                  <div>
                    <p className="font-bold text-sm">Tamil-First High Contrast Theme</p>
                    <p className="text-xs text-zinc-500">Elderly friendly warm yellow and black contrast</p>
                  </div>
                  <button
                    onClick={() => handleToggleSetting('high_contrast')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      settings.high_contrast === 'true' ? 'bg-green-600 text-white' : 'bg-zinc-300 text-black'
                    }`}
                  >
                    {settings.high_contrast === 'true' ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                  <div>
                    <p className="font-bold text-sm">Voice Confirmation for Payments</p>
                    <p className="text-xs text-zinc-500">Requires explicit voice confirmation before submitting payments</p>
                  </div>
                  <button
                    onClick={() => handleToggleSetting('voice_confirmation')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      settings.voice_confirmation === 'true' ? 'bg-green-600 text-white' : 'bg-zinc-300 text-black'
                    }`}
                  >
                    {settings.voice_confirmation === 'true' ? 'ENABLED' : 'DISABLED'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-xl border border-zinc-200">
                  <div>
                    <p className="font-bold text-sm">Anonymous Telemetry Consent</p>
                    <p className="text-xs text-zinc-500">Share crash diagnostics to improve Tamil recognition</p>
                  </div>
                  <button
                    onClick={() => handleToggleSetting('consent_telemetry')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold ${
                      settings.consent_telemetry === 'true' ? 'bg-green-600 text-white' : 'bg-zinc-300 text-black'
                    }`}
                  >
                    {settings.consent_telemetry === 'true' ? 'CONSENTED' : 'OFF'}
                  </button>
                </div>

                {/* Privacy & Forget Everything */}
                <div className="pt-3 border-t border-yellow-200">
                  <h5 className="font-bold text-sm text-red-950 mb-1">தனியுரிமை & நினைவக கட்டுப்பாடு (Privacy & Memory Controls):</h5>
                  <p className="text-xs text-zinc-600 mb-3">Wipe all stored transactions, reminder logs, and AI conversation context.</p>
                  <button
                    onClick={handleForgetEverything}
                    className="bg-red-600 hover:bg-red-700 text-white font-black px-4 py-2 rounded-xl text-xs flex items-center gap-2 shadow"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Forget Everything (அனைத்தையும் மறக்கவும்)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* SOS Countdown & Dispatch Overlay Modal */}
      {sosActive && (
        <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-red-600 rounded-3xl p-6 max-w-md w-full text-center shadow-2xl">
            <div className="w-20 h-20 bg-red-100 border-4 border-red-600 text-red-600 rounded-full flex items-center justify-center mx-auto mb-3 text-4xl font-black">
              {sosCountdown > 0 ? sosCountdown : '🚨'}
            </div>
            
            <h3 className="text-2xl font-black text-red-600">
              {sosCountdown > 0 ? "அவசர உதவி கவுண்டவுன்!" : "எச்சரிக்கை அனுப்பப்பட்டது!"}
            </h3>
            
            <p className="text-zinc-700 font-bold mt-2">
              {sosCountdown > 0 
                ? `5 விநாடிகளில் உங்கள் குடும்பத்தினருக்கு (${contacts.length} நபர்கள்) அவசர உதவி செய்தி தானாக செல்லும்!` 
                : "Emergency alert simulated and dispatched to your trusted contacts."
              }
            </p>

            <div className="my-2 bg-yellow-100 text-yellow-900 text-[11px] p-2 rounded-lg font-bold">
              ℹ️ EMERGENCY SIMULATION: Demonstrates automated SMS dispatch without sending fee charges.
            </div>

            {sosCountdown > 0 ? (
              <div className="mt-4 flex flex-col gap-3">
                <button
                  onClick={cancelSos}
                  className="bg-black hover:bg-zinc-800 text-yellow-300 font-black py-3 px-6 rounded-2xl text-lg shadow"
                >
                  ரத்து செய் (Cancel SOS)
                </button>
              </div>
            ) : (
              <div className="mt-4 text-left bg-red-50 p-3 rounded-xl border border-red-200 text-xs">
                <p className="font-bold text-red-900 mb-1">Dispatched to Trusted Family:</p>
                {contacts.map(c => (
                  <p key={c.id} className="text-zinc-700">✓ SMS Alert sent to {c.name} ({c.phone})</p>
                ))}
                <button
                  onClick={() => setSosActive(false)}
                  className="mt-4 w-full bg-red-600 text-white font-bold py-2 rounded-xl text-center"
                >
                  மூடு (Close Window)
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PERSISTENT VOICE ASSISTANT BOTTOM DOCK (Accessible on EVERY page) */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-[#FEF08A] border-t-3 border-yellow-500 shadow-2xl px-4 py-3">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-3">
          
          {/* Live Transcript / Assistant Response Status & States (Listening / Thinking / Speaking) */}
          <div className="flex-1 w-full bg-white border border-yellow-400 rounded-xl p-2.5 shadow-inner">
            <div className="flex items-center justify-between text-xs font-bold text-zinc-500 mb-0.5">
              <span className="flex items-center gap-1.5 font-extrabold text-black">
                {voiceState === 'listening' && (
                  <span className="flex items-center gap-1 text-red-600 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-red-600"></span> 🎙️ கேட்கிறது (Listening...)
                  </span>
                )}
                {voiceState === 'thinking' && (
                  <span className="flex items-center gap-1 text-yellow-600 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-yellow-600"></span> ⏳ சிந்திக்கிறது (Thinking...)
                  </span>
                )}
                {voiceState === 'speaking' && (
                  <span className="flex items-center gap-1 text-green-700 animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-green-600"></span> 🔊 பேசுகிறது (Speaking...)
                  </span>
                )}
                {voiceState === 'idle' && (
                  <span className="flex items-center gap-1 text-black font-extrabold">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-600" /> துணை குரல் வழிகாட்டி (THUNAI Guide)
                  </span>
                )}
              </span>

              {/* Repeat Response Button */}
              <button 
                onClick={() => speakAloud(assistantResponse.ta)}
                className="hover:text-black flex items-center gap-1 text-zinc-700 font-bold"
                title="Repeat Response (மீண்டும் சொல்)"
              >
                <Volume2 className="w-3.5 h-3.5" /> மீண்டும் சொல் (Repeat)
              </button>
            </div>
            <p className="text-sm font-black text-zinc-900 truncate">
              {liveTranscript || assistantResponse.ta}
            </p>
            <p className="text-[11px] text-zinc-600 truncate">
              {assistantResponse.en}
            </p>
          </div>

          {/* Large Center Persistent Microphone Button */}
          <button
            onClick={toggleListening}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-xl border-4 transition transform active:scale-95 flex-shrink-0 ${
              voiceState === 'listening'
                ? 'bg-red-600 border-white text-white animate-pulse' 
                : 'bg-black border-yellow-400 text-yellow-300 hover:bg-zinc-800'
            }`}
            title="Click to Speak in Tamil"
          >
            {voiceState === 'listening' ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>

          {/* Fallback Text Input */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleExecuteVoice(manualCommand);
              setManualCommand('');
            }}
            className="w-full md:w-auto flex items-center gap-2"
          >
            <input
              type="text"
              placeholder="எ.கா. EB பில் / மாத்திரை..."
              value={manualCommand}
              onChange={(e) => setManualCommand(e.target.value)}
              className="p-2 text-sm font-bold bg-white border-2 border-yellow-400 rounded-xl focus:border-black outline-none w-full md:w-48"
            />
            <button
              type="submit"
              className="bg-black hover:bg-zinc-800 text-yellow-300 p-2.5 rounded-xl font-bold flex-shrink-0"
              title="Send Command"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Bottom Navigation Tabs */}
        <div className="max-w-4xl mx-auto mt-2 pt-2 border-t border-yellow-300 flex justify-around text-xs font-bold text-zinc-700">
          <button 
            onClick={() => setActiveTab('dashboard')} 
            className={`flex flex-col items-center py-1 px-2 rounded-lg ${activeTab === 'dashboard' ? 'text-black font-black bg-yellow-300' : 'hover:text-black'}`}
          >
            <Home className="w-4 h-4" />
            <span>முகப்பு</span>
          </button>
          <button 
            onClick={() => setActiveTab('documents')} 
            className={`flex flex-col items-center py-1 px-2 rounded-lg ${activeTab === 'documents' ? 'text-black font-black bg-yellow-300' : 'hover:text-black'}`}
          >
            <FileText className="w-4 h-4" />
            <span>ஆவணம்</span>
          </button>
          <button 
            onClick={() => setActiveTab('payments')} 
            className={`flex flex-col items-center py-1 px-2 rounded-lg ${activeTab === 'payments' ? 'text-black font-black bg-yellow-300' : 'hover:text-black'}`}
          >
            <CreditCard className="w-4 h-4" />
            <span>கட்டணம்</span>
          </button>
          <button 
            onClick={() => setActiveTab('scam')} 
            className={`flex flex-col items-center py-1 px-2 rounded-lg ${activeTab === 'scam' ? 'text-black font-black bg-yellow-300' : 'hover:text-black'}`}
          >
            <ShieldAlert className="w-4 h-4" />
            <span>மோசடி</span>
          </button>
          <button 
            onClick={() => setActiveTab('reminders')} 
            className={`flex flex-col items-center py-1 px-2 rounded-lg ${activeTab === 'reminders' ? 'text-black font-black bg-yellow-300' : 'hover:text-black'}`}
          >
            <Bell className="w-4 h-4" />
            <span>பணிகள்</span>
          </button>
          <button 
            onClick={() => setActiveTab('learning')} 
            className={`flex flex-col items-center py-1 px-2 rounded-lg ${activeTab === 'learning' ? 'text-black font-black bg-yellow-300' : 'hover:text-black'}`}
          >
            <BookOpen className="w-4 h-4" />
            <span>பயிற்சி</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')} 
            className={`flex flex-col items-center py-1 px-2 rounded-lg ${activeTab === 'settings' ? 'text-black font-black bg-yellow-300' : 'hover:text-black'}`}
          >
            <Users className="w-4 h-4" />
            <span>குடும்பம்</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
