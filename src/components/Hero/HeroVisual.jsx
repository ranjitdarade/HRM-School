import React, { useState } from 'react';
import {
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  FileSearch,
  GraduationCap,
  Layers,
  MessageSquareText,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { MediaAsset } from '../common/MediaAsset';
import './HeroVisual.css';

const HRM_MODULES = [
  {
    id: 'recruitment',
    label: 'Recruitment',
    title: 'Talent Acquisition & Recruitment',
    focus: 'Core Module 01',
    tags: ['Job Profiling', 'Sourcing', 'Screening'],
    stages: [
      { name: 'Role & Competency Mapping', tag: 'Practical' },
      { name: 'Candidate Sourcing Channels', tag: 'Core Skill' },
      { name: 'Structured Interviewing', tag: 'Career Ready' },
    ],
    icon: Users,
  },
  {
    id: 'screening',
    label: 'Screening',
    title: 'Resume Screening & Evaluation',
    focus: 'Core Module 02',
    tags: ['Shortlisting', 'Criteria', 'Assessment'],
    stages: [
      { name: 'ATS & Resume Review', tag: 'Practical' },
      { name: 'Skills-Based Shortlisting', tag: 'Core Skill' },
      { name: 'Candidate Communication', tag: 'Career Ready' },
    ],
    icon: FileSearch,
  },
  {
    id: 'interviews',
    label: 'Interviews',
    title: 'Interviewing & Selection Skills',
    focus: 'Core Module 03',
    tags: ['Behavioral Qs', 'Evaluation', 'Feedback'],
    stages: [
      { name: 'Structured Question Design', tag: 'Practical' },
      { name: 'Active Listening & Notes', tag: 'Core Skill' },
      { name: 'Fair Hiring Decisions', tag: 'Career Ready' },
    ],
    icon: MessageSquareText,
  },
  {
    id: 'onboarding',
    label: 'Onboarding',
    title: 'Employee Onboarding & Culture',
    focus: 'Core Module 04',
    tags: ['Induction', 'Policies', 'Engagement'],
    stages: [
      { name: 'First-Week Induction Plans', tag: 'Practical' },
      { name: 'Workplace Policy Basics', tag: 'Core Skill' },
      { name: 'Team Integration Support', tag: 'Career Ready' },
    ],
    icon: UserCheck,
  },
  {
    id: 'hr-ops',
    label: 'HR Ops',
    title: 'Workplace Confidence & HR Ops',
    focus: 'Core Module 05',
    tags: ['HR Records', 'Communication', 'Growth'],
    stages: [
      { name: 'People Operations Workflow', tag: 'Practical' },
      { name: 'Professional HR Etiquette', tag: 'Core Skill' },
      { name: 'Career Readiness Toolkit', tag: 'Career Ready' },
    ],
    icon: Layers,
  },
];

const SKILL_GRID_ITEMS = [
  { label: 'Sourcing', icon: Users, accent: 'purple' },
  { label: 'Screening', icon: FileSearch, accent: 'blue' },
  { label: 'Interviews', icon: MessageSquareText, accent: 'pink' },
  { label: 'HR Ops', icon: Layers, accent: 'indigo' },
];

/**
 * Right-side layered HRM Learning Dashboard visual composition.
 * Mirrors the central mockup + asymmetrical floating notification cards
 * and decorative depth of the reference layout.
 */
export function HeroVisual({ heroImageUrl = '', supportingImageUrl = '' }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeModule = HRM_MODULES[activeIndex];

  return (
    <div className="hero-visual" aria-label="Quest Center HRM Learning Dashboard preview">
      {/* Subtle ambient glow behind the mockup */}
      <div className="hero-visual__aura" aria-hidden="true" />

      {/* Central Device / Dashboard Mockup */}
      <div className="hrm-mockup">
        <div className="hrm-mockup__topbar">
          <span className="hrm-mockup__brand-mark" aria-hidden="true">
            <GraduationCap size={15} strokeWidth={2.3} />
          </span>
          <span className="hrm-mockup__fee-pill">Fee: ₹0 • Free</span>
        </div>

        <div className="hrm-mockup__header">
          <p className="hrm-mockup__title">HR Learning Hub</p>
          <p className="hrm-mockup__subtitle">{activeModule.focus}</p>
        </div>

        {/* Main Showcase Panel inside Mockup */}
        {heroImageUrl ? (
          <div className="hrm-showcase hrm-showcase--image">
            <MediaAsset
              src={heroImageUrl}
              alt="Quest Center HRM Program preview"
              style={{
                width: '100%',
                height: '206px',
                objectFit: 'cover',
                borderRadius: '13px',
                display: 'block',
              }}
            />
          </div>
        ) : (
          <div className="hrm-showcase">
          <div className="hrm-showcase__banner">
            <div className="hrm-showcase__banner-top">
              <span className="hrm-showcase__badge">
                <Sparkles size={11} />
                Career Roadmap
              </span>
              <span className="hrm-showcase__step">HR Track</span>
            </div>
            <p className="hrm-showcase__heading">
              Recruitment &amp; Talent Acquisition
            </p>
          </div>

          <div className="hrm-showcase__pipeline">
            {activeModule.stages.map((stage, idx) => (
              <div key={stage.name} className="hrm-pipeline-row">
                <span className="hrm-pipeline-row__index">0{idx + 1}</span>
                <span className="hrm-pipeline-row__name">{stage.name}</span>
                <span className="hrm-pipeline-row__tag">{stage.tag}</span>
              </div>
            ))}
          </div>
        </div>
        )}

        {/* 5 Compact Interactive Module Thumbnails */}
        <div className="hrm-module-strip" role="tablist" aria-label="HRM Modules">
          {HRM_MODULES.map((mod, index) => {
            const Icon = mod.icon;
            const isActive = index === activeIndex;
            return (
              <button
                key={mod.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={mod.label}
                title={mod.label}
                className={`hrm-module-thumb ${isActive ? 'is-active' : ''}`}
                onClick={() => setActiveIndex(index)}
              >
                <Icon size={16} strokeWidth={2.1} />
              </button>
            );
          })}
        </div>

        {/* Focused Module Details */}
        <div className="hrm-mockup__details">
          <div className="hrm-mockup__details-row">
            <p className="hrm-mockup__module-name">{activeModule.title}</p>
          </div>

          <div className="hrm-mockup__tags">
            {activeModule.tags.map((tag) => (
              <span key={tag} className="hrm-mockup__tag">
                {tag}
              </span>
            ))}
          </div>

          <div className="hrm-mockup__action-bar">
            <span>Practical HR Curriculum</span>
            <span className="hrm-mockup__action-free">₹0 Free</span>
          </div>
        </div>
      </div>

      {/* Floating Card 1: Top-Left Notification */}
      <div className="floating-card floating-card--top-left">
        <span className="floating-card__icon floating-card__icon--purple" aria-hidden="true">
          <BookOpenCheck size={16} strokeWidth={2.2} />
        </span>
        <div className="floating-card__text">
          <p className="floating-card__title">Free HRM Course</p>
          <p className="floating-card__subtitle floating-card__subtitle--accent">
            Start learning today
          </p>
        </div>
      </div>

      {/* Floating Card 2: Bottom-Left Overlapping Skill Grid Card */}
      <div className="floating-card floating-card--bottom-left">
        <div className="floating-grid-card__header">
          <p className="floating-card__title">Build Practical HR Skills</p>
          <p className="floating-card__subtitle">
            Recruitment &bull; Talent Acquisition
          </p>
        </div>

        {supportingImageUrl ? (
          <MediaAsset
            src={supportingImageUrl}
            alt="HR skills highlight"
            style={{
              width: '100%',
              height: '92px',
              objectFit: 'cover',
              borderRadius: '11px',
              display: 'block',
            }}
          />
        ) : (
          <div className="floating-grid-card__grid">
            {SKILL_GRID_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`floating-grid-tile floating-grid-tile--${item.accent}`}
                >
                  <Icon size={15} strokeWidth={2.1} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Card 3: Right Overlapping Callout */}
      <div className="floating-card floating-card--right">
        <span className="floating-card__icon floating-card__icon--blue" aria-hidden="true">
          <Compass size={16} strokeWidth={2.2} />
        </span>
        <div className="floating-card__text">
          <p className="floating-card__title">Your Career Starts Here</p>
          <p className="floating-card__subtitle floating-card__subtitle--purple">
            Apply to Quest Center
          </p>
        </div>
      </div>

      {/* Bottom-Right Decorative Accent Icons (matching reference composition) */}
      <div className="hero-visual__accent-dots" aria-hidden="true">
        <span className="accent-dot">
          <BriefcaseBusiness size={15} strokeWidth={2} />
        </span>
        <span className="accent-dot accent-dot--filled">
          <CheckCircle2 size={15} strokeWidth={2.2} />
        </span>
        <span className="accent-dot">
          <TrendingUp size={15} strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}
