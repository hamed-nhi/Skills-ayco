import { useState } from 'react';
import {
  ChatTextIcon,
  FileTextIcon,
  BookmarkSimpleIcon,
  UsersIcon,
  GearIcon,
  PaperPlaneRightIcon,
  SparkleIcon,
  ShieldCheckIcon,
  WarningCircleIcon,
  CheckCircleIcon,
  InfoIcon,
  WarningIcon,
  MagnifyingGlassIcon,
  PaperclipIcon,
  MicrophoneIcon,
  StopIcon,
  StackIcon,
  RobotIcon,
  UserIcon,
  ClockIcon,
} from '@phosphor-icons/react';
import { Tooltip } from '@/components/ui/Tooltip';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/contexts/useToast';

export function DesignSystemShowcase() {
  const toast = useToast();
  return (
    <div className="min-h-screen bg-surface-base p-6 md:p-12 text-text-primary">
      <div className="mx-auto max-w-6xl space-y-12">
        {/* Header */}
        <header className="border-b border-border-default pb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-500/10 text-accent-400 border border-accent-500/20 shadow-accent">
              <SparkleIcon className="h-5 w-5" weight="duotone" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-text-primary">
                UI Design System (Tokens & Components Preview)
              </h1>
              <p className="text-sm text-text-secondary mt-1">
                Custom{' '}
                <span className="text-accent-400 font-medium">
                  Warm Charcoal + Smoky Terracotta
                </span>{' '}
                palette, harmonious typography, and interactive chatbot patterns
              </p>
            </div>
          </div>
        </header>

        {/* Section 1: Color Palette */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              <StackIcon className="h-5 w-5 text-accent-400" weight="duotone" />
              1. Warm Charcoal Palette & Background Surfaces
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Charcoal grays with subtle brown/earthy undertones—avoiding pure black—to harmonize with
              Terracotta
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="rounded-lg border border-border-default bg-surface-base p-4">
              <div className="h-12 w-full rounded bg-surface-base border border-border-default mb-2" />
              <div className="text-xs font-medium text-text-primary">Surface Base</div>
              <div className="text-[11px] text-text-muted">#121110 (App BG)</div>
            </div>

            <div className="rounded-lg border border-border-default bg-surface-subtle p-4">
              <div className="h-12 w-full rounded bg-surface-subtle border border-border-default mb-2" />
              <div className="text-xs font-medium text-text-primary">Surface Subtle</div>
              <div className="text-[11px] text-text-muted">#181614 (Sidebar)</div>
            </div>

            <div className="rounded-lg border border-border-default bg-surface-panel p-4">
              <div className="h-12 w-full rounded bg-surface-panel border border-border-default mb-2" />
              <div className="text-xs font-medium text-text-primary">Surface Panel</div>
              <div className="text-[11px] text-text-muted">#201d1a (Cards/Chat)</div>
            </div>

            <div className="rounded-lg border border-border-default bg-surface-elevated p-4">
              <div className="h-12 w-full rounded bg-surface-elevated border border-border-default mb-2" />
              <div className="text-xs font-medium text-text-primary">Surface Elevated</div>
              <div className="text-[11px] text-text-muted">#2a2622 (Modals/Menus)</div>
            </div>

            <div className="rounded-lg border border-border-default bg-surface-panel p-4">
              <div className="h-12 w-full rounded bg-surface-hover border border-border-hover mb-2" />
              <div className="text-xs font-medium text-text-primary">Surface Hover</div>
              <div className="text-[11px] text-text-muted">#35302b (Interactive)</div>
            </div>

            <div className="rounded-lg border border-border-default bg-surface-panel p-4">
              <div className="h-12 w-full rounded bg-surface-active border border-accent-400 mb-2" />
              <div className="text-xs font-medium text-text-primary">Surface Active</div>
              <div className="text-[11px] text-text-muted">#403a34 (Pressed)</div>
            </div>
          </div>

          {/* Accent Terracotta Shades & Button Fill */}
          <div className="rounded-lg border border-border-default bg-surface-panel p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h3 className="text-sm font-medium text-text-secondary">
                Smoky Terracotta Accent & Button Fill System
              </h3>
              <span className="text-xs text-accent-400">
                Primary button fill token (#9c4d33) with warm white text (#f5f2eb) • Contrast 5.33:1 (WCAG AA)
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              <div className="rounded p-3 bg-accent-500/10 border border-accent-500/30">
                <div className="text-xs font-semibold text-accent-300">Accent Subtle</div>
                <div className="text-[11px] text-text-muted">rgba(184, 110, 83, 0.12)</div>
              </div>
              <div className="rounded p-3 bg-surface-base border border-accent-500 text-accent-400">
                <div className="text-xs font-semibold">Accent 500 (Base)</div>
                <div className="text-[11px] text-text-muted">#b86e53 (Border/Icon)</div>
              </div>
              <div className="rounded p-3 bg-accent-fill text-text-primary shadow-accent font-medium">
                <div className="text-xs font-semibold">Button Fill (Base)</div>
                <div className="text-[11px] opacity-90">#9c4d33 • 5.33:1</div>
              </div>
              <div className="rounded p-3 bg-accent-fill-hover text-text-primary font-medium">
                <div className="text-xs font-semibold">Button Hover</div>
                <div className="text-[11px] opacity-90">#a75237 • 4.81:1</div>
              </div>
              <div className="rounded p-3 bg-accent-fill-active text-text-primary font-medium">
                <div className="text-xs font-semibold">Button Active</div>
                <div className="text-[11px] opacity-90">#ab563b • 4.55:1</div>
              </div>
              <div className="rounded p-3 bg-accent-400 text-surface-base">
                <div className="text-xs font-semibold">Accent 400</div>
                <div className="text-[11px] opacity-80">#ce927c (Highlight)</div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Composed Real-World UI Test (Composition Verification) */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2">
              <SparkleIcon className="h-5 w-5 text-accent-400" weight="duotone" />
              2. Composed UI Test
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Visualizing card colors, message bubbles, input fields, and Terracotta buttons against
              a charcoal background
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat Stream Simulation Card */}
            <div className="lg:col-span-2 rounded-xl border border-border-default bg-surface-panel p-6 space-y-5 shadow-md">
              <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-elevated text-accent-400 border border-border-default">
                    <RobotIcon className="h-5 w-5" weight="duotone" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      Enterprise Document AI Assistant
                    </h3>
                    <p className="text-xs text-text-muted flex items-center gap-1 mt-0.5">
                      <ClockIcon className="h-3 w-3" /> Streamed response via WebSocket protocol
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center rounded-full bg-accent-500/10 px-2.5 py-1 text-xs font-medium text-accent-400 border border-accent-500/20">
                  Active Chat #42
                </span>
              </div>

              {/* Message bubbles */}
              <div className="space-y-4">
                {/* User Message */}
                <div className="flex items-start gap-3 justify-end">
                  <div className="rounded-2xl rounded-tr-xs bg-surface-elevated border border-border-default p-4 max-w-lg text-sm text-text-primary leading-relaxed shadow-sm">
                    Please summarize the new client onboarding guidelines for the current year.
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-hover text-text-secondary">
                    <UserIcon className="h-4 w-4" />
                  </div>
                </div>

                {/* Assistant Message */}
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-500/10 text-accent-400 border border-accent-500/20">
                    <RobotIcon className="h-4 w-4" weight="duotone" />
                  </div>
                  <div className="space-y-3 rounded-2xl rounded-tl-xs bg-surface-subtle border border-border-subtle p-4 max-w-xl text-sm leading-relaxed">
                    <p className="text-text-primary">
                      Based on the latest document processed in the Airflow pipeline (Document #204),
                      the onboarding guidelines consist of 3 core stages:
                    </p>
                    <div className="rounded-lg bg-surface-panel p-3 border border-border-default space-y-1.5 text-xs">
                      <div className="font-semibold text-accent-400">
                        1. Initial Review of Medical & Rehabilitation Records
                      </div>
                      <div className="text-text-secondary">
                        System-wide capacity check of covered centers by region
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1 text-xs text-text-muted">
                      <span>Tokens used: 120</span>
                      <span>•</span>
                      <span className="text-success-text flex items-center gap-1">
                        <CheckCircleIcon className="h-3.5 w-3.5" weight="fill" /> Turn completed
                        successfully (end_turn)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Chat Input */}
              <div className="flex items-center gap-2 pt-2 border-t border-border-subtle">
                <input
                  type="text"
                  placeholder="Write your message..."
                  className="flex-1 rounded-lg bg-surface-base border border-border-default px-4 py-2.5 text-sm text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-border-accent focus:ring-1 focus:ring-accent-500/40 transition-colors"
                />
                <button
                  type="button"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent-fill px-4 py-2.5 text-sm font-medium text-text-primary shadow-sm hover:bg-accent-fill-hover active:bg-accent-fill-active transition-colors cursor-pointer"
                >
                  <PaperPlaneRightIcon className="h-4 w-4" weight="fill" />
                  Send
                </button>
              </div>
            </div>

            {/* Document Status Side Card */}
            <div className="rounded-xl border border-border-default bg-surface-panel p-6 space-y-4 shadow-md flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                  <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                    <FileTextIcon className="h-4 w-4 text-accent-400" weight="duotone" />
                    Enterprise Document Status
                  </h3>
                  <span className="text-xs text-text-muted">doc_id: 108</span>
                </div>

                <div className="space-y-3">
                  <div className="rounded-lg bg-surface-subtle p-3.5 border border-border-subtle space-y-1">
                    <div className="text-xs font-medium text-text-secondary">File name:</div>
                    <div className="text-sm font-semibold text-text-primary font-mono truncate">
                      enterprise_guideline_2026.pdf
                    </div>
                  </div>

                  <div className="rounded-lg bg-surface-subtle p-3.5 border border-border-subtle space-y-1">
                    <div className="text-xs font-medium text-text-secondary">Pipeline status:</div>
                    <div className="flex items-center gap-2 text-sm text-success-text font-medium">
                      <span className="h-2 w-2 rounded-full bg-success-base" />
                      Processed
                    </div>
                  </div>

                  <div className="rounded-lg bg-surface-subtle p-3.5 border border-border-subtle space-y-1">
                    <div className="text-xs font-medium text-text-secondary">Description:</div>
                    <Tooltip
                      content="Revised edition of operational guidelines and key organizational performance indicators approved for the current year"
                      position="top"
                      className="max-w-xs"
                    >
                      <div className="text-xs text-text-muted leading-relaxed line-clamp-2 cursor-help">
                        Revised edition of rehabilitation indicators and support allowances...
                      </div>
                    </Tooltip>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border-subtle flex gap-2">
                <button
                  type="button"
                  className="flex-1 rounded-lg bg-surface-elevated text-text-primary text-xs font-medium py-2.5 border border-border-default hover:bg-surface-hover transition-colors cursor-pointer"
                >
                  View Markdown
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-surface-elevated text-accent-400 text-xs font-medium px-3 py-2.5 border border-border-default hover:bg-surface-hover transition-colors cursor-pointer"
                  title="Bookmark"
                  aria-label="Bookmark"
                >
                  <BookmarkSimpleIcon className="h-4 w-4" weight="duotone" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2.5: Interactive Pagination & Custom Select Showcase */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              3. Interactive Components (Pagination & Custom Select)
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Data-driven pagination aligned with DRF standards and custom dropdown styled for the
              Warm Charcoal design system
            </p>
          </div>

          <div className="rounded-xl border border-border-default bg-surface-panel p-6 space-y-5 shadow-md">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs text-text-secondary font-medium">
                Sort dropdown example:
              </span>
              <Select
                value="-created_at"
                onChange={() => {}}
                options={[
                  { label: 'Newest first', value: '-created_at' },
                  { label: 'Oldest first', value: 'created_at' },
                  { label: 'Largest file', value: '-file__file_size' },
                  { label: 'Smallest file', value: 'file__file_size' },
                ]}
              />
            </div>

            <div className="pt-2 border-t border-border-subtle">
              <Pagination
                currentPage={2}
                totalCount={48}
                pageSize={10}
                onPageChange={() => {}}
                onPageSizeChange={() => {}}
              />
            </div>
          </div>
        </section>

        {/* Section 4: Typography Scale */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              4. Typography Scale (Vazirmatn + Plus Jakarta Sans + JetBrains Mono)
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Major Third (1.25) scale with warm text tones (Warm Bone / Warm Stone)
            </p>
          </div>

          <div className="rounded-lg border border-border-default bg-surface-panel p-6 divide-y divide-border-subtle">
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-4xl (36px)</span>
              <span className="text-4xl font-extrabold text-text-primary">
                Enterprise AI Assistant
              </span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-3xl (30px)</span>
              <span className="text-3xl font-bold text-text-primary">
                Document Analysis & Online Q&A
              </span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-2xl (24px)</span>
              <span className="text-2xl font-bold text-text-primary">
                File & Active Chat Management
              </span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-xl (20px)</span>
              <span className="text-xl font-semibold text-text-primary">
                Discussion on Welfare Guidelines
              </span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-lg (18px)</span>
              <span className="text-lg font-medium text-text-primary">
                Summary of Uploaded Document Processing Report
              </span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-base (16px)</span>
              <span className="text-base text-text-secondary leading-relaxed">
                Default body text for chat messages, input fields, and primary UI descriptions with
                warm undertones and high legibility.
              </span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-sm (14px)</span>
              <span className="text-sm text-text-secondary">
                Field labels, sidebar navigation menus, and secondary buttons
              </span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">text-xs (12px)</span>
              <span className="text-xs text-text-muted">Sent at 14:32 • Status: Processed</span>
            </div>
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <span className="text-xs text-text-muted font-mono w-28">font-mono</span>
              <span className="font-mono text-sm text-accent-300 bg-surface-base px-2 py-1 rounded border border-border-default">
                POST /chat/chats/42/messages {"{ token_count: 120, status: 'ok' }"}
              </span>
            </div>
          </div>
        </section>

        {/* Section 4: Buttons & Interactive Components */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              5. Buttons & Interactions (Terracotta Action Buttons)
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Behavior of primary Terracotta buttons with Hover, Active, and Disabled states
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-lg border border-border-default bg-surface-panel p-5 space-y-4">
              <h3 className="text-sm font-medium text-text-secondary">Button Variants</h3>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-accent-fill text-text-primary text-sm font-medium hover:bg-accent-fill-hover active:bg-accent-fill-active transition-colors shadow-sm cursor-pointer"
                >
                  <PaperPlaneRightIcon className="h-4 w-4" weight="fill" />
                  Send Message (Primary Terracotta)
                </button>

                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-surface-elevated text-text-primary text-sm font-medium border border-border-default hover:bg-surface-hover hover:border-border-hover transition-colors cursor-pointer"
                >
                  <PaperclipIcon className="h-4 w-4 text-text-secondary" />
                  Attach File (Secondary)
                </button>

                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-transparent text-accent-400 text-sm font-medium hover:bg-accent-500/10 transition-colors cursor-pointer"
                >
                  <BookmarkSimpleIcon className="h-4 w-4" weight="duotone" />
                  Bookmark
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-error-subtle text-error-text border border-error-base/30 text-sm font-medium hover:bg-error-base/20 transition-colors cursor-pointer"
                >
                  <StopIcon className="h-4 w-4" weight="fill" />
                  Stop Generation
                </button>

                <button
                  type="button"
                  disabled
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-surface-elevated/40 text-text-muted border border-border-subtle text-sm font-medium cursor-not-allowed opacity-60"
                >
                  Disabled
                </button>
              </div>
            </div>

            {/* Inputs & Form Controls */}
            <div className="rounded-lg border border-border-default bg-surface-panel p-5 space-y-4">
              <h3 className="text-sm font-medium text-text-secondary">Inputs</h3>
              <div className="space-y-3">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search chats and enterprise documents..."
                    className="w-full bg-surface-base border border-border-default rounded-md px-4 py-2.5 pl-10 text-sm text-text-primary placeholder:text-text-placeholder focus:outline-none focus:border-border-accent focus:ring-1 focus:ring-accent-500/40 transition-colors"
                  />
                  <MagnifyingGlassIcon className="h-4 w-4 text-text-muted absolute left-3 top-3" />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    defaultValue="AI prompt input text"
                    className="flex-1 bg-surface-base border border-border-default rounded-md px-3.5 py-2 text-sm text-text-primary focus:outline-none focus:border-border-accent focus:ring-1 focus:ring-accent-500/40 transition-colors"
                  />
                  <button
                    type="button"
                    className="p-2.5 rounded-md bg-surface-elevated text-text-secondary border border-border-default hover:text-text-primary hover:bg-surface-hover transition-colors cursor-pointer"
                    aria-label="Record audio"
                  >
                    <MicrophoneIcon className="h-4 w-4" weight="duotone" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 5: Semantic States */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              6. Semantic Alerts
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Warm semantic colors distinct from Terracotta (crimson for error, olive for success,
              ochre for warning)
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 rounded-lg border border-success-base/30 bg-success-subtle p-4 text-success-text">
              <CheckCircleIcon
                className="h-5 w-5 shrink-0 text-success-text mt-0.5"
                weight="fill"
              />
              <div>
                <div className="text-sm font-semibold text-text-primary">
                  Operation completed successfully
                </div>
                <div className="text-xs text-success-text/90 mt-0.5">
                  The enterprise document was uploaded and registered in the Airflow pipeline.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-warning-base/30 bg-warning-subtle p-4 text-warning-text">
              <WarningIcon className="h-5 w-5 shrink-0 text-warning-text mt-0.5" weight="fill" />
              <div>
                <div className="text-sm font-semibold text-text-primary">
                  Rate limit warning
                </div>
                <div className="text-xs text-warning-text/90 mt-0.5">
                  You are approaching the 10 messages per minute limit. Please wait a moment.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-error-base/30 bg-error-subtle p-4 text-error-text">
              <WarningCircleIcon
                className="h-5 w-5 shrink-0 text-error-text mt-0.5"
                weight="fill"
              />
              <div>
                <div className="text-sm font-semibold text-text-primary">
                  Access or authentication error
                </div>
                <div className="text-xs text-error-text/90 mt-0.5">
                  Token has expired or the required chat.use permission was not found for this account.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border border-info-base/30 bg-info-subtle p-4 text-info-text">
              <InfoIcon className="h-5 w-5 shrink-0 text-info-text mt-0.5" weight="fill" />
              <div>
                <div className="text-sm font-semibold text-text-primary">WebSocket Connection Notice</div>
                <div className="text-xs text-info-text/90 mt-0.5">
                  Live chat connection established successfully.
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Toast Triggers */}
          <div className="rounded-xl border border-border-default bg-surface-panel p-5 space-y-3">
            <h3 className="text-sm font-bold text-text-primary">
              Interactive Toast Notification System Test
            </h3>
            <p className="text-xs text-text-muted">
              Click to inspect toast appearance and behavior in different states:
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Button
                variant="primary"
                size="sm"
                onClick={() => toast.success('Document uploaded to the system successfully.')}
              >
                Test Success Toast
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => toast.error('Failed to connect to the chat server.')}
              >
                Test Error Toast
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => toast.warning('Message rate limit exceeded.')}
              >
                Test Warning Toast
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => toast.info('Connecting to the document processing pipeline...')}
              >
                Test Info Toast
              </Button>
            </div>
          </div>
        </section>

        {/* Section 6: Phosphor Icon Standard Pack */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-text-primary">
              7. Standard Icon Pack (Phosphor Icons)
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Modern vector icons with Duotone and Fill styles for visual depth and clarity
            </p>
          </div>

          <div className="rounded-lg border border-border-default bg-surface-panel p-6">
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-6 text-center">
              <div className="flex flex-col items-center gap-2 p-3 rounded-md hover:bg-surface-hover transition-colors">
                <ChatTextIcon className="h-6 w-6 text-accent-400" weight="duotone" />
                <span className="text-xs text-text-secondary">Chats</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 rounded-md hover:bg-surface-hover transition-colors">
                <FileTextIcon className="h-6 w-6 text-accent-400" weight="duotone" />
                <span className="text-xs text-text-secondary">Documents & Files</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 rounded-md hover:bg-surface-hover transition-colors">
                <BookmarkSimpleIcon className="h-6 w-6 text-accent-400" weight="duotone" />
                <span className="text-xs text-text-secondary">Bookmarks</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 rounded-md hover:bg-surface-hover transition-colors">
                <UsersIcon className="h-6 w-6 text-accent-400" weight="duotone" />
                <span className="text-xs text-text-secondary">User Management (Admin)</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 rounded-md hover:bg-surface-hover transition-colors">
                <ShieldCheckIcon className="h-6 w-6 text-accent-400" weight="duotone" />
                <span className="text-xs text-text-secondary">Permissions</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-3 rounded-md hover:bg-surface-hover transition-colors">
                <GearIcon className="h-6 w-6 text-accent-400" weight="duotone" />
                <span className="text-xs text-text-secondary">Settings</span>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
