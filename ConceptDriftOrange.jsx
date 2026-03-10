import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, ScatterChart, Scatter, HeatmapChart, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { AlertCircle, TrendingDown, TrendingUp, Users, Book, BarChart3, Bell, LogOut, Upload, Send, CheckCircle, Clock, Activity, Zap, Menu, X, Settings, Eye, EyeOff, Mail, Lock, User, Home, LogIn } from 'lucide-react';

// ==================== DRIFT DETECTION ALGORITHMS ====================

class ADWINDriftDetector {
  constructor(delta = 0.002, max_buckets = 5) {
    this.delta = delta;
    this.max_buckets = max_buckets;
    this.buckets = [];
    this.total_weight = 0;
    this.drift_score = 0;
    this.width = 0;
  }

  add_element(value) {
    this.buckets.push({ value, weight: 1, timestamp: Date.now() });
    this.total_weight += 1;
    this.width += 1;

    if (this.buckets.length > this.max_buckets) {
      this.buckets.shift();
    }

    this.compute_drift();
    return this.drift_score;
  }

  compute_drift() {
    if (this.width < 10) {
      this.drift_score = 0;
      return;
    }

    const values = this.buckets.map(b => b.value);
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
    const stddev = Math.sqrt(variance);

    const recent = values.slice(-3);
    const recent_mean = recent.reduce((a, b) => a + b, 0) / recent.length;
    const change = Math.abs(recent_mean - mean) / (stddev + 1e-6);

    this.drift_score = Math.min(1, change / 5);
  }

  get_drift_score() {
    return this.drift_score;
  }
}

// ==================== DATA GENERATION ====================

const generateSyntheticStudentData = (num_students = 30, num_records = 100) => {
  const students = [];
  const concepts = ['Recursion', 'Dynamic Programming', 'Sorting', 'Graphs', 'Trees', 'Hashing'];
  const firstNames = ['Arjun', 'Priya', 'Rohan', 'Aisha', 'Vikram', 'Neha', 'Amit', 'Divya', 'Karan', 'Shreya'];
  const lastNames = ['Kumar', 'Singh', 'Patel', 'Sharma', 'Verma', 'Gupta', 'Mishra', 'Nair', 'Rao', 'Joshi'];

  for (let i = 0; i < num_students; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    
    const records = [];
    let baseline_accuracy = 0.7 + Math.random() * 0.2;
    let drift_occurs_at = 50 + Math.floor(Math.random() * 20);
    let has_drift = Math.random() > 0.6;

    for (let j = 0; j < num_records; j++) {
      let accuracy = baseline_accuracy;
      let retry_count = 2;
      let time_taken = 300 + Math.random() * 200;

      if (has_drift && j > drift_occurs_at) {
        accuracy = Math.max(0.1, baseline_accuracy - 0.3 - Math.random() * 0.2);
        retry_count = 5 + Math.random() * 4;
        time_taken = 100 + Math.random() * 150;
      }

      accuracy += (Math.random() - 0.5) * 0.1;
      accuracy = Math.max(0, Math.min(1, accuracy));

      records.push({
        timestamp: Date.now() + j * 86400000,
        quiz_score: Math.floor(accuracy * 100),
        concept_topic: concepts[Math.floor(Math.random() * concepts.length)],
        time_taken: Math.floor(time_taken),
        attempts: Math.floor(1 + Math.random() * 3),
        retry_count: Math.floor(retry_count),
        accuracy: parseFloat(accuracy.toFixed(2))
      });
    }

    students.push({
      student_id: `STU${String(i).padStart(3, '0')}`,
      name: `${firstName} ${lastName}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@university.edu`,
      avatar: `https://i.pravatar.cc/150?img=${i}`,
      records: records.slice(-50),
      has_drift: has_drift,
      drift_score: 0
    });
  }

  return students;
};

// ==================== COMPONENTS ====================

