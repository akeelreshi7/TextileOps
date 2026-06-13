'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { 
  Menu, X, BookOpen, Layers, Settings, Users, LayoutDashboard, 
  ChevronRight, ArrowRight, PackageSearch, PlusCircle, Pencil, Activity, Paperclip,
  Store, UserPlus, Trash2, FileText, Search
} from 'lucide-react';

export default function GuidePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('welcome');
  const [searchQuery, setSearchQuery] = useState('');

  const sections = [
    { id: 'welcome', title: 'Welcome to TextileOps', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'how-it-works', title: 'How TextileOps Works', icon: <Layers className="w-5 h-5" /> },
    { id: 'company-profile', title: 'Complete Your Company Profile', icon: <Settings className="w-5 h-5" /> },
    { id: 'invite-team', title: 'Invite Your Team', icon: <Users className="w-5 h-5" /> },
    { id: 'dashboard', title: 'Understanding the Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'samples-overview', title: 'Samples Overview', icon: <PackageSearch className="w-5 h-5" /> },
    { id: 'create-sample', title: 'Create Sample', icon: <PlusCircle className="w-5 h-5" /> },
    { id: 'edit-sample', title: 'Edit Sample', icon: <Pencil className="w-5 h-5" /> },
    { id: 'sample-status', title: 'Sample Status', icon: <Activity className="w-5 h-5" /> },
    { id: 'attach-files', title: 'Attach Files', icon: <Paperclip className="w-5 h-5" /> },
    { id: 'vendors-overview', title: 'Vendors Overview', icon: <Store className="w-5 h-5" /> },
    { id: 'add-vendor', title: 'Add Vendor', icon: <UserPlus className="w-5 h-5" /> },
    { id: 'edit-vendor', title: 'Edit Vendor', icon: <Pencil className="w-5 h-5" /> },
    { id: 'delete-vendor', title: 'Delete Vendor', icon: <Trash2 className="w-5 h-5" /> },
    { id: 'vendor-ledger', title: 'Vendor Ledger', icon: <FileText className="w-5 h-5" /> }
  ];

  const filteredSections = sections.filter(section => 
    section.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 text-white selection:bg-brand-teal selection:text-navy-900 font-sans">
      
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-navy-900/80 backdrop-blur-md border-b border-navy-600 h-[72px]">
        <div className="max-w-7xl mx-auto px-8 md:px-12 h-full flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight shrink-0">
            <div className="relative w-8 h-8 shrink-0">
              <Image src="/logo.svg" alt="TextileOps Logo" fill className="object-contain" priority />
            </div>
            <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
          </Link>

          <nav className="hidden lg:flex gap-8 items-center text-[15px] font-medium text-text-secondary">
            <Link href="/#product" className="hover:text-brand-teal transition-colors">Product</Link>
            <Link href="/#features" className="hover:text-brand-teal transition-colors">Features</Link>
            <Link href="/pricing" className="hover:text-brand-teal transition-colors">Pricing</Link>
            <Link href="/blog" className="hover:text-brand-teal transition-colors">Blog</Link>
            <Link href="/guide" className="text-brand-teal transition-colors">Guides</Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-6">
              <Link href="/login" className="text-[15px] font-semibold hover:text-brand-teal transition-colors">Login</Link>
              <Link href="/trial" className="bg-gradient-to-r from-brand-teal to-[#2563EB] text-white px-5 py-2.5 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8] transition-all transform hover:scale-105">
                Start Free Trial
              </Link>
            </div>
            <button
              className="lg:hidden p-2 text-text-secondary hover:text-brand-teal transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 right-0 bg-navy-800 border-b border-navy-600 py-6 px-6 space-y-6 shadow-2xl animate-in slide-in-from-top duration-300">
            <nav className="flex flex-col gap-4 text-lg font-medium">
              <Link href="/#product" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Product</Link>
              <Link href="/#features" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Features</Link>
              <Link href="/pricing" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Pricing</Link>
              <Link href="/blog" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Blog</Link>
              <Link href="/guide" onClick={() => setIsMenuOpen(false)} className="text-brand-teal">Guides</Link>
              <hr className="border-navy-600" />
              <Link href="/login" onClick={() => setIsMenuOpen(false)} className="hover:text-brand-teal">Login</Link>
            </nav>
            <Link
              href="/trial"
              onClick={() => setIsMenuOpen(false)}
              className="block w-full bg-gradient-to-r from-brand-teal to-[#2563EB] text-white text-center py-3 rounded-xl font-semibold text-[15px] hover:from-[#2563EB] hover:to-[#1D4ED8]"
            >
              Start Free Trial
            </Link>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-16 overflow-hidden border-b border-navy-600 bg-navy-800/30">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-brand-teal/5 blur-[100px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-8 md:px-12 relative z-10">
          <div className="flex items-center gap-3 text-brand-teal text-sm font-bold tracking-widest uppercase mb-4">
            <BookOpen className="w-4 h-4" /> Usage Guide
          </div>
          <h1 className="text-[38px] md:text-[54px] font-black leading-[1.1] tracking-[-1px] mb-6">
            Getting Started with Textile<span className="text-brand-teal">Ops</span>
          </h1>
          <p className="text-[18px] text-text-secondary max-w-2xl leading-relaxed">
            Everything you need to know to set up your workspace, invite your team, and start managing fabric samples like a pro.
          </p>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="max-w-7xl mx-auto px-8 md:px-12 py-16">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Sidebar Navigation */}
          <aside className="lg:w-1/4 shrink-0">
            <div className="sticky top-[100px] bg-navy-800/50 border border-navy-600 rounded-2xl p-6 max-h-[calc(100vh-140px)] flex flex-col">
              <h3 className="text-sm font-bold text-text-muted uppercase tracking-widest mb-4 shrink-0">On THIS PAGE</h3>
              
              {/* Search Bar */}
              <div className="relative mb-6 shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search guides..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-navy-900 border border-navy-600 rounded-xl py-2.5 pl-9 pr-4 text-sm text-white placeholder:text-text-muted focus:outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal transition-all"
                />
              </div>

              {/* Scrollable Navigation */}
              <nav className="flex flex-col gap-2 overflow-y-auto pr-2 flex-1">
                {filteredSections.length > 0 ? (
                  filteredSections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => scrollToSection(section.id)}
                      className={`flex items-center gap-3 w-full text-left px-4 py-3 rounded-xl text-[14px] font-medium transition-all shrink-0 ${
                        activeSection === section.id 
                          ? 'bg-brand-teal/10 text-brand-teal' 
                          : 'text-text-secondary hover:text-white hover:bg-navy-700'
                      }`}
                    >
                      <div className="shrink-0">{section.icon}</div>
                      <span className="truncate">{section.title}</span>
                    </button>
                  ))
                ) : (
                  <div className="text-sm text-text-muted text-center py-8">No results found.</div>
                )}
              </nav>
            </div>
          </aside>

          {/* Documentation Content */}
          <article className="lg:w-3/4 space-y-20 pb-20">
            
            {/* 1. Welcome */}
            <section id="welcome" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Welcome to TextileOps</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Welcome to TextileOps! We're thrilled to have you on board. TextileOps is designed to be the ultimate operating system for fabric sampling, approvals, and workflow management.
                </p>
                <p className="mt-4">
                  Whether you are a small manufacturer or a large enterprise, our platform will help you centralize your workflow, eliminate messy email chains, and accelerate your production cycle. Our mission is to give you complete visibility and control over your sampling process.
                </p>
                <div className="mt-8 bg-navy-800 border border-navy-600 p-6 rounded-2xl flex items-start gap-4">
                  <div className="mt-1 shrink-0 w-8 h-8 rounded-full bg-[#2563EB]/20 flex items-center justify-center text-[#2563EB]">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-2">Pro Tip</h4>
                    <p className="text-sm">Bookmark your dashboard login page so you and your team can access it instantly every day.</p>
                  </div>
                </div>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 2. How It Works */}
            <section id="how-it-works" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Layers className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">How TextileOps Works</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed mb-8">
                <p>TextileOps brings clarity to chaos. By moving your entire sampling process into one centralized hub, you eliminate friction and speed up approvals. Here is a high-level overview of your new workflow:</p>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6 mt-8">
                {[
                  { title: "Request Initiation", desc: "Start a sample request or receive one from your clients through the custom portal." },
                  { title: "Centralized Tracking", desc: "Every sample is tracked in real-time. You can see its location, status, and responsible party instantly." },
                  { title: "Approvals & Revisions", desc: "Manage feedback directly on the platform with timestamped history." },
                  { title: "Spec Generation", desc: "Automatically generate professional PDF spec sheets using the data collected." }
                ].map((item, idx) => (
                  <div key={idx} className="bg-navy-800 p-6 rounded-2xl border border-navy-600 hover:border-brand-teal/50 transition-colors">
                    <div className="text-brand-teal font-black text-xl mb-3">0{idx + 1}.</div>
                    <h3 className="text-white font-semibold text-lg mb-2">{item.title}</h3>
                    <p className="text-sm text-text-muted">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 3. Company Profile */}
            <section id="company-profile" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Settings className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Complete Your Company Profile</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Before you invite your team or clients, let's make the workspace yours. Setting up your profile ensures that all client-facing portals and generated PDFs carry your brand identity.
                </p>
                <ul className="space-y-4 mt-6 list-none pl-0">
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span><strong>Navigate to Settings:</strong> Find the settings gear icon from the main dashboard.</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span><strong>Upload your logo:</strong> This will be visible on your client portals and exported spec sheets.</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span><strong>Fill in business details:</strong> Add your address, contact info, and default sampling preferences to save time on future projects.</span>
                  </li>
                </ul>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 4. Invite Team */}
            <section id="invite-team" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Users className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Invite Your Team</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  TextileOps works best when your whole team is connected. Collaboration is seamless when everyone has access to the same centralized source of truth.
                </p>
                <div className="bg-gradient-to-br from-navy-800 to-navy-900 border border-navy-600 rounded-2xl p-8 mt-8">
                  <ol className="relative border-l border-navy-600 ml-3 space-y-8">
                    <li className="pl-8 relative">
                      <div className="absolute w-6 h-6 bg-brand-teal rounded-full -left-[12px] flex items-center justify-center text-navy-900 text-xs font-bold">1</div>
                      <h4 className="text-white font-semibold mb-1">Go to Team Management</h4>
                      <p className="text-sm text-text-muted">Located in your workspace settings.</p>
                    </li>
                    <li className="pl-8 relative">
                      <div className="absolute w-6 h-6 bg-brand-teal rounded-full -left-[12px] flex items-center justify-center text-navy-900 text-xs font-bold">2</div>
                      <h4 className="text-white font-semibold mb-1">Invite Members</h4>
                      <p className="text-sm text-text-muted">Click on "Invite Member" and enter their email address.</p>
                    </li>
                    <li className="pl-8 relative">
                      <div className="absolute w-6 h-6 bg-brand-teal rounded-full -left-[12px] flex items-center justify-center text-navy-900 text-xs font-bold">3</div>
                      <h4 className="text-white font-semibold mb-1">Assign Roles</h4>
                      <p className="text-sm text-text-muted">Assign roles (e.g., Admin, Operator, Viewer) to ensure everyone has the right level of access.</p>
                    </li>
                  </ol>
                </div>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 5. Dashboard */}
            <section id="dashboard" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <LayoutDashboard className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Understanding the Dashboard</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Your dashboard is your mission control center. It gives you a bird's-eye view of your entire operation while allowing you to dive deep into individual samples.
                </p>
                <div className="grid sm:grid-cols-2 gap-6 mt-8">
                  <div className="p-6 border border-navy-600 rounded-2xl bg-navy-800">
                    <h4 className="text-white font-semibold mb-2">Overview Metrics</h4>
                    <p className="text-sm">At the top, you'll see quick stats like "Active Samples", "Pending Approvals", and "Recent Activity".</p>
                  </div>
                  <div className="p-6 border border-navy-600 rounded-2xl bg-navy-800">
                    <h4 className="text-white font-semibold mb-2">The Pipeline</h4>
                    <p className="text-sm">Visual kanban-style boards show exactly where every fabric sample sits in the process.</p>
                  </div>
                  <div className="p-6 border border-navy-600 rounded-2xl bg-navy-800">
                    <h4 className="text-white font-semibold mb-2">Quick Actions</h4>
                    <p className="text-sm">Use the floating action button to instantly create a new sample request or invite a client.</p>
                  </div>
                  <div className="p-6 border border-navy-600 rounded-2xl bg-navy-800">
                    <h4 className="text-white font-semibold mb-2">Recent Notifications</h4>
                    <p className="text-sm">Never miss an update with real-time alerts on revisions, approvals, and comments.</p>
                  </div>
                </div>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 6. Samples Overview */}
            <section id="samples-overview" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <PackageSearch className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Samples Overview</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  The Samples section is the core of TextileOps. This is where all fabric samples are tracked, managed, and monitored throughout their lifecycle.
                </p>
                <p className="mt-4">
                  From the Samples page, you can view a comprehensive list of all active, pending, and completed samples. The interface provides powerful filtering and sorting capabilities, allowing you to quickly find specific samples based on client, status, or date.
                </p>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 7. Create Sample */}
            <section id="create-sample" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <PlusCircle className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Create Sample</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Creating a new sample request is the first step in the workflow. Here is how you do it:
                </p>
                <ul className="space-y-4 mt-6 list-none pl-0">
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span>Click the <strong>New Sample</strong> button located on your Dashboard or Samples page.</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span>Fill out the required information, such as the Sample Name, associated Client, and initial specifications.</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span>Click <strong>Create</strong> to initialize the sample. It will instantly appear in your pipeline with a status of 'Requested'.</span>
                  </li>
                </ul>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 8. Edit Sample */}
            <section id="edit-sample" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Pencil className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Edit Sample</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  As samples progress, you will often need to update their specifications or details based on client feedback or production reality.
                </p>
                <div className="bg-navy-800 p-6 rounded-2xl border border-navy-600 mt-6">
                  <p className="text-sm">
                    To edit a sample, open its detailed view and click the <strong>Edit</strong> button. You can modify any of the properties including dimensions, fabric composition, color codes, and tags. Remember to save your changes, which are then tracked in the sample's history log for full transparency.
                  </p>
                </div>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 9. Sample Status */}
            <section id="sample-status" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Activity className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Sample Status</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Keeping the sample status updated is crucial for accurate tracking and automated notifications. TextileOps uses standard statuses to denote where a sample is in the pipeline:
                </p>
                <div className="grid sm:grid-cols-2 gap-4 mt-6">
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-white">Requested</span>
                    <span className="text-sm">The sample has been created but work hasn't started.</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-white">In Progress</span>
                    <span className="text-sm">The factory or production team is actively working on the sample.</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-white">Pending Approval</span>
                    <span className="text-sm">Awaiting feedback from the client or internal coordinator.</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="font-semibold text-white">Approved / Rejected</span>
                    <span className="text-sm">The final decision on the sample iteration.</span>
                  </div>
                </div>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 10. Attach Files */}
            <section id="attach-files" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Paperclip className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Attach Files</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Context is everything. You can attach reference images, CAD files, tech packs, and client PDFs directly to any sample.
                </p>
                <p className="mt-4">
                  Navigate to the <strong>Files</strong> tab within a sample. Drag and drop your documents or click to upload. Files attached here are securely stored and instantly accessible to anyone viewing the sample, ensuring everyone works off the latest specifications and visuals.
                </p>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 11. Vendors Overview */}
            <section id="vendors-overview" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Store className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Vendors Overview</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  A robust supply chain starts with excellent vendor management. The Vendors section is your digital rolodex for managing relationships with all your suppliers, mills, and external partners.
                </p>
                <p className="mt-4">
                  From here, you can view your entire vendor list, check their contact details, review historical performance, and securely grant them access to their dedicated Vendor Portal where they can view assignments and update sample statuses.
                </p>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 12. Add Vendor */}
            <section id="add-vendor" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <UserPlus className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Add Vendor</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Onboarding a new vendor is quick and ensures all their details are stored securely.
                </p>
                <ul className="space-y-4 mt-6 list-none pl-0">
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span>Navigate to the <strong>Vendors</strong> page from the main sidebar.</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span>Click the <strong>Add Vendor</strong> button located in the top right corner.</span>
                  </li>
                  <li className="flex items-center gap-3">
                    <ArrowRight className="w-5 h-5 text-brand-teal shrink-0" />
                    <span>Fill in the required business details, contact person, and billing information. Once saved, the vendor is immediately available for assignment in your samples and purchase orders.</span>
                  </li>
                </ul>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 13. Edit Vendor */}
            <section id="edit-vendor" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Pencil className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Edit Vendor</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  Keep your vendor profiles up-to-date as relationships and personnel change.
                </p>
                <div className="bg-navy-800 p-6 rounded-2xl border border-navy-600 mt-6">
                  <p className="text-sm">
                    Select any vendor from your list to open their profile. Click the <strong>Edit Profile</strong> button to update their contact information, internal notes, or portal access rights. Changes are reflected immediately across the entire TextileOps platform.
                  </p>
                </div>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 14. Delete Vendor */}
            <section id="delete-vendor" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <Trash2 className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Delete Vendor</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  If you no longer work with a supplier, you can remove them to keep your list clean.
                </p>
                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                  <h4 className="text-red-400 font-semibold mb-2">Important Warning</h4>
                  <p className="text-sm text-red-200">
                    Deleting a vendor cannot be undone. To preserve historical integrity, we recommend archiving the vendor or marking them as "Inactive" if they have past sample records associated with them.
                  </p>
                </div>
                <p className="mt-4">
                  To proceed with deletion, open the vendor profile, click the settings icon, and select <strong>Delete Vendor</strong>. You will be asked to type the vendor's name to confirm the action.
                </p>
              </div>
            </section>

            <hr className="border-navy-600" />

            {/* 15. Vendor Ledger */}
            <section id="vendor-ledger" className="scroll-mt-32">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-brand-teal/10 rounded-2xl flex items-center justify-center text-brand-teal">
                  <FileText className="w-6 h-6" />
                </div>
                <h2 className="text-[32px] font-bold tracking-[-0.5px]">Vendor Ledger</h2>
              </div>
              <div className="prose prose-invert prose-lg max-w-none text-text-secondary leading-relaxed">
                <p>
                  The Vendor Ledger is a comprehensive financial and activity history for each of your suppliers.
                </p>
                <p className="mt-4">
                  Navigate to the <strong>Ledger</strong> tab within any vendor's profile. Here you will find a chronological record of all purchase orders, invoices, payments, and outstanding balances. You can export this ledger as a PDF or CSV file for reconciliation with your accounting software.
                </p>
              </div>
            </section>

          </article>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-20 border-t border-white/10 bg-navy-900 mt-auto">
        <div className="max-w-7xl mx-auto px-8 md:px-12">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
            <div className="col-span-2">
              <Link href="/" className="flex items-center gap-2.5 text-[24px] font-bold tracking-tight mb-8 shrink-0">
                <div className="relative w-8 h-8 shrink-0">
                  <Image src="/logo.svg" alt="TextileOps Logo" fill className="object-contain" />
                </div>
                <div className="whitespace-nowrap">Textile<span className="text-brand-teal">Ops</span></div>
              </Link>
              <p className="text-text-muted text-base max-w-sm leading-relaxed">
                The world's leading fabric sampling management system for professional textile teams.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Product</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/#product" className="hover:text-brand-teal">Overview</Link></li>
                <li><Link href="/#features" className="hover:text-brand-teal">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-brand-teal">Pricing</Link>
            <Link href="/blog" className="hover:text-brand-teal transition-colors">Blog</Link></li>
                <li><Link href="/pricing/trial" className="hover:text-brand-teal">Free Trial</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Company</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/about" className="hover:text-brand-teal">About</Link></li>
                <li><Link href="/contact" className="hover:text-brand-teal">Contact</Link></li>
                <li><Link href="/guide" className="hover:text-brand-teal">Guides</Link></li>
                <li><Link href="/blog" className="hover:text-brand-teal">Blog</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-base mb-8">Legal</h4>
              <ul className="space-y-4 text-text-muted text-sm">
                <li><Link href="/privacy" className="hover:text-brand-teal">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-brand-teal">Terms</Link></li>
                <li><Link href="/refund-policy" className="hover:text-brand-teal">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-12 border-t border-white/5 text-center text-text-muted text-sm">
            <p>&copy; {new Date().getFullYear()} TextileOps. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
