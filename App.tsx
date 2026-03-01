
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Language, UtilityBill, Complaint, UserRole, GasBooking, MeterReading, PaymentReceipt } from './types';
import { TRANSLATIONS, MOCK_BILLS, COMPLAINT_CATEGORIES, GAS_AGENCIES } from './constants';
import LanguageSelector from './components/LanguageSelector';
import BillCard from './components/BillCard';
import Chatbot from './components/Chatbot';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type Tab = 'homepage' | 'bills' | 'complaints' | 'payment-key';
type BillSubTab = 'electricity' | 'gas' | 'water';
type PaymentStep = 'method' | 'processing' | 'success';
type LoginStep = 'mobile' | 'aadhaar' | 'otp';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<UserRole>('Citizen');
  const [hasKey, setHasKey] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('homepage');
  const [activeBillSubTab, setActiveBillSubTab] = useState<BillSubTab>('electricity');
  
  // Login States
  const [loginStep, setLoginStep] = useState<LoginStep>('mobile');
  const [mobileNumber, setMobileNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otp, setOtp] = useState('');

  const [bills, setBills] = useState<UtilityBill[]>(MOCK_BILLS);
  const [gasBookings, setGasBookings] = useState<GasBooking[]>([
    { id: 'GB101', agency: 'Indane Gas', consumerNumber: '9988776655', status: 'Delivered', date: '2024-03-20', amount: 850, type: 'Domestic' }
  ]);
  const [complaints, setComplaints] = useState<Complaint[]>([
    { id: 'C101', category: 'Street Light Issues', description: 'Street light near Ward 4 is blinking.', status: 'In Progress', date: '2024-04-28', citizenName: 'Rahul K.' },
    { id: 'C102', category: 'Garbage Collection', description: 'Gravel and waste accumulated at Main St.', status: 'Submitted', date: '2024-05-01', citizenName: 'Priya S.' }
  ]);

  // Electricity Meter Scanning States
  const [isScanning, setIsScanning] = useState(false);
  const [scannedBill, setScannedBill] = useState<UtilityBill | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [showNewComplaint, setShowNewComplaint] = useState(false);
  const [showNewGasBooking, setShowNewGasBooking] = useState(false);
  const [newComplaintData, setNewComplaintData] = useState<{category: string, description: string, proofImage: string}>({ 
    category: '', 
    description: '',
    proofImage: '' 
  });
  
  const [newGasData, setNewGasData] = useState<{ agency: string; type: 'Domestic' | 'Commercial' }>({ 
    agency: '', 
    type: 'Domestic' 
  });

  const [payingFor, setPayingFor] = useState<{ type: 'Bill' | 'Gas' | 'Meter', data: any } | null>(null);
  const [paymentStep, setPaymentStep] = useState<PaymentStep>('method');
  const [selectedUPI, setSelectedUPI] = useState<string | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio?.hasSelectedApiKey) {
        const selected = await (window as any).aistudio.hasSelectedApiKey();
        setHasKey(selected);
      }
    };
    checkKey();
  }, []);

  const handleKeySelect = async () => {
    try {
      if ((window as any).aistudio?.openSelectKey) {
        await (window as any).aistudio.openSelectKey();
        setHasKey(true);
      }
    } catch (e) { console.error("Key selection failed", e); }
  };

  const handleKeyError = async () => {
    setHasKey(false);
    if ((window as any).aistudio?.openSelectKey) {
      await (window as any).aistudio.openSelectKey();
      setHasKey(true);
    }
  };

  const unpaidBills = useMemo(() => bills.filter(b => b.status === 'Unpaid'), [bills]);

  const initiatePayment = (type: 'Bill' | 'Gas' | 'Meter', data: any) => {
    if (!hasKey) {
      alert("Please activate your Secure Payment Gateway (API Key) first.");
      setActiveTab('payment-key');
      return;
    }
    setPayingFor({ type, data });
    setPaymentStep('method');
  };

  const handleUPIClick = (method: string) => {
    setSelectedUPI(method);
    setPaymentStep('processing');
    setTimeout(() => {
      setPaymentStep('success');
      const transactionId = 'TXN' + Math.floor(Math.random() * 1000000);
      const newReceipt: PaymentReceipt = {
        transactionId,
        billId: payingFor?.data.id || 'N/A',
        amount: payingFor?.data.amount || 0,
        date: new Date().toLocaleDateString(),
        method,
        serviceType: payingFor?.type || 'Service'
      };
      setReceipt(newReceipt);

      if (payingFor?.type === 'Bill' || payingFor?.type === 'Meter') {
        const targetId = payingFor.data.id;
        if (payingFor.type === 'Meter') {
           const finalBill: UtilityBill = { ...payingFor.data, status: 'Paid' };
           setBills([finalBill, ...bills]);
           setScannedBill(null);
        } else {
           setBills(prev => prev.map(b => b.id === targetId ? { ...b, status: 'Paid' as const } : b));
        }
      } else if (payingFor?.type === 'Gas') {
        const booking: GasBooking = {
          id: 'GB' + Math.floor(Math.random() * 1000),
          agency: payingFor.data.agency,
          consumerNumber: '9988XXXX' + mobileNumber.slice(-4),
          status: 'Booked',
          date: new Date().toISOString().split('T')[0],
          amount: 850,
          type: payingFor.data.type
        };
        setGasBookings([booking, ...gasBookings]);
      }
    }, 3000);
  };

  const startMeterScan = async () => {
    setIsScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) videoRef.current.srcObject = stream;
      
      setTimeout(() => {
        const serialNumber = "SN-" + Math.floor(100000 + Math.random() * 900000);
        const prevElec = bills.find(b => b.type === 'Electricity' && b.status === 'Paid');
        const prevUnits = prevElec ? (prevElec.currentReading || 5000) : 5000;
        const currentUnits = prevUnits + Math.floor(Math.random() * 200) + 50; 
        const consumed = currentUnits - prevUnits;
        const rate = 8.5; 
        const amount = Math.floor(consumed * rate);

        const newBill: UtilityBill = {
          id: 'SCAN-' + Date.now(),
          type: 'Electricity',
          amount,
          dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'Unpaid',
          month: 'Scanned Bill',
          consumption: consumed,
          serialNumber,
          previousReading: prevUnits,
          currentReading: currentUnits
        };

        setScannedBill(newBill);
        setIsScanning(false);
        stream.getTracks().forEach(t => t.stop());
      }, 4000);
    } catch (e) {
      console.error("Camera access denied", e);
      setIsScanning(false);
    }
  };

  const closePayment = () => {
    setPayingFor(null);
    setPaymentStep('method');
    setSelectedUPI(null);
    setReceipt(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewComplaintData(prev => ({ ...prev, proofImage: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleAddComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    const complaint: Complaint = {
      id: 'C' + Math.floor(Math.random() * 1000),
      category: newComplaintData.category,
      description: newComplaintData.description,
      status: 'Submitted',
      date: new Date().toISOString().split('T')[0],
      citizenName: 'User',
      proofImage: newComplaintData.proofImage
    };
    setComplaints([complaint, ...complaints]);
    setShowNewComplaint(false);
    setNewComplaintData({ category: '', description: '', proofImage: '' });
  };

  const updateComplaintStatus = (id: string, status: Complaint['status']) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const proceedLogin = () => {
    if (loginStep === 'mobile') { 
      if (mobileNumber.length === 10) setLoginStep('aadhaar'); 
      else alert("Please enter exactly 10 digits");
    }
    else if (loginStep === 'aadhaar') { 
      if (aadhaarNumber.length === 12) setLoginStep('otp'); 
      else alert("Please enter 12 digit Aadhaar number");
    }
    else { 
      if (otp.length === 6) setIsLoggedIn(true); 
      else alert("Please enter 6 digit OTP");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="h-screen flex items-center justify-center p-6 relative overflow-hidden">
        <div className="glass-panel p-12 rounded-[4rem] w-full max-w-xl flex flex-col gap-8 border border-white/20 z-10 animate-in zoom-in-95 duration-1000">
          <div className="text-center">
            <div className="w-24 h-24 bg-emerald-500 text-white rounded-[2.5rem] flex items-center justify-center text-5xl font-black mx-auto mb-6 shadow-2xl animate-float overflow-hidden">
               <img src="https://img.icons8.com/clouds/200/smart-city.png" alt="logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-5xl font-black text-white tracking-tighter mb-2 text-glow">urbanSeva</h1>
            <p className="text-white/60 font-bold uppercase tracking-widest text-xs">{t.tagline}</p>
          </div>
          <div className="space-y-6">
            <div className="flex bg-white/5 p-2 rounded-3xl border border-white/10">
              <button onClick={() => { setRole('Citizen'); setLoginStep('mobile'); }} className={`flex-1 py-4 rounded-2xl font-black transition-all ${role === 'Citizen' ? 'bg-white text-emerald-900 shadow-xl' : 'text-white/40'}`}>Citizen</button>
              <button onClick={() => setRole('Admin')} className={`flex-1 py-4 rounded-2xl font-black transition-all ${role === 'Admin' ? 'bg-slate-900 text-white shadow-xl' : 'text-white/40'}`}>Admin</button>
            </div>
            <LanguageSelector currentLang={lang} onSelect={setLang} />
            <div className="space-y-4">
              {role === 'Citizen' ? (
                 <div className="space-y-4">
                    <input
                      type="text" maxLength={loginStep === 'mobile' ? 10 : loginStep === 'aadhaar' ? 12 : 6}
                      placeholder={loginStep === 'mobile' ? "10 Digit Mobile" : loginStep === 'aadhaar' ? "12 Digit Aadhaar" : "6 Digit OTP"}
                      className="w-full bg-white/5 border-2 border-white/10 rounded-[2rem] px-8 py-5 text-xl font-bold focus:ring-8 focus:ring-emerald-500/20 transition-all outline-none text-white placeholder:text-white/20"
                      value={loginStep === 'mobile' ? mobileNumber : loginStep === 'aadhaar' ? aadhaarNumber : otp}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, '');
                        if (loginStep === 'mobile') setMobileNumber(v);
                        if (loginStep === 'aadhaar') setAadhaarNumber(v);
                        if (loginStep === 'otp') setOtp(v);
                      }}
                    />
                 </div>
              ) : (
                <input type="password" placeholder="Admin PIN" className="w-full bg-white/5 border-2 border-white/10 rounded-[2rem] px-8 py-5 text-xl font-bold focus:ring-8 focus:ring-emerald-500/20 transition-all outline-none text-white placeholder:text-white/20" />
              )}
            </div>
            <button onClick={role === 'Citizen' ? proceedLogin : () => setIsLoggedIn(true)} className={`w-full py-6 rounded-[2.5rem] text-2xl font-black shadow-2xl transition-all ${role === 'Citizen' ? 'bg-emerald-500 text-white shadow-emerald-500/20' : 'bg-white text-slate-900'}`}>{role === 'Citizen' ? (loginStep === 'otp' ? 'Login' : 'Next Step') : 'Enter Management Portal'}</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#020617]">
      <header className="h-24 glass-panel border-b border-white/10 flex items-center justify-between px-12 z-[60] backdrop-blur-3xl shrink-0">
        <div className="flex items-center gap-6">
          <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-3xl font-black shadow-xl shadow-emerald-500/30">U</div>
          <h2 className="text-2xl font-black text-white tracking-tighter hidden lg:block">urbanSeva</h2>
        </div>
        <nav className="flex bg-white/5 rounded-[1.5rem] p-1.5 border border-white/10 gap-2">
          <TabButton active={activeTab === 'homepage'} onClick={() => setActiveTab('homepage')} icon="🏠" label="Homepage" />
          <TabButton active={activeTab === 'bills'} onClick={() => setActiveTab('bills')} icon="🧾" label="Bills Hub" />
          <TabButton active={activeTab === 'complaints'} onClick={() => setActiveTab('complaints')} icon="🏗️" label="Municipality Services" />
          <TabButton active={activeTab === 'payment-key'} onClick={() => setActiveTab('payment-key')} icon="🛡️" label="Vault" />
        </nav>
        <div className="flex items-center gap-6">
          <button onClick={() => setIsLoggedIn(false)} className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-rose-500/10 text-rose-400 font-black text-[10px] uppercase hover:bg-rose-500 hover:text-white transition-all">Logout 🚪</button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-12 relative bg-transparent">
        <div className="max-w-[1400px] mx-auto animate-in fade-in duration-700">
          
          {activeTab === 'homepage' && (
            <div className="space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <StatCard label="Outstanding" value={`₹${unpaidBills.reduce((acc, b) => acc + b.amount, 0)}`} color="red" />
                <StatCard label="Municipality Pulse" value="98.2%" color="blue" />
                <StatCard label="Pending Complaints" value={complaints.filter(c => c.status !== 'Resolved').length.toString()} color="green" />
                <StatCard label="Service Score" value="A+" color="blue" />
              </div>
              <div className="glass-card p-12 rounded-[4rem]">
                <h3 className="text-3xl font-black text-white mb-6">Historical Consumption Trends</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={bills.filter(b => b.type === 'Electricity').reverse()}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="month" tick={{fill: 'white', fontSize: 10}} />
                    <YAxis tick={{fill: 'white', fontSize: 10}} />
                    <Tooltip contentStyle={{background: '#111', border: 'none', borderRadius: '15px'}} />
                    <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 8, 8]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {activeTab === 'bills' && (
            <div className="space-y-10">
              <div className="flex justify-center mb-8">
                <div className="flex bg-white/5 p-2 rounded-[2rem] border border-white/10">
                  <button onClick={() => setActiveBillSubTab('electricity')} className={`px-10 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all ${activeBillSubTab === 'electricity' ? 'bg-emerald-500 text-white shadow-lg' : 'text-white/40 hover:text-white'}`}>Electricity</button>
                  <button onClick={() => setActiveBillSubTab('gas')} className={`px-10 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all ${activeBillSubTab === 'gas' ? 'bg-emerald-500 text-white shadow-lg' : 'text-white/40 hover:text-white'}`}>Gas</button>
                  <button onClick={() => setActiveBillSubTab('water')} className={`px-10 py-4 rounded-[1.5rem] font-black text-xs uppercase tracking-widest transition-all ${activeBillSubTab === 'water' ? 'bg-emerald-500 text-white shadow-lg' : 'text-white/40 hover:text-white'}`}>Water</button>
                </div>
              </div>

              {activeBillSubTab === 'electricity' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                  <div className="flex justify-between items-center glass-card p-12 rounded-[3.5rem] border-yellow-500/20">
                    <div className="flex items-center gap-8">
                      <div className="w-20 h-20 bg-yellow-500/20 rounded-3xl flex items-center justify-center text-4xl border border-white/5 shadow-inner">⚡</div>
                      <div>
                        <h2 className="text-3xl font-black text-white tracking-tight">Smart Meter Hub</h2>
                        <p className="text-white/40 font-bold uppercase text-xs tracking-widest mt-2">Instant scanning & manual bill calculation</p>
                      </div>
                    </div>
                    <button onClick={startMeterScan} className="bg-yellow-500 text-black px-12 py-5 rounded-3xl font-black shadow-2xl hover:bg-yellow-400 transition-all active:scale-95">Scan Meter Box</button>
                  </div>

                  {isScanning && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl">
                      <div className="relative w-full max-w-2xl h-[400px] overflow-hidden rounded-[3rem] border-4 border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.3)]">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                        <div className="absolute inset-0 border-[60px] border-black/60"></div>
                        <div className="absolute top-1/2 left-0 w-full h-1 bg-yellow-500 animate-pulse shadow-[0_0_20px_#eab308]"></div>
                        <div className="absolute bottom-10 left-0 w-full text-center">
                          <p className="text-yellow-400 font-black uppercase tracking-[0.3em] animate-pulse">Scanning Meter Serial & Dial...</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {scannedBill && (
                    <div className="glass-card p-12 rounded-[3.5rem] border-emerald-500/30 animate-in slide-in-from-bottom-5">
                       <h3 className="text-2xl font-black text-white mb-8 border-b border-white/10 pb-4">Manual Bill Calculation</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                          <div className="space-y-6">
                            <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-white/40 font-bold uppercase text-[10px] tracking-widest">Meter Serial</span><span className="font-black text-white">{scannedBill.serialNumber}</span></div>
                            <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-white/40 font-bold uppercase text-[10px] tracking-widest">Previous Reading</span><span className="font-black text-white">{scannedBill.previousReading} kWh</span></div>
                            <div className="flex justify-between border-b border-white/5 pb-2"><span className="text-white/40 font-bold uppercase text-[10px] tracking-widest">Scanned Current Reading</span><span className="font-black text-white">{scannedBill.currentReading} kWh</span></div>
                            <div className="flex justify-between font-black text-emerald-400 text-xl pt-4"><span className="">Units To Bill</span><span className="">{scannedBill.consumption} Units</span></div>
                          </div>
                          <div className="flex flex-col justify-center items-center bg-white/5 p-12 rounded-[2.5rem] border border-white/10">
                            <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] mb-4">Total Amount (Rate ₹8.5)</p>
                            <p className="text-6xl font-black text-white mb-8">₹{scannedBill.amount}</p>
                            <button onClick={() => initiatePayment('Meter', scannedBill)} className="w-full bg-emerald-500 text-white py-6 rounded-2xl font-black text-xl shadow-2xl hover:bg-emerald-400 transition-all active:scale-95">Proceed to Payment</button>
                          </div>
                       </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {bills.filter(b => b.type === 'Electricity').map(bill => (
                      <BillCard key={bill.id} bill={bill} lang={lang} onPay={(b) => initiatePayment('Bill', b)} />
                    ))}
                  </div>
                </div>
              )}

              {activeBillSubTab === 'gas' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                  <div className="flex justify-between items-center glass-card p-12 rounded-[3.5rem] border-orange-500/20">
                    <div className="flex items-center gap-8">
                      <div className="w-20 h-20 bg-orange-500/20 rounded-3xl flex items-center justify-center text-4xl border border-white/5 shadow-inner">🔥</div>
                      <div>
                        <h2 className="text-3xl font-black text-white tracking-tight">Cylinder Booking Node</h2>
                        <p className="text-white/40 font-bold uppercase text-xs tracking-widest mt-2">Manage domestic & commercial refill</p>
                      </div>
                    </div>
                    <button onClick={() => setShowNewGasBooking(true)} className="bg-orange-500 text-white px-12 py-5 rounded-3xl font-black shadow-2xl hover:bg-orange-400 transition-all">Book New Cylinder</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {gasBookings.map(gb => (
                      <div key={gb.id} className="glass-card p-8 rounded-[2.5rem] border border-white/5 group relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4">
                          <span className="text-[9px] font-black text-white/40 bg-white/5 px-4 py-1.5 rounded-full">{gb.id}</span>
                          <span className="px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/30 text-emerald-300 border border-emerald-500/20">{gb.status}</span>
                        </div>
                        <h3 className="text-2xl font-black text-white mb-2">{gb.agency}</h3>
                        <p className="text-3xl font-black text-white">₹{gb.amount}</p>
                        <p className="text-[10px] font-black text-white/20 mt-4 uppercase tracking-widest">{gb.date} • {gb.type}</p>
                      </div>
                    ))}
                    {bills.filter(b => b.type === 'Gas').map(bill => (
                      <BillCard key={bill.id} bill={bill} lang={lang} onPay={(b) => initiatePayment('Bill', b)} />
                    ))}
                  </div>
                </div>
              )}

              {activeBillSubTab === 'water' && (
                <div className="space-y-10 animate-in fade-in duration-500">
                  <div className="flex justify-between items-center glass-card p-12 rounded-[3.5rem] border-blue-500/20">
                    <div className="flex items-center gap-8">
                      <div className="w-20 h-20 bg-blue-500/20 rounded-3xl flex items-center justify-center text-4xl border border-white/5 shadow-inner">💧</div>
                      <div>
                        <h2 className="text-3xl font-black text-white tracking-tight">Water Resource Billing</h2>
                        <p className="text-white/40 font-bold uppercase text-xs tracking-widest mt-2">Municipal water supply management</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                    {bills.filter(b => b.type === 'Water').map(bill => (
                      <BillCard key={bill.id} bill={bill} lang={lang} onPay={(b) => initiatePayment('Bill', b)} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'complaints' && (
            <div className="space-y-8 max-w-5xl">
               <div className="flex justify-between items-center glass-card p-12 rounded-[3.5rem] border-emerald-500/20">
                 <div>
                    <h2 className="text-3xl font-black text-white tracking-tight">Municipality Support Node</h2>
                    <p className="text-white/40 font-bold uppercase text-[10px] tracking-widest mt-2">Evidence-based complaint protocols</p>
                 </div>
                 {role === 'Citizen' && <button onClick={() => setShowNewComplaint(true)} className="bg-emerald-500 text-white px-10 py-5 rounded-2xl font-black hover:bg-emerald-400 shadow-xl shadow-emerald-500/20">+ Log Complaint</button>}
               </div>
               <div className="space-y-6">
                 {complaints.map(c => (
                   <div key={c.id} className="glass-card p-10 rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-8 group relative overflow-hidden">
                     <div className="flex gap-8 items-center flex-1">
                       <div className="w-24 h-24 bg-white/5 rounded-[2rem] flex items-center justify-center text-4xl border border-white/10 overflow-hidden shadow-inner shrink-0">
                         {c.proofImage ? <img src={c.proofImage} alt="proof" className="w-full h-full object-cover" /> : '🏗️'}
                       </div>
                       <div>
                         <div className="flex items-center gap-4 mb-2">
                           <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-4 py-1.5 rounded-full tracking-widest">{c.id}</span>
                           <h4 className="text-2xl font-black text-white tracking-tight">{c.category}</h4>
                         </div>
                         <p className="text-white/60 font-bold text-lg leading-relaxed">{c.description}</p>
                       </div>
                     </div>
                     <div className="text-right space-y-4 min-w-[180px]">
                       <span className={`px-10 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest shadow-2xl block border ${
                         c.status === 'Resolved' ? 'bg-emerald-500 text-white border-emerald-400' : 
                         c.status === 'Rejected' || c.status === 'Declined' ? 'bg-rose-600 text-white border-rose-400' : 
                         c.status === 'In Progress' ? 'bg-amber-500 text-white border-amber-400' : 'bg-white/10 text-white/40 border-white/5'
                       }`}>{c.status}</span>
                       {role === 'Admin' && c.status === 'Submitted' && (
                         <div className="flex gap-2 justify-end">
                           <button onClick={() => updateComplaintStatus(c.id, 'Resolved')} className="text-[10px] font-black text-emerald-400 hover:text-white uppercase tracking-widest underline underline-offset-8">Approve</button>
                           <button onClick={() => updateComplaintStatus(c.id, 'Rejected')} className="text-[10px] font-black text-rose-400 hover:text-white uppercase tracking-widest underline underline-offset-8">Reject</button>
                         </div>
                       )}
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          )}

          {activeTab === 'payment-key' && (
            <div className="max-w-4xl mx-auto glass-card p-20 rounded-[5rem] text-center border-emerald-500/10">
               <div className="w-32 h-32 bg-emerald-500/10 rounded-[3rem] flex items-center justify-center text-6xl mx-auto mb-10 shadow-inner">🛡️</div>
               <h2 className="text-4xl font-black text-white mb-6 tracking-tight">Vault Protocol Activation</h2>
               <p className="text-white/40 text-xl mb-12 max-w-xl mx-auto leading-relaxed">Secure your municipal transactions with encrypted payment node keys.</p>
               <button onClick={handleKeySelect} className="px-20 py-7 bg-emerald-500 text-white rounded-[2.5rem] font-black text-2xl hover:bg-emerald-400 transition-all shadow-[0_20px_60px_rgba(16,185,129,0.3)] active:scale-95">Provision Key Access</button>
            </div>
          )}
        </div>
        
        <Chatbot onKeyError={handleKeyError} dataContext={{ bills, complaints, gasBookings }} role={role} />
      </main>

      {payingFor && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/95 backdrop-blur-3xl animate-in fade-in duration-700">
            <div className="w-full max-w-2xl glass-panel rounded-[4rem] border border-white/20 animate-in zoom-in-95 overflow-hidden p-16 flex flex-col items-center text-center relative">
                <button onClick={closePayment} className="absolute top-10 right-10 p-4 hover:bg-white/10 rounded-full text-white/40 transition-colors"><svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg></button>
                {paymentStep === 'method' && (
                  <div className="w-full">
                    <h2 className="text-5xl font-black text-white mb-4 tracking-tighter text-glow">Checkout Terminal</h2>
                    <p className="text-white/40 font-bold uppercase tracking-[0.3em] text-sm mb-12">Authorization: ₹{payingFor.data.amount}</p>
                    <div className="grid grid-cols-2 gap-6 w-full">
                      <PaymentOption icon="https://img.icons8.com/color/144/google-pay.png" label="Google Pay" onClick={() => handleUPIClick('Google Pay')} />
                      <PaymentOption icon="https://img.icons8.com/color/144/phone-pe.png" label="PhonePe" onClick={() => handleUPIClick('PhonePe')} />
                      <PaymentOption icon="https://img.icons8.com/color/144/paytm.png" label="Paytm" onClick={() => handleUPIClick('Paytm')} />
                      <PaymentOption icon="https://img.icons8.com/color/144/upi.png" label="Any UPI" onClick={() => handleUPIClick('UPI Gateway')} />
                    </div>
                  </div>
                )}
                {paymentStep === 'processing' && (
                  <div className="py-24 flex flex-col items-center">
                    <div className="w-32 h-32 border-[12px] border-white/5 border-t-emerald-500 rounded-full animate-spin mb-10 shadow-[0_0_40px_rgba(16,185,129,0.2)]"></div>
                    <h2 className="text-4xl font-black text-white tracking-tighter">Syncing Transaction...</h2>
                    <p className="text-white/30 font-bold mt-4 animate-pulse">Contacting Banking Node...</p>
                  </div>
                )}
                {paymentStep === 'success' && receipt && (
                  <div className="py-10 flex flex-col items-center w-full animate-in zoom-in-95">
                    <div className="w-24 h-24 bg-emerald-500 text-white rounded-[2.5rem] flex items-center justify-center text-5xl mb-8 shadow-2xl animate-float">✓</div>
                    <div className="bg-white/5 p-12 rounded-[3.5rem] w-full text-left space-y-6 mb-12 border border-emerald-500/20 shadow-inner">
                      <h4 className="text-3xl font-black text-white border-b border-white/10 pb-6 mb-2 tracking-tight">Official Transaction Receipt</h4>
                      <div className="flex justify-between text-base"><span className="text-white/30 font-bold uppercase tracking-widest text-xs">Node Transaction ID</span><span className="font-black text-white">{receipt.transactionId}</span></div>
                      <div className="flex justify-between text-base"><span className="text-white/30 font-bold uppercase tracking-widest text-xs">Settlement Amount</span><span className="font-black text-emerald-400 text-2xl">₹{receipt.amount}</span></div>
                      <div className="flex justify-between text-base"><span className="text-white/30 font-bold uppercase tracking-widest text-xs">Service Type</span><span className="font-black text-white uppercase">{receipt.serviceType}</span></div>
                      <div className="flex justify-between text-base"><span className="text-white/30 font-bold uppercase tracking-widest text-xs">Payment Vector</span><span className="font-black text-white uppercase">{receipt.method}</span></div>
                      <div className="flex justify-between text-base pt-6 border-t border-white/10"><span className="text-white/30 font-bold uppercase tracking-widest text-xs">Timestamp</span><span className="font-black text-white/60">{receipt.date}</span></div>
                    </div>
                    <button onClick={closePayment} className="bg-white text-slate-900 px-20 py-6 rounded-[2.2rem] font-black text-2xl hover:bg-slate-200 transition-all shadow-[0_20px_50px_rgba(255,255,255,0.2)] active:scale-95">Finalize & Exit</button>
                  </div>
                )}
            </div>
          </div>
        )}

        {showNewComplaint && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-3xl z-50 flex items-center justify-center p-6">
            <div className="glass-panel w-full max-w-2xl rounded-[4rem] p-16 animate-in zoom-in-95 border border-white/20">
              <h2 className="text-4xl font-black text-white mb-12 tracking-tighter">New Service Complaint</h2>
              <form onSubmit={handleAddComplaint} className="space-y-10">
                <div className="grid grid-cols-2 gap-4">
                    {COMPLAINT_CATEGORIES.map(cat => (
                      <button key={cat} type="button" onClick={() => setNewComplaintData({ ...newComplaintData, category: cat })} className={`p-6 rounded-[1.8rem] text-left font-black border-2 transition-all active:scale-95 ${newComplaintData.category === cat ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-white/5 border-transparent text-white/40'}`}>{cat}</button>
                    ))}
                </div>
                <textarea rows={4} className="w-full bg-white/5 border-2 border-white/10 rounded-[2.5rem] px-8 py-8 font-bold outline-none focus:border-emerald-500 text-white text-lg placeholder:text-white/20" placeholder="Detail the anomaly narrative..." value={newComplaintData.description} onChange={(e) => setNewComplaintData({ ...newComplaintData, description: e.target.value })} required />
                <label className="block w-full cursor-pointer bg-white/5 border-2 border-dashed border-white/10 rounded-[2.5rem] p-12 text-center hover:bg-white/10 transition-all group">
                  <span className="text-white/40 font-black text-[10px] uppercase tracking-[0.4em] group-hover:text-white transition-all">{newComplaintData.proofImage ? "Evidence Locked ✓" : "Capture Evidence (Photo/Doc)"}</span>
                  <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                </label>
                <div className="flex gap-8 pt-4">
                  <button type="button" onClick={() => setShowNewComplaint(false)} className="flex-1 text-white/30 font-black uppercase text-xs tracking-widest hover:text-white">Cancel</button>
                  <button type="submit" className="flex-[2] bg-emerald-500 text-white py-7 rounded-[2.2rem] font-black text-2xl shadow-2xl active:scale-95">Dispatch Record</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showNewGasBooking && (
          <div className="fixed inset-0 bg-black/95 backdrop-blur-3xl z-50 flex items-center justify-center p-6">
            <div className="glass-panel w-full max-w-2xl rounded-[4rem] p-16 animate-in zoom-in-95 border border-white/20">
              <h2 className="text-4xl font-black text-white mb-12 tracking-tighter">LPG Booking Node</h2>
              <div className="space-y-10">
                <div className="grid grid-cols-1 gap-4">
                    {GAS_AGENCIES.map(agency => (
                      <button key={agency} onClick={() => setNewGasData({ ...newGasData, agency })} className={`p-6 rounded-[1.8rem] text-left font-black border-2 transition-all active:scale-95 ${newGasData.agency === agency ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-white/5 border-transparent text-white/40'}`}>{agency}</button>
                    ))}
                </div>
                <div className="flex gap-4">
                   <button onClick={() => setNewGasData({ ...newGasData, type: 'Domestic' })} className={`flex-1 py-4 rounded-2xl font-black border-2 transition-all ${newGasData.type === 'Domestic' ? 'bg-white text-black border-white' : 'border-white/10 text-white/40'}`}>Domestic</button>
                   <button onClick={() => setNewGasData({ ...newGasData, type: 'Commercial' })} className={`flex-1 py-4 rounded-2xl font-black border-2 transition-all ${newGasData.type === 'Commercial' ? 'bg-white text-black border-white' : 'border-white/10 text-white/40'}`}>Commercial</button>
                </div>
                <div className="flex gap-8 pt-4">
                  <button type="button" onClick={() => setShowNewGasBooking(false)} className="flex-1 text-white/30 font-black uppercase text-xs tracking-widest hover:text-white">Close</button>
                  <button onClick={() => { if(newGasData.agency) { initiatePayment('Gas', newGasData); setShowNewGasBooking(false); } }} className="flex-[2] bg-orange-500 text-white py-7 rounded-[2.2rem] font-black text-2xl shadow-2xl active:scale-95">Confirm Booking</button>
                </div>
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex items-center gap-4 px-8 py-4 rounded-[1.2rem] transition-all group whitespace-nowrap ${active ? 'bg-emerald-500 text-white shadow-[0_20px_40px_rgba(16,185,129,0.3)] scale-105 z-10' : 'text-white/40 hover:bg-white/10 hover:text-white'}`}>
    <span className={`text-2xl transition-transform group-hover:scale-125 ${active ? 'scale-110' : ''}`}>{icon}</span>
    <span className="font-black text-[11px] uppercase tracking-[0.2em]">{label}</span>
  </button>
);

const StatCard: React.FC<{ label: string; value: string; color: 'blue' | 'red' | 'green' }> = ({ label, value, color }) => {
  const colors = { blue: 'text-blue-400 border-blue-500/20 shadow-blue-500/5', red: 'text-rose-400 border-rose-500/20 shadow-rose-500/5', green: 'text-emerald-400 border-emerald-500/20 shadow-emerald-500/5' };
  return (
    <div className={`glass-card p-10 rounded-[3rem] border ${colors[color].split(' ')[1]} hover:translate-y-[-10px] transition-all duration-500 shadow-xl`}>
      <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.5em] mb-4 leading-none">{label}</p>
      <p className={`text-5xl font-black tracking-tighter ${colors[color].split(' ')[0]}`}>{value}</p>
    </div>
  );
};

const PaymentOption: React.FC<{ icon: string, label: string, onClick: () => void }> = ({ icon, label, onClick }) => (
  <button onClick={onClick} className="bg-white/5 hover:bg-white/10 p-10 rounded-[3rem] flex flex-col items-center gap-6 transition-all border border-white/5 active:scale-95 group hover:shadow-2xl">
    <div className="w-16 h-16 group-hover:scale-110 transition-transform flex items-center justify-center">
      <img src={icon} alt={label} className="w-full h-full object-contain" />
    </div>
    <span className="font-black text-[10px] uppercase tracking-[0.3em] text-white/40 group-hover:text-white">{label}</span>
  </button>
);

export default App;
