import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { AlertCircle, CheckCircle, Clock, Users, FileText, TrendingUp, Moon, Sun, Bell, LogOut, Upload, Search, Filter } from 'lucide-react';

// Initial dummy data
const initializeData = () => {
  if (!localStorage.getItem('fraudUsers')) {
    const users = [
      { id: 1, email: 'admin@fraud.com', password: 'admin123', role: 'Admin', name: 'Admin User', status: 'active' },
      { id: 2, email: 'analyst@fraud.com', password: 'analyst123', role: 'Fraud Analyst', name: 'John Analyst', status: 'active' },
      { id: 3, email: 'investigator@fraud.com', password: 'inv123', role: 'Investigator', name: 'Sarah Investigator', status: 'active' },
      { id: 4, email: 'customer@fraud.com', password: 'cust123', role: 'Customer', name: 'Mike Customer', status: 'active' }
    ];
    localStorage.setItem('fraudUsers', JSON.stringify(users));
  }

  if (!localStorage.getItem('fraudCases')) {
    const cases = [
      { id: 1, customerId: 4, transactionId: 'TXN001', fraudType: 'Credit Card Fraud', description: 'Unauthorized transaction on my card', status: 'Under Review', assignedTo: null, createdAt: '2025-10-01', screenshot: null },
      { id: 2, customerId: 4, transactionId: 'TXN002', fraudType: 'Identity Theft', description: 'Someone opened account in my name', status: 'In Progress', assignedTo: 2, createdAt: '2025-09-28', screenshot: null },
      { id: 3, customerId: 4, transactionId: 'TXN003', fraudType: 'Phishing', description: 'Received suspicious email asking for details', status: 'Resolved', assignedTo: 3, createdAt: '2025-09-25', screenshot: null }
    ];
    localStorage.setItem('fraudCases', JSON.stringify(cases));
  }

  if (!localStorage.getItem('fraudFeedback')) {
    localStorage.setItem('fraudFeedback', JSON.stringify([]));
  }
};

