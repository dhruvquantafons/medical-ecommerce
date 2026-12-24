import { cn } from '@/lib/utils';

/**
 * Section header for the company pages. No eyebrow or kicker: the heading carries the section.
 * - layout "split": heading and lead left, actions bottom-right on wide screens.
 * - layout "stack": everything in one column.
 * Sizes: "section" 34/56px, "display" 48/88px (page titles).
 */
export function SectionHeader({
  id,
  title,
  lead,
  actions,
  as: Heading = 'h2',
  size = 'section',
  layout = 'split',
  className,
}: {
  id: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  actions?: React.ReactNode;
  as?: 'h1' | 'h2';
  size?: 'section' | 'display';
  layout?: 'split' | 'stack';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6',
        layout === 'split' && actions && 'lg:flex-row lg:items-end lg:justify-between lg:gap-12',
        className,
      )}
    >
      <div className="max-w-[62ch]">
        <Heading
          id={id}
          className={
            size === 'display'
              ? 'text-[48px] leading-[0.98] font-light tracking-[-0.055em] md:text-[88px] md:leading-[0.96]'
              : 'text-[34px] leading-[1.06] tracking-[-0.045em] md:text-[56px] md:leading-[1.02]'
          }
        >
          {title}
        </Heading>
        {lead && <p className="mt-5 max-w-[56ch] text-[18px] leading-[1.6] text-muted-foreground md:text-[19px]">{lead}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
