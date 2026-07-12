import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle, Briefcase, FileText, UserCheck, Shield, BarChart3, 
  ChevronDown, Send, Star, Users, ArrowRight, PlayCircle
} from 'lucide-react';

const LandingPage: React.FC = () => {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'annually'>('monthly');
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  const testimonials = [
    {
      quote: "CareerHub has revolutionized how we manage our internship program. The ability to track everything in one place is a game-changer.",
      author: "Dr. Aisha Bello",
      role: "University Admin",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=60"
    },
    {
      quote: "Submitting my log sheets and getting feedback has never been easier. The mobile access is fantastic for when I'm on the go.",
      author: "John Okoro",
      role: "Student",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=60"
    },
    {
      quote: "I can quickly review my students' progress and provide meaningful feedback without shuffling through emails and papers. Highly recommended!",
      author: "Emily White",
      role: "Industry Supervisor",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=60"
    }
  ];

  const features = [
    {
      title: "Student Placement Management",
      desc: "Allow universities to assign or approve internships, including company contacts, dates, and status.",
      icon: Briefcase
    },
    {
      title: "Daily/Weekly Log Sheets",
      desc: "Students can fill logsheets; supervisors review and comment. Downloadable PDFs for official submissions.",
      icon: FileText
    },
    {
      title: "Supervisor Review System",
      desc: "Supervisors can rate and leave detailed feedback with customizable rubrics per faculty/program.",
      icon: UserCheck
    },
    {
      title: "Saved Jobs & Drives",
      desc: "Allow students to bookmark listings, check drive dates, cutoff CGPA, and track progress.",
      icon: Star
    },
    {
      title: "Notifications & Reminders",
      desc: "Automated alerts categorized by placement, internship, and interview stages.",
      icon: Shield
    },
    {
      title: "Reports & Analytics",
      desc: "Admins can view student progress, placement trends, and identify pending reviews at a glance.",
      icon: BarChart3
    }
  ];

  const faqs = [
    {
      q: "How does the company verification workflow work?",
      a: "When a recruiter registers, their company profile enters a 'Pending' status. The Training & Placement Officer (TPO) reviews company documents (Registration number, official website, official email) to approve or reject them before they can list jobs."
    },
    {
      q: "What is the Placement Readiness Score?",
      a: "It is a dynamic metric computed based on multiple weights: CGPA (20%), Projects (25%), Resume version count (20%), DSA score (15%), Certificates (10%), and Communication (10%). It provides student actionable tips to improve eligibility."
    },
    {
      q: "Can students upload multiple versions of their resume?",
      a: "Yes, students can manage and upload multiple resumes tailored for specific companies (e.g. General, Amazon, ML) and mark one as primary for placement drive shortlists."
    },
    {
      q: "Is there a unified event calendar?",
      a: "Yes, recruiters, TPOs, mentors, and students share a unified dashboard calendar displaying placement drives, online assessment deadlines, and interview schedules."
    }
  ];

  return (
    <div className="bg-slate-950 text-white min-h-screen selection:bg-brand-500 selection:text-white font-sans overflow-x-hidden">
      {/* Top Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-16 border-b border-white/5 bg-slate-950/80 backdrop-blur z-50">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <span className="text-xl font-bold bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">CareerHub</span>
            <div className="hidden md:flex space-x-6 text-sm text-gray-400">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/login" className="text-sm font-semibold hover:text-brand-400 transition-colors">Sign In</Link>
            <Link to="/login" className="bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 shadow-lg shadow-brand-600/20">
              Request Demo
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 px-6 overflow-hidden">
        {/* Glow circles */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 h-[500px] w-[500px] rounded-full bg-violet-600/10 blur-3xl"></div>
        <div className="absolute top-1/3 right-1/4 h-[300px] w-[300px] rounded-full bg-cyan-600/5 blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 relative">
          <div className="flex-1 space-y-6 text-center lg:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-950/50 border border-brand-800/30 rounded-full text-xs font-semibold text-brand-400">
              <CheckCircle className="h-3.5 w-3.5" /> Core SaaS Architecture V1.0 Approved
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Streamline Student Internship <br/>
              <span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Placements with Ease</span>
            </h1>
            <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0">
              A centralized university SaaS platform for drives, applications, weekly logsheets, assessments, and real-time student placement readiness scoring.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link to="/login" className="w-full sm:w-auto bg-brand-600 hover:bg-brand-500 px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 group transition-all duration-200 shadow-xl shadow-brand-600/25">
                Get Started Free <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="w-full sm:w-auto bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors">
                <PlayCircle className="h-4 w-4" /> Try Live Dashboard
              </Link>
            </div>
          </div>

          <div className="flex-1 w-full max-w-xl lg:max-w-none">
            {/* Visual Glassmorphic Dashboard Preview mockup */}
            <div className="glass-dark border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-500 to-cyan-500"></div>
              
              <div className="flex justify-between items-center pb-4 border-b border-white/5">
                <div className="flex items-center space-x-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                  <div className="h-3 w-3 rounded-full bg-green-500"></div>
                </div>
                <span className="text-xs text-gray-500">careerhub.college.edu/dashboard</span>
              </div>
              
              <div className="space-y-4 mt-4 text-left">
                {/* Visual stats cards block */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-400 block font-semibold uppercase tracking-wider">Placement Rate</span>
                    <span className="text-2xl font-bold text-cyan-400 mt-1 block">84.2%</span>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-400 block font-semibold uppercase tracking-wider">Highest Package</span>
                    <span className="text-2xl font-bold text-violet-400 mt-1 block">42.5 LPA</span>
                  </div>
                </div>

                {/* Simulated Kanban widget */}
                <div className="bg-slate-900/40 p-4 rounded-xl border border-white/5 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-200">Rohan Verma (Applied)</span>
                    <span className="px-2 py-0.5 rounded-full text-[9px] bg-yellow-500/20 text-yellow-300 font-semibold">OA Scheduled</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5">
                    <div className="bg-brand-500 h-1.5 rounded-full" style={{width: '60%'}}></div>
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-400 font-semibold">
                    <span>Applied</span>
                    <span>OA</span>
                    <span>Technical</span>
                    <span>HR</span>
                    <span>Offer</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-24 border-t border-white/5 bg-slate-950 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Key Features</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Everything you need to manage your university's internship and placement program efficiently.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="bg-slate-900/30 p-8 rounded-2xl border border-white/5 hover:border-brand-500/30 transition-all duration-300 group">
                  <div className="h-12 w-12 rounded-xl bg-brand-600/10 flex items-center justify-center text-brand-400 mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section id="workflow" className="py-24 border-t border-white/5 bg-slate-900/20 px-6">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">How It Works</h2>
            <p className="text-gray-400 max-w-xl mx-auto">A simple and straightforward process to get your placement cell up and running.</p>
          </div>

          <div className="relative border-l border-white/10 pl-6 ml-4 space-y-12 text-left">
            <div className="relative">
              <span className="absolute -left-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold ring-4 ring-slate-950">1</span>
              <h4 className="font-bold text-white text-lg">Admin / TPO Sets Up Session</h4>
              <p className="text-gray-400 text-sm mt-1">TPOs define departments, approve registered recruiter company profiles, and establish placement drives.</p>
            </div>
            
            <div className="relative">
              <span className="absolute -left-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold ring-4 ring-slate-950">2</span>
              <h4 className="font-bold text-white text-lg">Students Upload Resumes & Check Score</h4>
              <p className="text-gray-400 text-sm mt-1">Students complete profiles, upload multiple tailored resumes, review their dynamic Placement Readiness Score, and bookmark job listings.</p>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold ring-4 ring-slate-950">3</span>
              <h4 className="font-bold text-white text-lg">Applications & Kanban Shifting</h4>
              <p className="text-gray-400 text-sm mt-1">Eligible students apply. Recruiters drag applicants through the 10-stage pipeline (Applied, OA, Technical, HR, Joined) via the Kanban dashboard.</p>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold ring-4 ring-slate-950">4</span>
              <h4 className="font-bold text-white text-lg">Internships Logs & Faculty Review</h4>
              <p className="text-gray-400 text-sm mt-1">Selected students log weekly tasks, hours worked, and problems faced. Faculty mentors review logsheets, input comments, and issue grades.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 border-t border-white/5 bg-slate-950 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Loved by Universities and Students</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, index) => (
              <div key={index} className="bg-slate-900/20 p-8 rounded-2xl border border-white/5 relative">
                <div className="flex items-center space-x-3 mb-6">
                  <img src={test.avatar} alt={test.author} className="h-10 w-10 rounded-full object-cover" />
                  <div>
                    <h5 className="font-semibold text-sm text-white">{test.author}</h5>
                    <p className="text-[10px] text-gray-400">{test.role}</p>
                  </div>
                </div>
                <p className="text-gray-300 text-sm italic leading-relaxed">"{test.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 border-t border-white/5 bg-slate-900/10 px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Flexible Pricing for Every Institution</h2>
            <p className="text-gray-400 max-w-xl mx-auto">Starter plans to full university-wide deployment, complete with a 30-day trial.</p>
            
            {/* Billing period switcher */}
            <div className="inline-flex bg-slate-900 p-1 rounded-lg border border-white/5">
              <button 
                onClick={() => setBillingPeriod('monthly')}
                className={`px-3 py-1.5 text-xs font-semibold rounded ${billingPeriod === 'monthly' ? 'bg-brand-600 text-white' : 'text-gray-400'}`}
              >
                Monthly
              </button>
              <button 
                onClick={() => setBillingPeriod('annually')}
                className={`px-3 py-1.5 text-xs font-semibold rounded ${billingPeriod === 'annually' ? 'bg-brand-600 text-white' : 'text-gray-400'}`}
              >
                Annually (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Starter Plan */}
            <div className="bg-slate-900/30 p-8 rounded-2xl border border-white/5 space-y-6">
              <div>
                <h4 className="font-bold text-white text-lg">Starter</h4>
                <p className="text-xs text-gray-400 mt-1">For single engineering branches.</p>
              </div>
              <div className="text-3xl font-extrabold text-white">
                ${billingPeriod === 'monthly' ? '99' : '79'}<span className="text-xs text-gray-400 font-normal">/month</span>
              </div>
              <ul className="space-y-3 text-xs text-gray-300">
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Up to 200 Students</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Max 15 Recruiters</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Basic TPO Dashboards</li>
                <li className="flex items-center text-gray-500"><CheckCircle className="h-4 w-4 mr-2" /> Weekly log sheets review</li>
              </ul>
              <Link to="/login" className="block text-center bg-white/5 hover:bg-white/10 text-white py-2 rounded-lg text-xs font-bold transition-all border border-white/10">
                Start Trial
              </Link>
            </div>

            {/* Department Plan */}
            <div className="bg-slate-900/50 p-8 rounded-2xl border-2 border-brand-500 relative space-y-6 shadow-xl shadow-brand-500/5">
              <span className="absolute top-0 right-6 -translate-y-1/2 bg-brand-600 text-white text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">Most Popular</span>
              <div>
                <h4 className="font-bold text-white text-lg">Departmental</h4>
                <p className="text-xs text-gray-400 mt-1">For mid-sized polytechnics.</p>
              </div>
              <div className="text-3xl font-extrabold text-white">
                ${billingPeriod === 'monthly' ? '249' : '199'}<span className="text-xs text-gray-400 font-normal">/month</span>
              </div>
              <ul className="space-y-3 text-xs text-gray-300">
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Up to 1000 Students</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Unlimited Recruiters</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Dynamic Placement Timelines</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Internship Work Logs Reviews</li>
              </ul>
              <Link to="/login" className="block text-center bg-brand-600 hover:bg-brand-500 text-white py-2 rounded-lg text-xs font-bold transition-all shadow-lg shadow-brand-600/20">
                Start Trial
              </Link>
            </div>

            {/* University Plan */}
            <div className="bg-slate-900/30 p-8 rounded-2xl border border-white/5 space-y-6">
              <div>
                <h4 className="font-bold text-white text-lg">University</h4>
                <p className="text-xs text-gray-400 mt-1">Campus wide integration.</p>
              </div>
              <div className="text-3xl font-extrabold text-white">
                ${billingPeriod === 'monthly' ? '599' : '479'}<span className="text-xs text-gray-400 font-normal">/month</span>
              </div>
              <ul className="space-y-3 text-xs text-gray-300">
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Unlimited Students</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Multi-branch TPO Roles</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> System Audit Trails</li>
                <li className="flex items-center"><CheckCircle className="h-4 w-4 mr-2 text-brand-500" /> Custom lookup departments</li>
              </ul>
              <Link to="/login" className="block text-center bg-white/5 hover:bg-white/10 text-white py-2 rounded-lg text-xs font-bold transition-all border border-white/10">
                Start Trial
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-24 border-t border-white/5 bg-slate-950 px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          <h2 className="text-3xl font-extrabold text-center">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div key={index} className="bg-slate-900/20 rounded-xl border border-white/5 overflow-hidden">
                  <button 
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full px-6 py-4 flex justify-between items-center font-semibold text-sm text-left hover:bg-white/5 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-4 pt-1 text-xs text-gray-400 leading-relaxed border-t border-white/5">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 border-t border-white/5 bg-slate-900/10 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h3 className="text-2xl font-bold">Get Updates & Early Access</h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto">Be the first to get updates on new features and exclusive early access to beta programs.</p>
          
          {newsletterSuccess ? (
            <div className="text-emerald-400 font-semibold text-sm">Thank you for subscribing! We'll keep you updated.</div>
          ) : (
            <form 
              onSubmit={(e) => { e.preventDefault(); setNewsletterSuccess(true); }}
              className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
            >
              <input 
                type="email" 
                required 
                placeholder="Enter your official email"
                className="flex-1 px-4 py-2.5 rounded-lg border border-white/10 bg-slate-900/50 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-brand-500" 
              />
              <button 
                type="submit"
                className="bg-brand-600 hover:bg-brand-500 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-slate-950 py-12 px-6 text-sm text-gray-500">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <span className="text-lg font-bold text-white">CareerHub</span>
            <p className="text-xs leading-relaxed text-gray-400"> مرکزی یونیورسٹیوں کے لیے سمارٹ پلیسمنٹ اور انٹرنشپ مینجمنٹ پلیٹ فارم۔</p>
          </div>
          <div className="space-y-2">
            <span className="font-semibold text-white text-xs block uppercase tracking-wider">Platform</span>
            <a href="#features" className="hover:text-white block text-xs">Home</a>
            <a href="#pricing" className="hover:text-white block text-xs">Pricing</a>
            <Link to="/login" className="hover:text-white block text-xs">Sign In</Link>
          </div>
          <div className="space-y-2">
            <span className="font-semibold text-white text-xs block uppercase tracking-wider">Company</span>
            <a href="#" className="hover:text-white block text-xs">FAQ</a>
            <a href="#" className="hover:text-white block text-xs">Contact Us</a>
          </div>
          <div className="space-y-2">
            <span className="font-semibold text-white text-xs block uppercase tracking-wider">Connect</span>
            <a href="#" className="hover:text-white block text-xs">Twitter</a>
            <a href="#" className="hover:text-white block text-xs">LinkedIn</a>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 border-t border-white/5 flex flex-col sm:flex-row justify-between text-xs text-gray-400">
          <span>© 2026 CareerHub. All rights reserved.</span>
          <div className="flex space-x-4 mt-2 sm:mt-0">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