const App = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [currentPage, setCurrentPage] = useState('landing');
  const [currentUser, setCurrentUser] = useState(null);
  const [notification, setNotification] = useState(null);
  const [users, setUsers] = useState([]);
  const [cases, setCases] = useState([]);
  const [feedback, setFeedback] = useState([]);

  useEffect(() => {
    initializeData();
    loadData();
  }, []);

  const loadData = () => {
    setUsers(JSON.parse(localStorage.getItem('fraudUsers') || '[]'));
    setCases(JSON.parse(localStorage.getItem('fraudCases') || '[]'));
    setFeedback(JSON.parse(localStorage.getItem('fraudFeedback') || '[]'));
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleLogin = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password && u.status === 'active');
    if (user) {
      setCurrentUser(user);
      setCurrentPage(user.role.toLowerCase().replace(' ', '_'));
      showNotification(`Welcome back, ${user.name}!`);
    } else {
      showNotification('Invalid credentials or account inactive', 'error');
    }
  };

  const handleSignup = (formData) => {
    const newUser = {
      id: users.length + 1,
      ...formData,
      status: 'active'
    };
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('fraudUsers', JSON.stringify(updatedUsers));
    showNotification('Account created successfully! Please login.');
    setCurrentPage('login');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentPage('landing');
    showNotification('Logged out successfully');
  };

  const reportCase = (caseData) => {
    const newCase = {
      id: cases.length + 1,
      customerId: currentUser.id,
      ...caseData,
      status: 'Under Review',
      assignedTo: null,
      createdAt: new Date().toISOString().split('T')[0]
    };
    const updatedCases = [...cases, newCase];
    setCases(updatedCases);
    localStorage.setItem('fraudCases', JSON.stringify(updatedCases));
    showNotification('Case reported successfully!');
  };

  const updateCaseStatus = (caseId, newStatus, assignedTo = null) => {
    const updatedCases = cases.map(c => 
      c.id === caseId ? { ...c, status: newStatus, assignedTo } : c
    );
    setCases(updatedCases);
    localStorage.setItem('fraudCases', JSON.stringify(updatedCases));
    showNotification('Case updated successfully!');
  };

  const toggleUserStatus = (userId) => {
    const updatedUsers = users.map(u => 
      u.id === userId ? { ...u, status: u.status === 'active' ? 'blocked' : 'active' } : u
    );
    setUsers(updatedUsers);
    localStorage.setItem('fraudUsers', JSON.stringify(updatedUsers));
    showNotification('User status updated!');
  };

  const submitFeedback = (feedbackData) => {
    const newFeedback = {
      id: feedback.length + 1,
      userId: currentUser.id,
      ...feedbackData,
      date: new Date().toISOString().split('T')[0]
    };
    const updatedFeedback = [...feedback, newFeedback];
    setFeedback(updatedFeedback);
    localStorage.setItem('fraudFeedback', JSON.stringify(updatedFeedback));
    showNotification('Thank you for your feedback!');
  };

  const bgClass = darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900';
  const cardClass = darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900';

  return (
    <div className={`min-h-screen ${bgClass} transition-colors duration-300`}>
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-lg ${
          notification.type === 'error' ? 'bg-red-500' : 'bg-green-500'
        } text-white animate-pulse`}>
          {notification.message}
        </div>
      )}

      {currentPage === 'landing' && <LandingPage setCurrentPage={setCurrentPage} darkMode={darkMode} setDarkMode={setDarkMode} />}
      {currentPage === 'login' && <LoginPage handleLogin={handleLogin} setCurrentPage={setCurrentPage} darkMode={darkMode} cardClass={cardClass} />}
      {currentPage === 'signup' && <SignupPage handleSignup={handleSignup} setCurrentPage={setCurrentPage} darkMode={darkMode} cardClass={cardClass} />}
      {currentPage === 'customer' && <CustomerPanel currentUser={currentUser} cases={cases} reportCase={reportCase} submitFeedback={submitFeedback} handleLogout={handleLogout} darkMode={darkMode} setDarkMode={setDarkMode} cardClass={cardClass} />}
      {currentPage === 'admin' && <AdminPanel users={users} cases={cases} toggleUserStatus={toggleUserStatus} updateCaseStatus={updateCaseStatus} handleLogout={handleLogout} darkMode={darkMode} setDarkMode={setDarkMode} cardClass={cardClass} />}
      {currentPage === 'fraud_analyst' && <AnalystPanel currentUser={currentUser} cases={cases} updateCaseStatus={updateCaseStatus} handleLogout={handleLogout} darkMode={darkMode} setDarkMode={setDarkMode} cardClass={cardClass} />}
      {currentPage === 'investigator' && <InvestigatorPanel currentUser={currentUser} cases={cases} updateCaseStatus={updateCaseStatus} handleLogout={handleLogout} darkMode={darkMode} setDarkMode={setDarkMode} cardClass={cardClass} />}
    </div>
  );
};

const LandingPage = ({ setCurrentPage, darkMode, setDarkMode }) => {
  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-blue-50'}`}>
      <nav className="px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold">🛡️ FraudGuard</h1>
        <div className="flex gap-4 items-center">
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={() => setCurrentPage('login')} className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">Login</button>
          <button onClick={() => setCurrentPage('signup')} className="px-6 py-2 rounded-lg border-2 border-blue-600 text-blue-600 hover:bg-blue-50">Sign Up</button>
        </div>
      </nav>

      <div className="container mx-auto px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold mb-4">Financial Fraud Detection Platform</h2>
          <p className="text-xl opacity-80">Protecting your finances with advanced AI-powered fraud detection</p>
        </div>

        <div id="about" className="mb-16">
          <h3 className="text-3xl font-bold mb-8 text-center">About FraudGuard</h3>
          <p className="text-lg text-center max-w-3xl mx-auto opacity-80">
            FraudGuard is a comprehensive fraud detection and management system designed to protect financial institutions and their customers from fraudulent activities. Our platform provides real-time monitoring, analysis, and response capabilities.
          </p>
        </div>

        <div id="features" className="mb-16">
          <h3 className="text-3xl font-bold mb-8 text-center">Key Features</h3>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <AlertCircle size={40} />, title: 'Real-time Monitoring', desc: 'Continuous surveillance of transactions and activities' },
              { icon: <Users size={40} />, title: 'Multi-role Access', desc: 'Customized dashboards for different user roles' },
              { icon: <TrendingUp size={40} />, title: 'Analytics Dashboard', desc: 'Comprehensive fraud pattern analysis and reporting' },
              { icon: <CheckCircle size={40} />, title: 'Case Management', desc: 'Efficient tracking and resolution of fraud cases' },
              { icon: <Bell size={40} />, title: 'Instant Alerts', desc: 'Immediate notifications for suspicious activities' },
              { icon: <FileText size={40} />, title: 'Detailed Reports', desc: 'Generate comprehensive investigation reports' }
            ].map((feature, idx) => (
              <div key={idx} className={`p-6 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg hover:shadow-xl transition-shadow`}>
                <div className="text-blue-600 mb-4">{feature.icon}</div>
                <h4 className="text-xl font-semibold mb-2">{feature.title}</h4>
                <p className="opacity-80">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div id="contact" className="text-center">
          <h3 className="text-3xl font-bold mb-4">Contact Us</h3>
          <p className="text-lg opacity-80 mb-4">Email: support@fraudguard.com | Phone: +1-800-FRAUD-00</p>
          <p className="opacity-60">© 2025 FraudGuard. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

const LoginPage = ({ handleLogin, setCurrentPage, darkMode, cardClass }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className={`${cardClass} p-8 rounded-xl shadow-2xl w-full max-w-md`}>
        <h2 className="text-3xl font-bold mb-6 text-center">Login to FraudGuard</h2>
        <form onSubmit={(e) => { e.preventDefault(); handleLogin(email, password); }} className="space-y-4">
          <div>
            <label className="block mb-2 font-medium">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
          </div>
          <div>
            <label className="block mb-2 font-medium">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
          </div>
          <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">Login</button>
        </form>
        <p className="mt-4 text-center">
          Don't have an account? <button onClick={() => setCurrentPage('signup')} className="text-blue-600 hover:underline">Sign Up</button>
        </p>
        <div className="mt-6 p-4 bg-blue-50 dark:bg-gray-700 rounded-lg">
          <p className="text-sm font-semibold mb-2">Demo Credentials:</p>
          <p className="text-xs">Admin: admin@fraud.com / admin123</p>
          <p className="text-xs">Analyst: analyst@fraud.com / analyst123</p>
          <p className="text-xs">Investigator: investigator@fraud.com / inv123</p>
          <p className="text-xs">Customer: customer@fraud.com / cust123</p>
        </div>
      </div>
    </div>
  );
};

const SignupPage = ({ handleSignup, setCurrentPage, darkMode, cardClass }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Customer' });

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className={`${cardClass} p-8 rounded-xl shadow-2xl w-full max-w-md`}>
        <h2 className="text-3xl font-bold mb-6 text-center">Sign Up for FraudGuard</h2>
        <form onSubmit={(e) => { e.preventDefault(); handleSignup(formData); }} className="space-y-4">
          <div>
            <label className="block mb-2 font-medium">Full Name</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
          </div>
          <div>
            <label className="block mb-2 font-medium">Email</label>
            <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
          </div>
          <div>
            <label className="block mb-2 font-medium">Password</label>
            <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
          </div>
          <div>
            <label className="block mb-2 font-medium">Role</label>
            <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}>
              <option>Customer</option>
              <option>Admin</option>
              <option>Fraud Analyst</option>
              <option>Investigator</option>
            </select>
          </div>
          <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">Sign Up</button>
        </form>
        <p className="mt-4 text-center">
          Already have an account? <button onClick={() => setCurrentPage('login')} className="text-blue-600 hover:underline">Login</button>
        </p>
      </div>
    </div>
  );
};

