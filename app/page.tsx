'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Bot,
  Sparkles,
  ArrowRight,
  Users,
  Code2,
  Zap,
  CheckCircle2,
  ShieldCheck,
  MessageSquare,
} from 'lucide-react'

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant Knowledge Base (RAG)',
    desc: 'Paste your business services, pricing, and FAQs. Your AI agent learns everything in seconds.',
  },
  {
    icon: Users,
    title: 'Automatic Lead Capture',
    desc: 'Detects customer names, phone numbers, and inquiries during live chat and saves them straight to your dashboard.',
  },
  {
    icon: Code2,
    title: '1-Click Website Embed',
    desc: 'Copy a single HTML snippet and paste it onto any website—WordPress, Shopify, or custom Next.js.',
  },
  {
    icon: ShieldCheck,
    title: '24/7 Sales & Support',
    desc: 'Never miss a late-night customer inquiry. Respond accurately in under 2 seconds, all day and night.',
  },
]

const PRICING = [
  {
    name: 'Starter',
    price: '$29',
    desc: 'Perfect for local clinics, salons, and small businesses.',
    features: ['1 Custom AI Agent', 'Unlimited Knowledge Base Chunks', 'Automatic Lead Capture', 'CSV Lead Export'],
    popular: false,
  },
  {
    name: 'Pro Agency',
    price: '$79',
    desc: 'Built for growing businesses and digital agencies.',
    features: [
      'Up to 10 AI Agents',
      'Priority AI Response Speed',
      'Custom Embeddable Widget',
      'Full Lead Management Dashboard',
    ],
    popular: true,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 bg-grid-pattern text-zinc-100 selection:bg-indigo-500/30">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-950/50">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">LeadBot AI</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-zinc-300 hover:text-white px-4 py-2 transition"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="text-sm font-medium px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-md shadow-indigo-950/50 transition"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 pt-20 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium mb-6"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI-Powered Sales & Lead Generation Platform
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight mb-6"
        >
          Turn Website Visitors Into{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 bg-clip-text text-transparent">
            Booked Leads 24/7
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.16 }}
          className="text-zinc-400 text-base sm:text-lg max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Train a custom AI agent on your business data in 60 seconds. Answer customer questions
          instantly, capture contact details automatically, and embed it on your site with one line of code.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-950/60 transition"
          >
            Build Your AI Agent
            <ArrowRight className="w-4 h-4" />
          </Link>
          <a
            href="#features"
            className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-200 font-medium text-sm transition"
          >
            See How It Works
          </a>
        </motion.div>

        {/* Interactive Mockup Preview */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.32 }}
          className="mt-16 max-w-3xl mx-auto rounded-2xl bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 p-6 text-left shadow-2xl shadow-indigo-950/30"
        >
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-zinc-800">
            <MessageSquare className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-medium text-zinc-300">Live Lead Capture Preview</span>
            <span className="ml-auto text-[11px] text-emerald-400 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Online
            </span>
          </div>
          <div className="space-y-3 text-sm">
            <div className="flex justify-end">
              <div className="bg-indigo-600 text-white px-4 py-2 rounded-2xl rounded-br-sm max-w-md">
                Hi! What is the price for Teeth Whitening? I want to book for tomorrow.
              </div>
            </div>
            <div className="flex justify-start">
              <div className="bg-zinc-950 border border-zinc-800 text-zinc-200 px-4 py-2.5 rounded-2xl rounded-bl-sm max-w-md">
                Teeth Whitening is <strong className="text-white">PKR 18,000</strong>. Please share
                your <strong className="text-white">Name</strong> and{' '}
                <strong className="text-white">Phone/WhatsApp</strong> to confirm your slot!
              </div>
            </div>
            <div className="flex items-center gap-2 pt-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Lead automatically saved to your Dashboard & ready for CSV Export.
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20 border-t border-zinc-800/60">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold mb-3">Everything You Need to Automate Sales</h2>
          <p className="text-zinc-400 text-sm">
            No coding required. Launch a trained AI sales representative in minutes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURES.map((f, idx) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              className="p-6 rounded-2xl bg-zinc-900/70 backdrop-blur-md border border-zinc-800/80 hover:border-indigo-500/40 transition"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-600/15 border border-indigo-500/30 flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{f.title}</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing Section */}
      <section className="max-w-4xl mx-auto px-6 py-20 border-t border-zinc-800/60">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold mb-3">Simple, Transparent Pricing</h2>
          <p className="text-zinc-400 text-sm">Start free and scale as your leads grow.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRICING.map((plan) => (
            <div
              key={plan.name}
              className={`p-7 rounded-2xl border flex flex-col ${
                plan.popular
                  ? 'bg-zinc-900/90 border-indigo-500/60 shadow-xl shadow-indigo-950/30'
                  : 'bg-zinc-900/60 border-zinc-800'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-lg">{plan.name}</h3>
                {plan.popular && (
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Most Popular
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mb-5">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-zinc-400 text-sm">/month</span>
              </div>
              <ul className="space-y-2.5 mb-8 flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-sm text-zinc-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    {feat}
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className={`w-full py-2.5 rounded-xl text-center text-sm font-medium transition ${
                  plan.popular
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white'
                    : 'bg-zinc-950 border border-zinc-800 hover:border-zinc-700 text-zinc-200'
                }`}
              >
                Start Free Trial
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-8 text-center text-xs text-zinc-500">
        © {/* Footer */}
      <footer className="border-t border-zinc-800/80 py-8 text-center text-xs text-zinc-500">
        © 2026 LeadBot AI. All rights reserved.
      </footer> LeadBot AI. All rights reserved.
      </footer>
    </div>
  )
}