const Avatar = ({ name, email, avatar, size = 'md' }) => {
  const sizeMap = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-16 h-16' };
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();
  
  const colors = ['bg-orange-500', 'bg-orange-600', 'bg-amber-500', 'bg-amber-600', 'bg-yellow-500', 'bg-yellow-600'];
  const colorIndex = name.charCodeAt(0) % colors.length;
  
  return (
    <div className={`${sizeMap[size]} rounded-full flex items-center justify-center font-bold text-white ${colors[colorIndex]} overflow-hidden border-2 border-white/20 cursor-pointer hover:border-white/50 transition-all`}>
      {avatar ? <img src={avatar} alt={name} className="w-full h-full" /> : initials}
    </div>
  );
};

const LandingPage = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-orange-800 to-amber-900 text-white overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(68,68,68,.2)_25%,rgba(68,68,68,.2)_50%,transparent_50%,transparent_75%,rgba(68,68,68,.2)_75%,rgba(68,68,68,.2))] bg-[length:60px_60px] animate-pulse"></div>
      </div>

      <nav className="relative z-10 flex justify-between items-center p-8 backdrop-blur-sm border-b border-white/10">
        <div className="flex items-center gap-3 hover:scale-105 transition-transform cursor-pointer" onClick={() => onNavigate('landing')}>
          <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-amber-600 rounded-lg flex items-center justify-center font-bold text-sm">DW</div>
          <span className="text-xl font-bold tracking-tight">DriftWatch AI</span>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => onNavigate('login')}
            className="px-6 py-2 text-white hover:text-orange-300 transition-colors font-medium flex items-center gap-2"
          >
            <LogIn className="w-4 h-4" /> Sign In
          </button>
          <button
            onClick={() => onNavigate('login')}
            className="px-6 py-2 bg-gradient-to-r from-orange-500 to-amber-600 rounded-lg font-semibold hover:shadow-lg hover:shadow-orange-500/50 transition-all active:scale-95"
          >
            Get Started
          </button>
        </div>
      </nav>

      <div className="relative z-10 max-w-6xl mx-auto px-8 py-20">
        <div className="space-y-6 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-6xl font-bold tracking-tight leading-tight">
            Detect Learning Drift <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent animate-pulse">Before It's Too Late</span>
          </h1>
          <p className="text-xl text-gray-200 max-w-2xl leading-relaxed">
            Advanced AI-powered concept drift detection for digital learning platforms. Identify when students lose understanding and intervene with precision.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Zap, label: 'Real-time Detection', desc: 'Identify behavioral shifts instantly' },
            { icon: BarChart3, label: 'Deep Analytics', desc: 'Understand performance patterns' },
            { icon: Bell, label: 'Smart Alerts', desc: 'Actionable instructor notifications' }
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-orange-400/50 transition-all hover:scale-105 duration-300 cursor-pointer">
              <item.icon className="w-8 h-8 text-orange-400 mb-4" />
              <h3 className="font-semibold mb-2">{item.label}</h3>
              <p className="text-sm text-gray-300">{item.desc}</p>
            </div>
          ))}
        </div>

        <button
          onClick={() => onNavigate('login')}
          className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-600 rounded-lg font-bold text-lg hover:shadow-2xl hover:shadow-orange-500/50 transition-all active:scale-95"
        >
          Launch Platform →
        </button>
      </div>
    </div>
  );
};

