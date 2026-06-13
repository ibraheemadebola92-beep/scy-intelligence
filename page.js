"use client";

import { useState, useEffect } from "react";
import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

// ─── Firebase Setup ───────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyDLH9tVNRDCH5ddwIUgsxLIC11-Xc05NZg",
  authDomain: "scy-intelligence-ai.firebaseapp.com",
  projectId: "scy-intelligence-ai",
  storageBucket: "scy-intelligence-ai.firebasestorage.app",
  messagingSenderId: "17271700031",
  appId: "1:17271700031:web:99c29ee4affbcd600f968a",
  measurementId: "G-R1R1V30C7L",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const auth = getAuth(app);
const db = getFirestore(app);

// ─── IMPORTANT: Set your admin email here ────────────────────────────────────
const ADMIN_EMAIL = "ibraheemadebola92@gmail.com";

// ─── Portfolio Data ───────────────────────────────────────────────────────────
const portfolio = [
  {
    title: "Flyer Campaign",
    description: "Social media promotional flyer designed for maximum engagement.",
    tag: "Flyer Design",
    tagColor: "bg-pink-500/20 text-pink-300 border-pink-500/30",
    img: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&q=80",
  },
  {
    title: "AI Video Ad",
    description: "High-converting faceless advertisement with AI-generated visuals.",
    tag: "Video Creation",
    tagColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    img: "https://images.unsplash.com/photo-1536240478700-b869ad10e8ff?w=600&q=80",
  },
  {
    title: "Logo Branding",
    description: "Premium visual identity design crafted for brand personality.",
    tag: "Logo Design",
    tagColor: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    img: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&q=80",
  },
  {
    title: "Image Editing",
    description: "Professional photo retouching and creative compositing.",
    tag: "Image Editing",
    tagColor: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    img: "https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=600&q=80",
  },
  {
    title: "Faceless Ads",
    description: "Scroll-stopping faceless creatives for Instagram and TikTok.",
    tag: "Faceless Ads",
    tagColor: "bg-green-500/20 text-green-300 border-green-500/30",
    img: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=80",
  },
  {
    title: "Brand Identity",
    description: "Full brand kit with logo, palette, typography, and guidelines.",
    tag: "Branding",
    tagColor: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    img: "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600&q=80",
  },
];

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Website() {
  const [form, setForm] = useState({ name: "", service: "", details: "", email: "" });
  const [method, setMethod] = useState("flutterwave");
  const [opayPaid, setOpayPaid] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [auth2, setAuth2] = useState({ email: "", password: "", name: "" });
  const [isLogin, setIsLogin] = useState(true);
  const [authError, setAuthError] = useState("");
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]); // admin only

  const isAdmin = user?.email === ADMIN_EMAIL;

  // ── Listen to auth state ──
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // ── Load client orders when user logs in ──
  useEffect(() => {
    if (!user) return;
    if (isAdmin) {
      fetchAllOrders();
    } else {
      fetchMyOrders();
    }
  }, [user]);

  const fetchMyOrders = async () => {
    try {
      const q = query(collection(db, "orders"), where("uid", "==", user.uid));
      const snap = await getDocs(q);
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error(e);
    }
  };

  const fetchAllOrders = async () => {
    try {
      const snap = await getDocs(collection(db, "orders"));
      setAllOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) {
      console.error(e);
    }
  };

  // ── Auth handlers ──
  const handleAuthChange = (e) => setAuth2({ ...auth2, [e.target.name]: e.target.value });

  const handleAuth = async () => {
    setAuthError("");
    if (!auth2.email || !auth2.password) {
      setAuthError("Please fill all fields.");
      return;
    }
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, auth2.email, auth2.password);
      } else {
        await createUserWithEmailAndPassword(auth, auth2.email, auth2.password);
      }
    } catch (err) {
      setAuthError(err.message.replace("Firebase: ", ""));
    }
  };

  const logout = () => signOut(auth);

  // ── Form handler ──
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // ── WhatsApp (fixed template literal) ──
  const handleWhatsApp = () => {
    const message = `Hello SCY Intelligence AI Studio,%0A%0AMy Name: ${form.name}%0AService Needed: ${form.service}%0ADetails: ${form.details}`;
    window.open(`https://wa.me/2348103348891?text=${message}`, "_blank");
  };

  // ── OPay Manual Payment ──
  const handleOpay = () => {
    if (!form.name || !form.email) {
      alert("Please fill your name and email first");
      return;
    }
    const message = `Hello SCY Intelligence AI Studio,%0A%0AI just made an OPay payment.%0A%0AName: ${form.name}%0AEmail: ${form.email}%0AService: ${form.service}%0ADetails: ${form.details}%0A%0APlease confirm my payment.`;
    window.open(`https://wa.me/2348103348891?text=${message}`, "_blank");
    setOpayPaid(true);
  };
  const saveOrder = async (ref, amount) => {
    if (!user) return;
    await addDoc(collection(db, "orders"), {
      uid: user.uid,
      clientName: form.name,
      clientEmail: form.email,
      service: form.service,
      details: form.details,
      amount,
      reference: ref,
      status: "Paid",
      createdAt: serverTimestamp(),
    });
    fetchMyOrders();
    if (isAdmin) fetchAllOrders();
  };

  // ── PDF Receipt ──
  const generateReceipt = (ref) => {
    const receiptWindow = window.open("", "_blank");
    receiptWindow.document.write(`
      <html><head><title>Receipt - SCY</title></head>
      <body style="font-family:sans-serif;padding:30px;max-width:500px;margin:auto;">
        <div style="text-align:center;">
          <h2 style="color:#7c3aed;">SCY Intelligence AI Studio</h2>
          <p style="color:#888;">Official Payment Receipt</p>
        </div>
        <hr/>
        <p><strong>Customer:</strong> ${form.name}</p>
        <p><strong>Email:</strong> ${form.email}</p>
        <p><strong>Service:</strong> ${form.service}</p>
        <p><strong>Reference:</strong> ${ref}</p>
        <p><strong>Amount:</strong> ₦5,000</p>
        <p style="color:green;"><strong>Status:</strong> ✅ PAID</p>
        <hr/>
        <p style="text-align:center;color:#888;">Thank you for choosing SCY Intelligence AI Studio</p>
        <script>window.onload = function(){ window.print(); }<\/script>
      </body></html>
    `);
  };

  // ── Payment ──
  const payWithFlutterwave = () => {
    window.FlutterwaveCheckout({
      public_key: "YOUR_FLUTTERWAVE_PUBLIC_KEY",
      tx_ref: "scy-" + Date.now(),
      amount: 5000,
      currency: "NGN",
      payment_options: "card, banktransfer, ussd",
      customer: { email: form.email, name: form.name },
      customizations: { title: "SCY Intelligence AI Studio", description: form.service },
      callback: async function (response) {
        await saveOrder(response.transaction_id, 5000);
        generateReceipt(response.transaction_id);
        alert("Payment successful!");
      },
      onclose: function () {},
    });
  };

  const payWithPaystack = () => {
    const handler = window.PaystackPop.setup({
      key: "YOUR_PAYSTACK_PUBLIC_KEY",
      email: form.email,
      amount: 5000 * 100,
      currency: "NGN",
      callback: async function (response) {
        await saveOrder(response.reference, 5000);
        generateReceipt(response.reference);
        alert("Payment successful!");
      },
      onClose: function () {},
    });
    handler.openIframe();
  };

  const handlePay = () => {
    if (!form.email || !form.name) { alert("Please fill your name and email"); return; }
    if (!user) { alert("Please log in before paying"); return; }
    method === "flutterwave" ? payWithFlutterwave() : payWithPaystack();
  };

  // ── Loading state ──
  if (authLoading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-white/50 animate-pulse">Loading...</p>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <script src="https://checkout.flutterwave.com/v3.js" />
      <script src="https://js.paystack.co/v1/inline.js" />

      {/* Header */}
      <header className="p-8 border-b border-white/10 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">SCY Intelligence AI Studio</h1>
          <p className="mt-2 text-white/60">AI-powered creative solutions</p>
        </div>
        {user && (
          <div className="flex items-center gap-4">
            {isAdmin && (
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold">
                ADMIN
              </span>
            )}
            <span className="text-white/60 text-sm hidden md:block">{user.email}</span>
            <button onClick={logout} className="px-4 py-2 rounded-xl bg-red-500/20 text-red-300 border border-red-500/30 text-sm">
              Logout
            </button>
          </div>
        )}
      </header>

      <main className="p-8 grid gap-10">

        {/* ── Auth Section ── */}
        {!user ? (
          <section className="p-8 rounded-2xl bg-white/5 max-w-xl">
            <h2 className="text-3xl font-bold mb-6">{isLogin ? "Client Login" : "Create Account"}</h2>
            <div className="grid gap-4">
              {!isLogin && (
                <input name="name" placeholder="Full Name" onChange={handleAuthChange}
                  className="p-3 rounded-xl bg-black border border-white/10 outline-none focus:border-purple-500" />
              )}
              <input name="email" placeholder="Email Address" onChange={handleAuthChange}
                className="p-3 rounded-xl bg-black border border-white/10 outline-none focus:border-purple-500" />
              <input type="password" name="password" placeholder="Password" onChange={handleAuthChange}
                className="p-3 rounded-xl bg-black border border-white/10 outline-none focus:border-purple-500" />

              {authError && <p className="text-red-400 text-sm">{authError}</p>}

              <button onClick={handleAuth} className="p-4 rounded-xl bg-purple-500 font-bold hover:bg-purple-600 transition">
                {isLogin ? "Login" : "Create Account"}
              </button>
              <button onClick={() => { setIsLogin(!isLogin); setAuthError(""); }} className="text-white/50 text-sm hover:text-white transition">
                {isLogin ? "Don't have an account? Create one" : "Already have an account? Login"}
              </button>
            </div>
          </section>
        ) : (

          /* ── Client Dashboard ── */
          !isAdmin && (
            <section className="p-6 rounded-2xl bg-green-500/10 border border-green-500/20 max-w-4xl">
              <h2 className="text-2xl font-bold">Welcome, {user.displayName || user.email}</h2>

              <div className="mt-8 grid md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <h3 className="text-xl font-semibold">Orders</h3>
                  <p className="text-4xl font-bold mt-3">{orders.length}</p>
                  <p className="text-white/60 mt-2">Completed Projects</p>
                </div>
                <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <h3 className="text-xl font-semibold">Payments</h3>
                  <p className="text-4xl font-bold mt-3">
                    ₦{orders.reduce((sum, o) => sum + (o.amount || 0), 0).toLocaleString()}
                  </p>
                  <p className="text-white/60 mt-2">Total Paid</p>
                </div>
                <div className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <h3 className="text-xl font-semibold">Receipts</h3>
                  <p className="text-4xl font-bold mt-3">{orders.length}</p>
                  <p className="text-white/60 mt-2">Available</p>
                </div>
              </div>

              {/* Client Orders */}
              <div className="mt-8 p-6 rounded-2xl bg-black/40 border border-white/10">
                <h3 className="text-xl font-bold mb-4">Your Orders</h3>
                {orders.length === 0 ? (
                  <p className="text-white/40">No orders yet. Book a service below!</p>
                ) : (
                  <div className="grid gap-3">
                    {orders.map((o) => (
                      <div key={o.id} className="flex items-center justify-between border-b border-white/10 pb-3">
                        <div>
                          <p className="font-semibold">{o.service}</p>
                          <p className="text-xs text-white/40">{o.reference}</p>
                        </div>
                        <div className="text-right">
                          <p>₦{o.amount?.toLocaleString()}</p>
                          <p className="text-xs text-green-400">{o.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )
        )}

        {/* ── Admin Dashboard (ONLY visible to admin email) ── */}
        {isAdmin && (
          <section className="p-8 rounded-2xl bg-white/5 border border-purple-500/20">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold">Admin Dashboard</h2>
                <p className="text-white/60 mt-1">Manage clients, orders and payments</p>
              </div>
              <span className="px-4 py-2 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm font-bold">
                Admin Access
              </span>
            </div>

            {/* Stats */}
            <div className="grid md:grid-cols-4 gap-6">
              {[
                { label: "Total Orders", value: allOrders.length },
                { label: "Revenue", value: `₦${allOrders.reduce((s, o) => s + (o.amount || 0), 0).toLocaleString()}` },
                { label: "Paid", value: allOrders.filter((o) => o.status === "Paid").length },
                { label: "Pending", value: allOrders.filter((o) => o.status !== "Paid").length },
              ].map((stat, i) => (
                <div key={i} className="p-6 rounded-2xl bg-black/40 border border-white/10">
                  <p className="text-white/60 text-sm">{stat.label}</p>
                  <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
                </div>
              ))}
            </div>

            {/* Orders Table */}
            <div className="mt-8 p-6 rounded-2xl bg-black/40 border border-white/10 overflow-x-auto">
              <h3 className="text-xl font-bold mb-4">All Orders</h3>
              {allOrders.length === 0 ? (
                <p className="text-white/40">No orders yet.</p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-white/50">
                      <th className="pb-3">Client</th>
                      <th className="pb-3">Service</th>
                      <th className="pb-3">Amount</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Reference</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allOrders.map((o) => (
                      <tr key={o.id} className="border-b border-white/5">
                        <td className="py-3">{o.clientName}</td>
                        <td>{o.service}</td>
                        <td>₦{o.amount?.toLocaleString()}</td>
                        <td><span className="text-green-400">{o.status}</span></td>
                        <td className="text-white/40 text-xs">{o.reference}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        )}

        {/* ── Book & Pay ── */}
        <section className="p-8 rounded-2xl bg-white/5 max-w-2xl">
          <p className="text-green-400 mb-4 text-sm">
            ✔ Official receipt sent via payment provider. ✔ Branded PDF receipt opens after payment.
          </p>
          <h2 className="text-3xl font-bold">Book & Pay</h2>

          <div className="mt-6 grid gap-4">
            <input name="name" placeholder="Your Name" onChange={handleChange}
              className="p-3 rounded-xl bg-black border border-white/10 outline-none focus:border-purple-500" />
            <input name="email" placeholder="Your Email" onChange={handleChange}
              className="p-3 rounded-xl bg-black border border-white/10 outline-none focus:border-purple-500" />

            <select name="service" onChange={handleChange}
              className="p-3 rounded-xl bg-black border border-white/10 outline-none focus:border-purple-500">
              <option>Select Service</option>
              <optgroup label="Design & Media">
                <option>Flyer Design</option>
                <option>Faceless Ads</option>
                <option>Video Creation</option>
                <option>Logo Design</option>
                <option>Image Editing</option>
              </optgroup>
              <optgroup label="AI & Tech">
                <option>Prompt Engineering</option>
                <option>AI Engineering</option>
                <option>Website Development</option>
                <option>App Development</option>
              </optgroup>
            </select>

            <textarea name="details" placeholder="Project Details" onChange={handleChange}
              className="p-3 rounded-xl bg-black border border-white/10 h-32 outline-none focus:border-purple-500" />

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={method === "flutterwave"} onChange={() => setMethod("flutterwave")} />
                Flutterwave
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={method === "paystack"} onChange={() => setMethod("paystack")} />
                Paystack
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" checked={method === "opay"} onChange={() => setMethod("opay")} />
                OPay
              </label>
            </div>

            {method === "opay" && (
              <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 text-sm">
                <p className="font-bold text-green-400 mb-2">💳 OPay Payment Instructions</p>
                <p className="text-white/70">1. Send <strong>₦5,000</strong> to OPay account:</p>
                <p className="text-white font-bold mt-1">📱 Account Number: <span className="text-green-400">8103348881</span></p>
                <p className="text-white font-bold">👤 Account Name: <span className="text-green-400">ELELU IBRAHIM ADEBOLA</span></p>
                <p className="text-white font-bold">🏦 Bank: <span className="text-green-400">OPay</span></p>
                <p className="text-white/70 mt-2">2. Click the button below to confirm via WhatsApp</p>
                {opayPaid && <p className="text-green-400 mt-2 font-bold">✅ Confirmation sent! We'll verify shortly.</p>}
              </div>
            )}

            {method !== "opay" ? (
              <button onClick={handlePay} className="p-4 rounded-xl bg-purple-500 font-bold hover:bg-purple-600 transition">
                Pay ₦5,000
              </button>
            ) : (
              <button onClick={handleOpay} className="p-4 rounded-xl bg-green-600 font-bold hover:bg-green-700 transition">
                ✅ I've Paid — Confirm via WhatsApp
              </button>
            )}
            <button onClick={handleWhatsApp} className="p-4 rounded-xl bg-green-500 text-black font-bold hover:bg-green-400 transition">
              Chat on WhatsApp
            </button>
          </div>
        </section>

        {/* ── Portfolio ── */}
        <section className="p-8 rounded-2xl bg-white/5 border border-white/10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold">Portfolio Showcase</h2>
              <p className="text-white/50 mt-1">Real work. Real results.</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-white/60 border border-white/10">
              6 Projects
            </span>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {portfolio.map((item, i) => (
              <div key={i} className="group rounded-2xl overflow-hidden bg-black/40 border border-white/10 hover:border-white/30 transition-all duration-300">
                <div className="relative overflow-hidden h-48">
                  <img src={item.img} alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className={`absolute top-3 left-3 text-xs px-2 py-1 rounded-full border font-medium ${item.tagColor}`}>
                    {item.tag}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg">{item.title}</h3>
                  <p className="text-white/55 text-sm mt-1 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── File Upload ── */}
        <section className="p-8 rounded-2xl bg-white/5 border border-white/10">
          <h2 className="text-3xl font-bold mb-4">Client File Upload</h2>
          <div className="p-6 rounded-2xl bg-black/40 border border-dashed border-white/20 text-center">
            <input type="file" className="mb-4" />
            <p className="text-white/60">Upload reference files, logos, videos or project materials.</p>
          </div>
        </section>

      </main>
    </div>
  );
}