const CustomerPanel = ({ currentUser, cases, reportCase, submitFeedback, handleLogout, darkMode, setDarkMode, cardClass }) => {
  const [activeTab, setActiveTab] = useState('report');
  const [formData, setFormData] = useState({ transactionId: '', fraudType: 'Credit Card Fraud', description: '', screenshot: null });
  const [feedbackData, setFeedbackData] = useState({ rating: 5, comment: '' });

  const customerCases = cases.filter(c => c.customerId === currentUser.id);

  return (
    <div>
      <nav className={`${cardClass} px-8 py-4 flex justify-between items-center shadow-md`}>
        <h1 className="text-2xl font-bold">🛡️ FraudGuard - Customer</h1>
        <div className="flex gap-4 items-center">
          <span className="font-medium">{currentUser.name}</span>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-8 py-8">
        <div className="flex gap-4 mb-8">
          {['report', 'cases', 'feedback'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-2 rounded-lg font-semibold ${activeTab === tab ? 'bg-blue-600 text-white' : cardClass}`}>
              {tab === 'report' ? '📝 Report Fraud' : tab === 'cases' ? '📂 My Cases' : '⭐ Feedback'}
            </button>
          ))}
        </div>

        {activeTab === 'report' && (
          <div className={`${cardClass} p-8 rounded-xl shadow-lg`}>
            <h2 className="text-2xl font-bold mb-6">Report Suspicious Activity</h2>
            <form onSubmit={(e) => { e.preventDefault(); reportCase(formData); setFormData({ transactionId: '', fraudType: 'Credit Card Fraud', description: '', screenshot: null }); }} className="space-y-4">
              <div>
                <label className="block mb-2 font-medium">Transaction ID</label>
                <input type="text" value={formData.transactionId} onChange={(e) => setFormData({...formData, transactionId: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
              </div>
              <div>
                <label className="block mb-2 font-medium">Fraud Type</label>
                <select value={formData.fraudType} onChange={(e) => setFormData({...formData, fraudType: e.target.value})} className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}>
                  <option>Credit Card Fraud</option>
                  <option>Identity Theft</option>
                  <option>Phishing</option>
                  <option>Account Takeover</option>
                  <option>Wire Transfer Fraud</option>
                </select>
              </div>
              <div>
                <label className="block mb-2 font-medium">Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="4" className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
              </div>
              <div>
                <label className="block mb-2 font-medium">Upload Screenshot (Optional)</label>
                <div className="flex items-center gap-2">
                  <Upload size={20} />
                  <input type="file" accept="image/*" className="text-sm" />
                </div>
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">Submit Report</button>
            </form>
          </div>
        )}

        {activeTab === 'cases' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">My Reported Cases</h2>
            <div className="grid gap-6">
              {customerCases.map(c => (
                <div key={c.id} className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold">Case #{c.id} - {c.transactionId}</h3>
                      <p className="text-sm opacity-60">Reported on {c.createdAt}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                      c.status === 'Resolved' ? 'bg-green-200 text-green-800' :
                      c.status === 'In Progress' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-blue-200 text-blue-800'
                    }`}>{c.status}</span>
                  </div>
                  <p className="mb-2"><strong>Type:</strong> {c.fraudType}</p>
                  <p className="mb-4"><strong>Description:</strong> {c.description}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className={`h-2 rounded-full ${c.status === 'Resolved' ? 'bg-green-600 w-full' : c.status === 'In Progress' ? 'bg-yellow-600 w-2/3' : 'bg-blue-600 w-1/3'}`}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className={`${cardClass} p-8 rounded-xl shadow-lg`}>
            <h2 className="text-2xl font-bold mb-6">Provide Feedback</h2>
            <form onSubmit={(e) => { e.preventDefault(); submitFeedback(feedbackData); setFeedbackData({ rating: 5, comment: '' }); }} className="space-y-4">
              <div>
                <label className="block mb-2 font-medium">Rating (1-5 stars)</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(star => (
                    <button key={star} type="button" onClick={() => setFeedbackData({...feedbackData, rating: star})} className={`text-3xl ${star <= feedbackData.rating ? 'text-yellow-500' : 'text-gray-300'}`}>★</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block mb-2 font-medium">Comment</label>
                <textarea value={feedbackData.comment} onChange={(e) => setFeedbackData({...feedbackData, comment: e.target.value})} rows="4" className={`w-full px-4 py-2 rounded-lg border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`} required />
              </div>
              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">Submit Feedback</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

const AdminPanel = ({ users, cases, toggleUserStatus, updateCaseStatus, handleLogout, darkMode, setDarkMode, cardClass }) => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const totalReports = cases.length;
  const resolvedCases = cases.filter(c => c.status === 'Resolved').length;
  const pendingCases = cases.filter(c => c.status === 'Under Review').length;

  return (
    <div>
      <nav className={`${cardClass} px-8 py-4 flex justify-between items-center shadow-md`}>
        <h1 className="text-2xl font-bold">🛡️ FraudGuard - Admin Dashboard</h1>
        <div className="flex gap-4 items-center">
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-8 py-8">
        <div className="flex gap-4 mb-8">
          {['dashboard', 'users', 'cases'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-2 rounded-lg font-semibold ${activeTab === tab ? 'bg-blue-600 text-white' : cardClass}`}>
              {tab === 'dashboard' ? '📊 Dashboard' : tab === 'users' ? '👥 Users' : '📂 Cases'}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div>
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-60">Total Reports</p>
                    <p className="text-3xl font-bold">{totalReports}</p>
                  </div>
                  <FileText size={40} className="text-blue-600" />
                </div>
              </div>
              <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-60">Resolved Cases</p>
                    <p className="text-3xl font-bold">{resolvedCases}</p>
                  </div>
                  <CheckCircle size={40} className="text-green-600" />
                </div>
              </div>
              <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm opacity-60">Pending Cases</p>
                    <p className="text-3xl font-bold">{pendingCases}</p>
                  </div>
                  <Clock size={40} className="text-yellow-600" />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
            <h2 className="text-2xl font-bold mb-6">User Management</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">ID</th>
                    <th className="text-left py-3 px-4">Name</th>
                    <th className="text-left py-3 px-4">Email</th>
                    <th className="text-left py-3 px-4">Role</th>
                    <th className="text-left py-3 px-4">Status</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id} className="border-b">
                      <td className="py-3 px-4">{user.id}</td>
                      <td className="py-3 px-4">{user.name}</td>
                      <td className="py-3 px-4">{user.email}</td>
                      <td className="py-3 px-4">{user.role}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${user.status === 'active' ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button onClick={() => toggleUserStatus(user.id)} className={`px-4 py-1 rounded ${user.status === 'active' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-green-600 text-white hover:bg-green-700'}`}>
                          {user.status === 'active' ? 'Block' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'cases' && (
          <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
            <h2 className="text-2xl font-bold mb-6">Case Management</h2>
            <div className="space-y-4">
              {cases.map(c => (
                <div key={c.id} className={`p-4 border rounded-lg ${darkMode ? 'border-gray-700' : 'border-gray-300'}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold">Case #{c.id} - {c.transactionId}</h3>
                      <p className="text-sm opacity-60">{c.fraudType}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      c.status === 'Resolved' ? 'bg-green-200 text-green-800' :
                      c.status === 'In Progress' ? 'bg-yellow-200 text-yellow-800' :
                      'bg-blue-200 text-blue-800'
                    }`}>{c.status}</span>
                  </div>
                  <p className="text-sm mb-3">{c.description}</p>
                  <div className="flex gap-2">
                    <select onChange={(e) => updateCaseStatus(c.id, c.status, parseInt(e.target.value))} className={`px-3 py-1 rounded border text-sm ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}>
                      <option value="">Assign to...</option>
                      {users.filter(u => u.role === 'Fraud Analyst' || u.role === 'Investigator').map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const AnalystPanel = ({ currentUser, cases, updateCaseStatus, handleLogout, darkMode, setDarkMode, cardClass }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const assignedCases = cases.filter(c => c.assignedTo === currentUser.id);
  
  const fraudTypeData = [
    { name: 'Credit Card', value: cases.filter(c => c.fraudType === 'Credit Card Fraud').length },
    { name: 'Identity Theft', value: cases.filter(c => c.fraudType === 'Identity Theft').length },
    { name: 'Phishing', value: cases.filter(c => c.fraudType === 'Phishing').length },
    { name: 'Account Takeover', value: cases.filter(c => c.fraudType === 'Account Takeover').length },
    { name: 'Wire Transfer', value: cases.filter(c => c.fraudType === 'Wire Transfer Fraud').length }
  ];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  return (
    <div>
      <nav className={`${cardClass} px-8 py-4 flex justify-between items-center shadow-md`}>
        <h1 className="text-2xl font-bold">🛡️ FraudGuard - Fraud Analyst</h1>
        <div className="flex gap-4 items-center">
          <span className="font-medium">{currentUser.name}</span>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-8 py-8">
        <div className="flex gap-4 mb-8">
          {['dashboard', 'cases'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-2 rounded-lg font-semibold ${activeTab === tab ? 'bg-blue-600 text-white' : cardClass}`}>
              {tab === 'dashboard' ? '📊 Analytics' : '📂 My Cases'}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div>
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                <h3 className="text-xl font-bold mb-4">Fraud Types Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={fraudTypeData} cx="50%" cy="50%" labelLine={false} label={(entry) => entry.name} outerRadius={80} fill="#8884d8" dataKey="value">
                      {fraudTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                <h3 className="text-xl font-bold mb-4">Case Status Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={[
                    { name: 'Under Review', count: cases.filter(c => c.status === 'Under Review').length },
                    { name: 'In Progress', count: cases.filter(c => c.status === 'In Progress').length },
                    { name: 'Resolved', count: cases.filter(c => c.status === 'Resolved').length }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cases' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Assigned Cases</h2>
            <div className="space-y-4">
              {assignedCases.length === 0 ? (
                <p className="text-center py-8 opacity-60">No cases assigned yet</p>
              ) : (
                assignedCases.map(c => (
                  <div key={c.id} className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold">Case #{c.id} - {c.transactionId}</h3>
                        <p className="text-sm opacity-60">{c.fraudType} • {c.createdAt}</p>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                        c.status === 'Resolved' ? 'bg-green-200 text-green-800' :
                        c.status === 'In Progress' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-blue-200 text-blue-800'
                      }`}>{c.status}</span>
                    </div>
                    <p className="mb-4">{c.description}</p>
                    <div className="flex gap-2">
                      <button onClick={() => updateCaseStatus(c.id, 'In Progress', c.assignedTo)} className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">Validate</button>
                      <button onClick={() => updateCaseStatus(c.id, 'In Progress', null)} className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">Escalate to Investigator</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const InvestigatorPanel = ({ currentUser, cases, updateCaseStatus, handleLogout, darkMode, setDarkMode, cardClass }) => {
  const [activeTab, setActiveTab] = useState('cases');
  
  const investigatorCases = cases.filter(c => c.assignedTo === currentUser.id || c.status === 'In Progress');

  return (
    <div>
      <nav className={`${cardClass} px-8 py-4 flex justify-between items-center shadow-md`}>
        <h1 className="text-2xl font-bold">🛡️ FraudGuard - Investigator</h1>
        <div className="flex gap-4 items-center">
          <span className="font-medium">{currentUser.name}</span>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-8 py-8">
        <div className="flex gap-4 mb-8">
          {['cases', 'reports'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-2 rounded-lg font-semibold ${activeTab === tab ? 'bg-blue-600 text-white' : cardClass}`}>
              {tab === 'cases' ? '🔍 Investigations' : '📈 Reports'}
            </button>
          ))}
        </div>

        {activeTab === 'cases' && (
          <div>
            <h2 className="text-2xl font-bold mb-6">Active Investigations</h2>
            <div className="space-y-4">
              {investigatorCases.length === 0 ? (
                <p className="text-center py-8 opacity-60">No investigations assigned</p>
              ) : (
                investigatorCases.map(c => (
                  <div key={c.id} className={`${cardClass} p-6 rounded-xl shadow-lg`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold">Case #{c.id} - {c.transactionId}</h3>
                        <p className="text-sm opacity-60">{c.fraudType} • Reported: {c.createdAt}</p>
                      </div>
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                        c.status === 'Resolved' ? 'bg-green-200 text-green-800' :
                        c.status === 'In Progress' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-blue-200 text-blue-800'
                      }`}>{c.status}</span>
                    </div>
                    <p className="mb-4"><strong>Description:</strong> {c.description}</p>
                    <div className="flex gap-2">
                      <button onClick={() => updateCaseStatus(c.id, 'Resolved', c.assignedTo)} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Mark as Resolved</button>
                      <button onClick={() => updateCaseStatus(c.id, 'In Progress', c.assignedTo)} className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700">Keep Pending</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className={`${cardClass} p-6 rounded-xl shadow-lg`}>
            <h2 className="text-2xl font-bold mb-6">Performance Report</h2>
            <div className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <div className="p-4 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <p className="text-sm opacity-80">Total Cases Handled</p>
                  <p className="text-3xl font-bold">{investigatorCases.length}</p>
                </div>
                <div className="p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                  <p className="text-sm opacity-80">Resolved Cases</p>
                  <p className="text-3xl font-bold">{investigatorCases.filter(c => c.status === 'Resolved').length}</p>
                </div>
                <div className="p-4 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <p className="text-sm opacity-80">Pending Cases</p>
                  <p className="text-3xl font-bold">{investigatorCases.filter(c => c.status === 'In Progress').length}</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold mb-4">Investigation Timeline</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={[
                    { month: 'Sep', cases: 5 },
                    { month: 'Oct', cases: 8 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="cases" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;