const LoginPage = ({ onNavigate, onLogin }) => {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    
    setTimeout(() => {
      if (email && password.length >= 6) {
        onLogin({ role, email, name: email.split('@')[0] });
        onNavigate(role === 'student' ? 'student-dashboard' : 'instructor-dashboard');
      } else {
        setError('Invalid credentials');
      }
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-orange-800 to-amber-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-in fade-in duration-500">
        <button
          onClick={() => onNavigate('landing')}
          className="mb-6 text-orange-300 hover:text-orange-200 transition-colors flex items-center gap-2"
        >
          ← Back
        </button>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 space-y-8 text-white">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Welcome Back</h1>
            <p className="text-gray-300">Sign in to DriftWatch AI</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-300">I am a</label>
              <div className="grid grid-cols-2 gap-3">
                {['student', 'instructor'].map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`py-3 px-4 rounded-lg font-medium transition-all ${
                      role === r
                        ? 'bg-gradient-to-r from-orange-500 to-amber-600 text-white scale-105'
                        : 'bg-white/5 text-gray-300 border border-white/10 hover:border-white/20'
                    }`}
                  >
                    {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Mail className="w-4 h-4" /> Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/20 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <Lock className="w-4 h-4" /> Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-300 text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-orange-500 to-amber-600 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-orange-500/50 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <div className="animate-spin">⚙️</div> : 'Sign In'}
            </button>
          </form>

          <div className="pt-6 border-t border-white/10">
            <p className="text-sm text-gray-400 text-center">Demo Mode: Any email & 6+ char password</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StudentDashboard = ({ user, students, onNavigate, onLogout }) => {
  const [currentStudent, setCurrentStudent] = useState(() => students.find(s => s.email === user.email) || students[0]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const drift = (() => {
    const detector = new ADWINDriftDetector();
    const accuracies = currentStudent.records.map(r => r.accuracy);
    accuracies.forEach(acc => detector.add_element(acc));
    const recent_records = currentStudent.records.slice(-10);
    const recent_accuracy = recent_records.reduce((sum, r) => sum + r.accuracy, 0) / recent_records.length;
    const overall_accuracy = accuracies.reduce((sum, a) => sum + a, 0) / accuracies.length;
    return {
      drift_score: detector.get_drift_score(),
      recent_accuracy,
      overall_accuracy,
      trend: recent_accuracy < overall_accuracy ? 'declining' : 'stable',
      retry_trend: recent_records.reduce((sum, r) => sum + r.retry_count, 0) / recent_records.length
    };
  })();

  const accuracyData = currentStudent.records.map((r, i) => ({ index: i, accuracy: r.accuracy * 100, quiz_score: r.quiz_score }));
  const conceptData = currentStudent.records.reduce((acc, r) => {
    const exists = acc.find(c => c.name === r.concept_topic);
    if (exists) {
      exists.accuracy += r.accuracy;
      exists.count += 1;
    } else {
      acc.push({ name: r.concept_topic, accuracy: r.accuracy, count: 1 });
    }
    return acc;
  }, []).map(c => ({ ...c, accuracy: (c.accuracy / c.count * 100).toFixed(1) }));

  const handleLogout = () => {
    setNotifications([{ id: Date.now(), type: 'info', message: 'Logged out successfully' }]);
    setTimeout(() => {
      onLogout();
      onNavigate('landing');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-orange-800 to-amber-900 text-white flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white/5 border-r border-white/10 backdrop-blur-xl transition-all duration-300 fixed h-screen left-0 top-0 z-40 flex flex-col`}>
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen && <span className="font-bold">Menu</span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hover:bg-white/10 p-2 rounded transition-colors">
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { icon: Home, label: 'Dashboard', id: 'dashboard' },
            { icon: BarChart3, label: 'Analytics', id: 'analytics' },
            { icon: Bell, label: 'Alerts', id: 'alerts' },
            { icon: Settings, label: 'Settings', id: 'settings' }
          ].map(item => (
            <button
              key={item.id}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
              title={item.label}
            >
              <item.icon className="w-5 h-5" />
              {sidebarOpen && <span className="text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <button
            onClick={() => setShowProfile(true)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors group"
          >
            <Avatar name={currentStudent.name} avatar={currentStudent.avatar} size="sm" />
            {sidebarOpen && <div className="text-left flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentStudent.name}</p>
              <p className="text-xs text-gray-400 truncate">{currentStudent.student_id}</p>
            </div>}
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 ${sidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300`}>
        <nav className="backdrop-blur-xl border-b border-white/10 sticky top-0 z-20 p-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Your Dashboard</h1>
          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-white/10 rounded-lg transition-colors">
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>}
            </button>
            <button
              onClick={() => setShowProfile(true)}
              className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <Avatar name={currentStudent.name} avatar={currentStudent.avatar} size="sm" />
              <span className="hidden sm:inline text-sm font-medium">{currentStudent.name}</span>
            </button>
          </div>
        </nav>

        <div className="p-8 space-y-8 max-w-7xl">
          {/* Profile Modal */}
          {showProfile && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowProfile(false)}>
              <div className="bg-orange-900 rounded-2xl p-8 max-w-md w-full border border-white/10 animate-in fade-in scale-95 duration-200" onClick={e => e.stopPropagation()}>
                <div className="flex items-center gap-4 mb-6">
                  <Avatar name={currentStudent.name} avatar={currentStudent.avatar} size="lg" />
                  <div>
                    <h2 className="text-xl font-bold">{currentStudent.name}</h2>
                    <p className="text-gray-400">{currentStudent.student_id}</p>
                  </div>
                </div>
                <div className="space-y-3 mb-6">
                  <div>
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="text-sm">{currentStudent.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Overall Accuracy</p>
                    <p className="text-sm">{(drift.overall_accuracy * 100).toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Drift Status</p>
                    <p className="text-sm">{drift.drift_score > 0.4 ? '⚠️ At Risk' : '✅ Stable'}</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowProfile(false)}
                  className="w-full py-2 bg-gradient-to-r from-orange-500 to-amber-600 rounded-lg font-medium hover:shadow-lg transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Drift Alert */}
          {drift.drift_score > 0.4 && (
            <div className="p-6 rounded-xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/50 backdrop-blur-sm animate-in slide-in-from-top duration-500">
              <div className="flex items-start gap-4">
                <AlertCircle className="w-6 h-6 text-orange-400 flex-shrink-0 mt-1 animate-pulse" />
                <div>
                  <h3 className="font-semibold text-orange-300 mb-2">⚠️ Learning Pattern Change Detected</h3>
                  <p className="text-orange-200 text-sm mb-4">Your instructor has been notified. Consider reviewing recent concepts or reaching out for support.</p>
                  <div className="text-xs text-orange-300">Drift Score: {(drift.drift_score * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>
          )}

          {/* Stats Grid */}
          <div className="grid md:grid-cols-4 gap-6 animate-in fade-in duration-500">
            {[
              { label: 'Current Accuracy', value: (drift.recent_accuracy * 100).toFixed(1) + '%', icon: CheckCircle, color: 'from-green-500' },
              { label: 'Overall Average', value: (drift.overall_accuracy * 100).toFixed(1) + '%', icon: Activity, color: 'from-orange-500' },
              { label: 'Drift Score', value: (drift.drift_score * 100).toFixed(1), icon: TrendingDown, color: 'from-red-500' },
              { label: 'Retry Count', value: Math.round(drift.retry_trend), icon: Clock, color: 'from-amber-500' }
            ].map((stat, i) => (
              <div key={i} className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-orange-400/50 transition-all hover:scale-105 duration-300 cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color} to-transparent group-hover:scale-110 transition-transform`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-1">{stat.label}</p>
                <p className="text-3xl font-bold">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-orange-400/50 transition-all">
              <h3 className="text-lg font-semibold mb-6">📊 Accuracy Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={accuracyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis dataKey="index" stroke="rgba(255,255,255,0.5)" />
                  <YAxis stroke="rgba(255,255,255,0.5)" />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                  <Line type="monotone" dataKey="accuracy" stroke="#f97316" strokeWidth={3} dot={{ fill: '#f97316', r: 4 }} isAnimationActive={true} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-orange-400/50 transition-all">
              <h3 className="text-lg font-semibold mb-6">🎯 Concept Mastery</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={conceptData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                  <XAxis type="number" stroke="rgba(255,255,255,0.5)" domain={[0, 100]} />
                  <YAxis dataKey="name" type="category" width={80} stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                  <Bar dataKey="accuracy" fill="#f97316" radius={[0, 8, 8, 0]} isAnimationActive={true} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
            <h3 className="text-lg font-semibold mb-6">📝 Recent Activity</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {currentStudent.records.slice(-10).reverse().map((record, i) => (
                <div key={i} className="p-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all flex justify-between items-center group cursor-pointer">
                  <div>
                    <p className="font-medium group-hover:text-orange-400 transition-colors">{record.concept_topic}</p>
                    <p className="text-sm text-gray-400">{record.attempts} attempt{record.attempts > 1 ? 's' : ''}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-orange-400">{record.quiz_score}%</p>
                    <p className="text-xs text-gray-400">{Math.round(record.time_taken / 60)}m</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="fixed top-6 right-6 z-50 space-y-3">
        {notifications.map(notif => (
          <div key={notif.id} className="p-4 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300 text-sm animate-in slide-in-from-right duration-300 max-w-xs">
            ✓ {notif.message}
          </div>
        ))}
      </div>
    </div>
  );
};

const InstructorDashboard = ({ students, onNavigate, onLogout }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showProfile, setShowProfile] = useState(false);

  const analyzedStudents = students.map(s => {
    const detector = new ADWINDriftDetector();
    const accuracies = s.records.map(r => r.accuracy);
    accuracies.forEach(acc => detector.add_element(acc));
    const recent_records = s.records.slice(-10);
    const recent_accuracy = recent_records.reduce((sum, r) => sum + r.accuracy, 0) / recent_records.length;
    const overall_accuracy = accuracies.reduce((sum, a) => sum + a, 0) / accuracies.length;
    return {
      ...s,
      drift: {
        drift_score: detector.get_drift_score(),
        recent_accuracy,
        overall_accuracy,
        trend: recent_accuracy < overall_accuracy ? 'declining' : 'stable',
        retry_trend: recent_records.reduce((sum, r) => sum + r.retry_count, 0) / recent_records.length
      }
    };
  }).sort((a, b) => b.drift.drift_score - a.drift.drift_score);

  const alertStudents = analyzedStudents.filter(s => s.drift.drift_score > 0.4);
  const classAvgAccuracy = analyzedStudents.reduce((sum, s) => sum + s.drift.overall_accuracy, 0) / analyzedStudents.length;

  const driftScoresData = analyzedStudents.map(s => ({
    name: s.student_id.substring(3),
    drift_score: (s.drift.drift_score * 100).toFixed(1),
    accuracy: (s.drift.recent_accuracy * 100).toFixed(1)
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-orange-800 to-amber-900 text-white flex">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-white/5 border-r border-white/10 backdrop-blur-xl transition-all duration-300 fixed h-screen left-0 top-0 z-40 flex flex-col`}>
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          {sidebarOpen && <span className="font-bold text-sm">Instructor Panel</span>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hover:bg-white/10 p-2 rounded transition-colors">
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { icon: BarChart3, label: 'Overview', id: 'overview' },
            { icon: Bell, label: 'Alerts', id: 'alerts' },
            { icon: Book, label: 'Concepts', id: 'concepts' },
            { icon: Users, label: 'Students', id: 'students' }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id ? 'bg-orange-500/20 border border-orange-500/50' : 'hover:bg-white/10'
              }`}
              title={item.label}
            >
              <item.icon className="w-5 h-5" />
              {sidebarOpen && <span className="text-sm">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="text-sm">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 ${sidebarOpen ? 'ml-64' : 'ml-20'} transition-all duration-300`}>
        <nav className="backdrop-blur-xl border-b border-white/10 sticky top-0 z-20 p-6 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Class Analytics</h1>
          <button
            onClick={() => setShowProfile(true)}
            className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Avatar name="Instructor" avatar="https://i.pravatar.cc/150?img=99" size="sm" />
            <span className="hidden sm:inline text-sm font-medium">Prof. Smith</span>
          </button>
        </nav>

        <div className="p-8 space-y-8 max-w-7xl">
          {/* Key Metrics */}
          <div className="grid md:grid-cols-4 gap-6 animate-in fade-in duration-500">
            {[
              { label: 'Total Students', value: analyzedStudents.length, icon: Users, color: 'from-orange-500' },
              { label: 'Class Avg Accuracy', value: (classAvgAccuracy * 100).toFixed(1) + '%', icon: CheckCircle, color: 'from-green-500' },
              { label: 'At-Risk Students', value: alertStudents.length, icon: AlertCircle, color: 'from-red-500' },
              { label: 'Concepts Taught', value: 6, icon: Book, color: 'from-amber-500' }
            ].map((metric, i) => (
              <div key={i} className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-orange-400/50 transition-all hover:scale-105 duration-300 cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${metric.color} to-transparent group-hover:scale-110 transition-transform`}>
                    <metric.icon className="w-5 h-5" />
                  </div>
                </div>
                <p className="text-sm text-gray-400 mb-1">{metric.label}</p>
                <p className="text-3xl font-bold">{metric.value}</p>
              </div>
            ))}
          </div>

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                <h3 className="text-lg font-semibold mb-6">📊 Student Drift Scores</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={driftScoresData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.5)" angle={-45} textAnchor="end" height={80} />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }} />
                    <Bar dataKey="drift_score" fill="#ef4444" radius={[8, 8, 0, 0]} isAnimationActive={true} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <h3 className="text-lg font-semibold mb-6">📈 Accuracy Distribution</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Excellent (80+%)', value: analyzedStudents.filter(s => s.drift.recent_accuracy >= 0.8).length },
                          { name: 'Good (60-80%)', value: analyzedStudents.filter(s => s.drift.recent_accuracy >= 0.6 && s.drift.recent_accuracy < 0.8).length },
                          { name: 'Needs Help (<60%)', value: analyzedStudents.filter(s => s.drift.recent_accuracy < 0.6).length }
                        ]}
                        cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={100} fill="#8884d8" dataKey="value"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#8b5cf6" />
                        <Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <h3 className="text-lg font-semibold mb-6">⚠️ Drift Status</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Stable', value: analyzedStudents.filter(s => s.drift.drift_score < 0.3).length },
                          { name: 'Warning', value: analyzedStudents.filter(s => s.drift.drift_score >= 0.3 && s.drift.drift_score < 0.6).length },
                          { name: 'High Drift', value: analyzedStudents.filter(s => s.drift.drift_score >= 0.6).length }
                        ]}
                        cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}`} outerRadius={100} fill="#8884d8" dataKey="value"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#f59e0b" />
                        <Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {/* ALERTS TAB */}
          {activeTab === 'alerts' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <div className="p-6 rounded-xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/50">
                <h3 className="text-lg font-semibold text-orange-300 mb-2">🚨 {alertStudents.length} Students Showing Drift</h3>
                <p className="text-orange-200 text-sm">Immediate intervention recommended</p>
              </div>

              <div className="space-y-4">
                {alertStudents.map(student => (
                  <div
                    key={student.student_id}
                    className="p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-orange-500/50 transition-all cursor-pointer group"
                    onClick={() => setSelectedStudent(student)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <Avatar name={student.name} avatar={student.avatar} size="md" />
                        <div>
                          <h4 className="font-semibold text-lg group-hover:text-orange-400 transition-colors">{student.name}</h4>
                          <p className="text-sm text-gray-400">{student.student_id} • {student.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-orange-400">{(student.drift.drift_score * 100).toFixed(1)}</div>
                        <p className="text-xs text-gray-400">Drift Score</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Recent Accuracy</span>
                        <span className={student.drift.recent_accuracy < 0.6 ? 'text-red-400 font-semibold' : 'text-orange-400'}>{(student.drift.recent_accuracy * 100).toFixed(1)}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Retry Count</span>
                        <span className="text-amber-400">{Math.round(student.drift.retry_trend)} attempts</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Trend</span>
                        <span className={student.drift.trend === 'declining' ? 'text-red-400 font-semibold' : 'text-green-400'}>
                          {student.drift.trend === 'declining' ? '📉 Declining' : '📈 Stable'}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button className="flex-1 px-4 py-2 bg-orange-600/50 hover:bg-orange-600 rounded-lg text-sm font-medium transition-all active:scale-95">
                        📅 Schedule
                      </button>
                      <button className="flex-1 px-4 py-2 bg-amber-600/50 hover:bg-amber-600 rounded-lg text-sm font-medium transition-all active:scale-95">
                        📚 Assign
                      </button>
                      <button className="flex-1 px-4 py-2 bg-orange-600/50 hover:bg-orange-600 rounded-lg text-sm font-medium transition-all active:scale-95">
                        💬 Message
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STUDENTS TAB */}
          {activeTab === 'students' && (
            <div className="space-y-4 animate-in fade-in duration-500">
              <div className="grid gap-4">
                {analyzedStudents.map(student => (
                  <div key={student.student_id} className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm hover:border-orange-400/50 transition-all hover:bg-white/10 cursor-pointer group">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <Avatar name={student.name} avatar={student.avatar} size="md" />
                        <div className="flex-1">
                          <h4 className="font-semibold group-hover:text-orange-400 transition-colors">{student.name}</h4>
                          <p className="text-xs text-gray-400">{student.email}</p>
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="text-sm font-semibold">{(student.drift.recent_accuracy * 100).toFixed(1)}% Accuracy</p>
                        <p className={`text-xs font-medium ${
                          student.drift.drift_score < 0.3 ? 'text-green-400' :
                          student.drift.drift_score < 0.6 ? 'text-yellow-400' :
                          'text-orange-400'
                        }`}>
                          {student.drift.drift_score < 0.3 ? '✅ Stable' :
                           student.drift.drift_score < 0.6 ? '⚠️ Warning' :
                           '🚨 High Drift'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowProfile(false)}>
          <div className="bg-orange-900 rounded-2xl p-8 max-w-md w-full border border-white/10 animate-in fade-in scale-95 duration-200" onClick={e => e.stopPropagation()}>
            <h2 className="text-2xl font-bold mb-6">Instructor Profile</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-gray-400">Name</p>
                <p className="text-sm font-medium">Prof. James Smith</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Email</p>
                <p className="text-sm font-medium">james.smith@university.edu</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Students Monitored</p>
                <p className="text-sm font-medium">{analyzedStudents.length}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">At-Risk Count</p>
                <p className="text-sm font-medium text-orange-400">{alertStudents.length}</p>
              </div>
            </div>
            <button
              onClick={() => setShowProfile(false)}
              className="w-full mt-6 py-2 bg-gradient-to-r from-orange-500 to-amber-600 rounded-lg font-medium hover:shadow-lg transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ==================== MAIN APP ====================

export default function ConceptDriftDetectionAppOrange() {
  const [page, setPage] = useState('landing');
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState(() => generateSyntheticStudentData(30, 100));

  const handleLogin = (credentials) => {
    setUser(credentials);
  };

  const handleLogout = () => {
    setUser(null);
    setPage('login');
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {page === 'landing' && <LandingPage onNavigate={setPage} />}
      {page === 'login' && <LoginPage onNavigate={setPage} onLogin={handleLogin} />}
      {page === 'student-dashboard' && user && <StudentDashboard user={user} students={students} onNavigate={setPage} onLogout={handleLogout} />}
      {page === 'instructor-dashboard' && user && <InstructorDashboard students={students} onNavigate={setPage} onLogout={handleLogout} />}
    </div>
  );
}
