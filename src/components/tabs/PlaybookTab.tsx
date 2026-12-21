import { useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronRight } from 'lucide-react';
import {
  PLAYBOOK_CATEGORY_LABELS,
  SCIENCE_STUDIES,
  getPlaybookCards,
  getScenarioChecklists,
  type PlaybookCard,
  type ScenarioChecklist,
} from '../../data/science';
import type {
  BudgetConfig,
  IfThenRule,
  PlaybookCategory,
  ScienceId,
  UserProfile,
} from '../../types/finance';

interface PlaybookTabProps {
  profile: UserProfile;
  budget: BudgetConfig;
  rules: IfThenRule[];
  onOpenScience: (id: ScienceId) => void;
  onCardAction: (card: PlaybookCard) => void;
  onOpenScenario: (scenario: ScenarioChecklist) => void;
}

const FILTER_KEYS: Array<'all' | PlaybookCategory> = [
  'all',
  'spending',
  'saving',
  'investing',
  'income_mindset',
];

export function PlaybookTab({
  profile,
  budget,
  rules,
  onOpenScience,
  onCardAction,
  onOpenScenario,
}: PlaybookTabProps) {
  const [filter, setFilter] = useState<'all' | PlaybookCategory>('all');

  const scenarios = useMemo(() => getScenarioChecklists(profile), [profile]);
  const cards = useMemo(() => getPlaybookCards(profile, budget), [profile, budget]);
  const visibleCards = useMemo(
    () => (filter === 'all' ? cards : cards.filter((c) => c.category === filter)),
    [cards, filter]
  );

  const appliedCardIds = useMemo(
    () => new Set(rules.map((r) => r.playbookCardId).filter(Boolean) as string[]),
    [rules]
  );

  return (
    <div className="tab-enter space-y-4 pb-6">
      {/* 5 Vietnam Real-World Decision Checklists */}
      <section className="px-4">
        <div className="surface-card overflow-hidden">
          <div className="border-b border-[rgba(17,19,21,0.07)] px-4 py-3">
            <h2 className="text-[13.5px] font-semibold text-[#111315]">
              Tình huống thực chiến tại Việt Nam
            </h2>
            <p className="mt-0.5 text-[11.5px] text-[#646970]">
              Checklist 3 câu hỏi trước khi ra quyết định
            </p>
          </div>
          <div className="divide-y divide-[rgba(17,19,21,0.07)]">
            {scenarios.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => onOpenScenario(sc)}
                className="ios-press flex min-h-[50px] w-full items-center justify-between gap-2.5 px-4 py-2.5 text-left hover:bg-[#F6F6F4]"
              >
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-[#111315]">
                    {sc.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] font-medium text-[#0F766E]">
                    {sc.shortTag}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#8A9099]" strokeWidth={1.6} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Horizontal Filter Bar */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 pb-0.5">
        {FILTER_KEYS.map((key) => {
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`ios-press h-9 shrink-0 rounded-full border px-3.5 text-[12.5px] font-medium whitespace-nowrap ${
                active
                  ? 'border-[#111315] bg-[#111315] text-white'
                  : 'border-[rgba(17,19,21,0.1)] bg-white text-[#646970] hover:text-[#111315]'
              }`}
            >
              {PLAYBOOK_CATEGORY_LABELS[key]}
            </button>
          );
        })}
      </div>

      {/* Editorial Research Cards */}
      <div className="space-y-3 px-4">
        {visibleCards.map((card) => {
          const study = SCIENCE_STUDIES[card.scienceId];
          const isAppliedRule =
            card.actionType === 'apply_rule' && appliedCardIds.has(card.id);
          const isAppliedMode =
            card.actionType === 'apply_50_20_30' && budget.mode === '50_20_30';
          const isDone = isAppliedRule || isAppliedMode;

          return (
            <article key={card.id} className="surface-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#0F766E]">
                  {card.categoryLabel}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenScience(card.scienceId)}
                  className="text-[11.5px] font-medium text-[#646970] underline decoration-[rgba(17,19,21,0.2)] underline-offset-2 hover:text-[#111315]"
                >
                  Chi tiết nghiên cứu
                </button>
              </div>

              <h2 className="mt-1.5 text-[16px] font-semibold leading-[22px] tracking-[-0.015em] text-[#111315]">
                {card.title}
              </h2>

              <div className="mt-3 space-y-2.5 border-t border-[rgba(17,19,21,0.07)] pt-3 text-[13px] leading-[19.5px]">
                <div>
                  <span className="font-semibold text-[#111315]">1. Cơ chế tâm lý: </span>
                  <span className="text-[#646970]">{card.mechanism}</span>
                </div>

                <div>
                  <span className="font-semibold text-[#111315]">2. Nguồn nghiên cứu: </span>
                  <span className="text-[#646970]">
                    {study.authors} ({study.year}) — {study.journal}.
                  </span>
                </div>

                <div className="rounded-[10px] bg-[#F6F6F4] px-3 py-2.5">
                  <span className="font-semibold text-[#111315]">3. Áp dụng thực tế: </span>
                  <span className="text-[#111315]">{card.practicalApplication}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={isDone}
                onClick={() => onCardAction(card)}
                className={`ios-press mt-3.5 flex h-11 w-full items-center justify-center gap-1.5 rounded-[11px] border text-[13.5px] font-medium ${
                  isDone
                    ? 'border-[rgba(15,118,110,0.22)] bg-[rgba(15,118,110,0.07)] text-[#0F766E]'
                    : 'border-[rgba(17,19,21,0.12)] bg-white text-[#111315] hover:bg-[#F6F6F4]'
                }`}
              >
                {isDone ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={2} />
                    {isAppliedMode ? 'Đang dùng chế độ 50/20/30' : 'Đã thêm vào Checklist'}
                  </>
                ) : (
                  <>
                    {card.actionLabel}
                    <ArrowRight className="h-4 w-4 text-[#646970]" strokeWidth={1.6} />
                  </>
                )}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
