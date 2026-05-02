import type { ProcessingStep } from '@/types';

const STEPS: { key: ProcessingStep; label: string; detail: string }[] = [
  { key: 'reading', label: 'Reading file', detail: 'Loading your watch history' },
  { key: 'parsing', label: 'Parsing history', detail: 'Deduplicating and organizing entries' },
  { key: 'chapters', label: 'Identifying chapters', detail: 'AI is finding the shape of your story' },
  { key: 'narrative', label: 'Writing your story', detail: 'AI is crafting your life narrative' },
];

const ORDER: ProcessingStep[] = ['reading', 'parsing', 'chapters', 'narrative', 'done'];

export function ProcessingProgress({ step }: { step: ProcessingStep }) {
  const currentIndex = ORDER.indexOf(step);

  return (
    <div className="space-y-4">
      {STEPS.map(({ key, label, detail }) => {
        const stepIndex = ORDER.indexOf(key);
        const isDone = currentIndex > stepIndex;
        const isActive = currentIndex === stepIndex;

        return (
          <div key={key} className="flex items-start gap-4">
            <div className={[
              'w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5',
              isDone ? 'bg-green-500 text-white' : '',
              isActive ? 'bg-red-500 text-white' : '',
              !isDone && !isActive ? 'bg-gray-100 text-gray-300' : '',
            ].join(' ')}>
              {isDone ? '✓' : isActive ? '…' : ''}
            </div>
            <div>
              <p className={[
                'text-sm font-medium',
                isActive ? 'text-gray-900' : isDone ? 'text-gray-500' : 'text-gray-300',
              ].join(' ')}>
                {label}
              </p>
              {isActive && (
                <p className="text-xs text-gray-400 mt-0.5">{detail}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
