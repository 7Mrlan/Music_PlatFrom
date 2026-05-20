import { useEffect, useState } from 'react';
import { api } from '../api';
import type { TasteBundle } from '../types';

export function Profile() {
  const [data, setData] = useState<TasteBundle | null>(null);
  useEffect(() => {
    api.taste().then(setData).catch(() => {});
  }, []);

  if (!data) {
    return (
      <div className="pixel-card p-6 font-bitmap text-xl text-muted">
        <span className="blink-cursor">LOADING</span>
      </div>
    );
  }

  return (
    <article className="flex flex-col gap-6">
      <header className="pixel-card p-6 md:p-8">
        <p className="label-pixel text-primary">★ WHO&nbsp;YOU&nbsp;ARE</p>
        <h2 className="mt-4 font-display text-5xl tracking-tightest text-ink md:text-6xl">
          一份只给 Claudio 看的简历
        </h2>
        <p className="mt-3 font-bitmap text-xl text-muted">
          这些文件喂给大脑，越具体越懂你
        </p>
      </header>

      <Section title="taste" label="品味语料" file="user/taste.md" body={data.taste} />
      <Section title="routines" label="作息" file="user/routines.md" body={data.routines} />
      <Section title="mood" label="心情规则" file="user/mood-rules.md" body={data.mood_rules} />

      <section className="pixel-card p-6">
        <SectionHeader title="playlists" label="曲单" file="user/playlists.json" />
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
          {Object.entries(data.playlists || {}).map(([key, val], i) => (
            <div
              key={key}
              className="pixel-card p-4 transition-transform hover:translate-x-[-1px] hover:translate-y-[-1px]"
              style={{
                boxShadow: i % 2 === 0
                  ? '4px 4px 0 0 rgb(var(--primary))'
                  : '4px 4px 0 0 rgb(var(--accent))',
              }}
            >
              <p className="label-pixel text-primary">▦ {key}</p>
              <p className="mt-2 font-display text-2xl tracking-tightest text-ink">
                {val.description}
              </p>
              <p className="mt-2 font-bitmap text-base text-muted">
                {val.seeds?.length || 0} seeds
              </p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

function SectionHeader({
  title,
  label,
  file,
}: {
  title: string;
  label: string;
  file: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="label-pixel text-accent">◆ {title}</span>
      <span className="font-bitmap text-lg text-ink">{label}</span>
      <span className="ml-auto label-pixel text-muted">{file}</span>
    </div>
  );
}

function Section({
  title,
  label,
  file,
  body,
}: {
  title: string;
  label: string;
  file: string;
  body: string;
}) {
  return (
    <section className="pixel-card p-6">
      <SectionHeader title={title} label={label} file={file} />
      <pre className="mt-4 whitespace-pre-wrap font-bitmap text-xl leading-relaxed text-ink">
        {body || <span className="text-muted">(空)</span>}
      </pre>
    </section>
  );
}
