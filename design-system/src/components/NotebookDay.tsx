import { ThoughtRow, type ThoughtRowProps } from './ThoughtRow';
import { RegistrationMarks } from './RegistrationMarks';
import { safeUrl } from '../lib/format';

export interface NotebookThought extends ThoughtRowProps {
  id: string;
}

export interface NotebookDayProps {
  /** Intake's CT source-day key (`YYYY-MM-DD`). */
  date: string;
  thoughts: NotebookThought[];
  /** Route prefix for Thought permalinks when projected outside /thoughts/. */
  permalinkBase?: string;
  /** Optional one-based sequence within the rendered Notebook. */
  sequence?: number;
  /** Canonical day-level Topic annotations projected upstream from Thoughts. */
  topics?: { label: string; count: number; path: string }[];
}

function dayLabel(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  }).format(parsed).toLowerCase();
}

/** A daily notebook page: one authored day containing its Thought fragments. */
export function NotebookDay({ date, thoughts, permalinkBase, sequence, topics = [] }: NotebookDayProps) {
  return (
    <section
      className="notebook-day day-sheet"
      aria-labelledby={`day-${date}`}
      data-fragment-count={thoughts.length}
      data-topic-count={topics.length}
    >
      <RegistrationMarks />
      <header className="notebook-day__head">
        {sequence ? <span className="notebook-day__sequence" aria-hidden="true">{String(sequence).padStart(2, '0')}</span> : null}
        <h2 id={`day-${date}`}><time {...{ datetime: date }}>{dayLabel(date)}</time></h2>
        <span className="notebook-day__count">{thoughts.length} {thoughts.length === 1 ? 'fragment' : 'fragments'}</span>
      </header>
      {topics.length ? (
        <nav className="notebook-day__topics" aria-label={`topics connected to ${dayLabel(date)}`}>
          <span>topic connections</span>
          <ul>
            {topics.map(topic => (
              <li key={topic.path}>
                <a href={safeUrl(topic.path)}>{topic.label}</a>
                <span>{topic.count}</span>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      <div className="notebook-day__entries">
        {thoughts.map(thought => (
          <ThoughtRow key={thought.id} {...thought} permalinkBase={permalinkBase} />
        ))}
      </div>
    </section>
  );
}
