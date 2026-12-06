import { useMemo, useState } from 'react';
import { diffEnv, sanitizeEnv, scanSecrets } from '../core/index.js';

const SAMPLE_ENV = `# Local development credentials
OPENAI_API_KEY=sk-proj-abcdefghijklmnopqrstuvwxyz1234567890
GITHUB_TOKEN=ghp_abcdefghijklmnopqrstuvwxyz123456
DATABASE_URL=postgres://devuser:demo-password@localhost:5432/envguard
REDIS_URL=redis://localhost:6379
SESSION_SECRET=

# This duplicate is intentional for the demo
PORT=4000
PORT=4100`;

const SAMPLE_EXAMPLE = `# Required by the application
OPENAI_API_KEY=YOUR_OPENAI_API_KEY_HERE
GITHUB_TOKEN=YOUR_GITHUB_TOKEN_HERE
DATABASE_URL=YOUR_DATABASE_URL_HERE
SESSION_SECRET=YOUR_SESSION_SECRET_HERE
MAIL_FROM=YOUR_MAIL_FROM_HERE`;

type Tab = 'audit' | 'safe-example';

function ShieldMark() {
  return (
    <div className="shield-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none">
        <path d="M16 3.5 26 7v7.6c0 6.3-4.1 11.4-10 14-5.9-2.6-10-7.7-10-14V7l10-3.5Z" stroke="currentColor" strokeWidth="1.7" />
        <path d="m11.5 15.9 3 3 6.3-6.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function HealthRing({ score }: { score: number }) {
  const circumference = 2 * Math.PI * 45;
  return (
    <svg className="health-ring" viewBox="0 0 112 112" role="img" aria-label={`Configuration health score ${score} out of 100`}>
      <circle className="ring-track" cx="56" cy="56" r="45" />
      <circle className={`ring-value ${score < 60 ? 'ring-warning' : ''}`} cx="56" cy="56" r="45" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - score / 100)} />
      <text className="ring-score" x="56" y="54" textAnchor="middle">{score}</text>
      <text className="ring-caption" x="56" y="72" textAnchor="middle">/ 100</text>
    </svg>
  );
}

function MetricCard({ label, count, detail, tone = 'neutral' }: { label: string; count: number; detail: string; tone?: 'neutral' | 'warn' | 'danger' }) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <div className="metric-top"><span className="metric-label">{label}</span><span className="metric-dot" /></div>
      <div className="metric-number">{count.toString().padStart(2, '0')}</div>
      <div className="metric-detail">{detail}</div>
    </article>
  );
}

function EditorPane({ title, filename, value, onChange, side, lines, badge }: {
  title: string; filename: string; value: string; onChange: (value: string) => void;
  side: 'input' | 'example'; lines: number; badge: string;
}) {
  return (
    <section className={`editor-pane editor-${side}`}>
      <div className="editor-heading">
        <div className="editor-heading-main">
          <span className="file-icon">{side === 'input' ? 'ENV' : 'EX'}</span>
          <div><h2>{title}</h2><span className="file-name">{filename}</span></div>
        </div>
        <span className={`editor-badge ${side === 'input' ? 'badge-live' : ''}`}>{badge}</span>
      </div>
      <div className="editor-body">
        <div className="line-gutter" aria-hidden="true">{Array.from({ length: Math.max(lines, 1) }, (_, index) => <span key={index}>{index + 1}</span>)}</div>
        <textarea
          aria-label={`${title} contents`}
          autoCapitalize="off" autoComplete="off" autoCorrect="off"
          className="code-editor" spellCheck={false} value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={`# Paste your ${filename} contents here`}
        />
      </div>
      <div className="editor-footer"><span>{lines} lines</span><span>Plain text · stays in this tab</span></div>
    </section>
  );
}

function App() {
  const [envText, setEnvText] = useState(SAMPLE_ENV);
  const [exampleText, setExampleText] = useState(SAMPLE_EXAMPLE);
  const [activeTab, setActiveTab] = useState<Tab>('audit');
  const [notice, setNotice] = useState('');

  const audit = useMemo(() => {
    const drift = diffEnv(envText, exampleText);
    const secretFindings = [
      ...scanSecrets(envText).map((finding) => ({ ...finding, source: '.env' })),
      ...scanSecrets(exampleText).map((finding) => ({ ...finding, source: '.env.example' })),
    ];
    const totalPenalty = drift.missingKeys.length * 7
      + drift.extraKeys.length * 6 + drift.emptyValues.length * 5
      + drift.duplicates.length * 8 + drift.malformedLines.length * 8
      + drift.exampleDuplicates.length * 8 + drift.exampleMalformedLines.length * 8
      + secretFindings.length * 15;
    return {
      drift,
      secretFindings,
      score: Math.max(0, Math.min(100, 100 - totalPenalty)),
      duplicateCount: drift.duplicates.length + drift.exampleDuplicates.length,
    };
  }, [envText, exampleText]);

  const safeExample = useMemo(() => sanitizeEnv(envText), [envText]);
  const envLines = envText.split(/\r\n|\n|\r/).length;
  const exampleLines = exampleText.split(/\r\n|\n|\r/).length;
  const issueCount = audit.drift.missingKeys.length + audit.drift.extraKeys.length
    + audit.drift.emptyValues.length + audit.duplicateCount
    + audit.drift.malformedLines.length + audit.drift.exampleMalformedLines.length
    + audit.secretFindings.length;

  function loadSample() {
    setEnvText(SAMPLE_ENV);
    setExampleText(SAMPLE_EXAMPLE);
    setActiveTab('audit');
    setNotice('Demo scenario loaded. Every value is synthetic.');
  }

  function clearWorkspace() {
    setEnvText('');
    setExampleText('');
    setNotice('Workspace cleared.');
  }

  async function copySafeExample() {
    try {
      await navigator.clipboard.writeText(safeExample);
      setNotice('Safe .env.example copied to clipboard.');
    } catch {
      setNotice('Clipboard access is unavailable. Select and copy the text manually.');
    }
  }

  function downloadSafeExample() {
    const blob = new Blob([safeExample], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = '.env.example';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Safe .env.example downloaded.');
  }

  return (
    <div className="app-shell min-h-screen text-slate-100">
      <aside className="side-rail">
        <a className="brand-lockup" href="#top" aria-label="EnvGuard home">
          <ShieldMark /><span className="brand-name">env<span>guard</span></span>
        </a>
        <div className="rail-divider" />
        <div className="rail-icon active" aria-label="Auditor" title="Auditor">
          <svg viewBox="0 0 24 24" fill="none"><path d="M5 5h14v14H5zM8 9h8M8 12h5M8 15h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <div className="rail-bottom"><span className="rail-version">v0.1</span><span className="rail-status-dot" title="All analysis is local" /></div>
      </aside>

      <main id="top" className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>Environment audit</strong></div>
          <div className="privacy-badge"><span className="privacy-pulse" /><span>100% Local <i>—</i> Zero Data Leaves Your Browser</span></div>
        </header>

        <div className="page-wrap">
          <section className="page-intro">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> ENVIRONMENT CONFIGURATION</div>
              <h1>Catch drift before<br className="mobile-break" /> it ships<span className="title-period">.</span></h1>
              <p>Audit config gaps and exposed credentials in one private workspace.</p>
            </div>
            <div className="intro-actions">
              <button className="button button-quiet" onClick={clearWorkspace} type="button"><span className="button-symbol">×</span> Clear</button>
              <button className="button button-primary" onClick={loadSample} type="button"><span className="button-symbol">↻</span> Load Sample Scenario</button>
            </div>
          </section>

          <section className="health-panel" aria-label="Audit summary">
            <div className="health-summary">
              <HealthRing score={audit.score} />
              <div className="health-copy">
                <span className="section-kicker">CONFIGURATION HEALTH</span>
                <h2>{audit.score >= 90 ? 'Looking solid' : audit.score >= 60 ? 'Needs a closer look' : 'Review before shipping'}</h2>
                <p>{issueCount === 0 ? 'No issues found across either file.' : `${issueCount} finding${issueCount === 1 ? '' : 's'} across your environment files.`}</p>
              </div>
            </div>
            <div className="health-divider" />
            <div className="health-meta">
              <span className="status-pill"><span className="status-dot" /> LIVE ANALYSIS</span>
              <span className="health-meta-note"><span className="tiny-lock">⌑</span> Processed on this device</span>
            </div>
          </section>

          <section className="metrics-grid" aria-label="Finding counts">
            <MetricCard label="Missing keys" count={audit.drift.missingKeys.length} detail={audit.drift.missingKeys.length ? audit.drift.missingKeys.join(', ') : 'All documented keys present'} tone={audit.drift.missingKeys.length ? 'warn' : 'neutral'} />
            <MetricCard label="Undocumented" count={audit.drift.extraKeys.length} detail={audit.drift.extraKeys.length ? audit.drift.extraKeys.join(', ') : 'No config drift found'} tone={audit.drift.extraKeys.length ? 'warn' : 'neutral'} />
            <MetricCard label="Empty values" count={audit.drift.emptyValues.length} detail={audit.drift.emptyValues.length ? audit.drift.emptyValues.map(({ key }) => key).join(', ') : 'No empty assignments'} tone={audit.drift.emptyValues.length ? 'warn' : 'neutral'} />
            <MetricCard label="Duplicate keys" count={audit.duplicateCount} detail={audit.duplicateCount ? [...audit.drift.duplicates, ...audit.drift.exampleDuplicates].map(({ key }) => key).join(', ') : 'Every key is unique'} tone={audit.duplicateCount ? 'warn' : 'neutral'} />
            <MetricCard label="Secret leaks" count={audit.secretFindings.length} detail={audit.secretFindings.length ? 'Potential credentials detected' : 'No known patterns detected'} tone={audit.secretFindings.length ? 'danger' : 'neutral'} />
          </section>

          <nav className="workspace-tabs" aria-label="Workspace views">
            <button className={`workspace-tab ${activeTab === 'audit' ? 'selected' : ''}`} onClick={() => setActiveTab('audit')} type="button">
              <span className="tab-icon">⌘</span> Audit workspace <span className="tab-count">{issueCount}</span>
            </button>
            <button className={`workspace-tab ${activeTab === 'safe-example' ? 'selected' : ''}`} onClick={() => setActiveTab('safe-example')} type="button">
              <span className="tab-icon tab-shield">◇</span> Safe example <span className="tab-new">GENERATE</span>
            </button>
          </nav>

          {activeTab === 'audit' ? (
            <>
              <section className="editors-grid" aria-label="Environment file editors">
                <EditorPane title="Your environment" filename=".env" value={envText} onChange={setEnvText} side="input" lines={envLines} badge="LOCAL VALUES" />
                <EditorPane title="Team template" filename=".env.example" value={exampleText} onChange={setExampleText} side="example" lines={exampleLines} badge="REFERENCE" />
              </section>

              <section className="findings-section">
                <div className="findings-heading">
                  <div><span className="section-kicker">AUDIT RESULTS</span><h2>What needs attention</h2></div>
                  <span className={`result-count ${issueCount ? 'has-issues' : ''}`}>{issueCount ? `${issueCount} items` : 'All clear'}</span>
                </div>
                {issueCount === 0 ? (
                  <div className="empty-state"><span className="empty-check">✓</span><div><strong>Everything is in sync.</strong><p>No missing keys, duplicates, empty values, or known secret patterns.</p></div></div>
                ) : (
                  <div className="finding-list">
                    {audit.secretFindings.map((finding, index) => (
                      <div className="finding-row finding-secret" key={`secret-${finding.source}-${finding.key}-${finding.lineNumber}-${index}`}>
                        <span className="finding-icon danger-icon">!</span>
                        <div className="finding-main"><strong>{finding.name}</strong><span>{finding.key} · {finding.source}</span></div>
                        <span className="finding-location">Line {finding.lineNumber}</span>
                        <span className="finding-severity">HIGH</span>
                      </div>
                    ))}
                    {audit.drift.missingKeys.map((key) => (
                      <div className="finding-row" key={`missing-${key}`}><span className="finding-icon warn-icon">↓</span><div className="finding-main"><strong>Missing from .env</strong><span>{key} is documented in the team template</span></div><span className="finding-location">.env.example</span><span className="finding-severity medium">MED</span></div>
                    ))}
                    {audit.drift.extraKeys.map((key) => (
                      <div className="finding-row" key={`extra-${key}`}><span className="finding-icon warn-icon">＋</span><div className="finding-main"><strong>Undocumented key</strong><span>{key} is not listed in the team template</span></div><span className="finding-location">.env</span><span className="finding-severity medium">MED</span></div>
                    ))}
                    {audit.drift.emptyValues.map(({ key, lineNumber }) => (
                      <div className="finding-row" key={`empty-${key}-${lineNumber}`}><span className="finding-icon warn-icon">∅</span><div className="finding-main"><strong>Empty value</strong><span>{key} has no assigned value</span></div><span className="finding-location">.env · line {lineNumber}</span><span className="finding-severity medium">MED</span></div>
                    ))}
                    {[
                      ...audit.drift.duplicates.map((duplicate) => ({ ...duplicate, source: '.env' })),
                      ...audit.drift.exampleDuplicates.map((duplicate) => ({ ...duplicate, source: '.env.example' })),
                    ].map(({ key, lineNumbers, source }) => (
                      <div className="finding-row" key={`duplicate-${source}-${key}`}><span className="finding-icon warn-icon">⧉</span><div className="finding-main"><strong>Duplicate key</strong><span>{key} is assigned more than once in {source}</span></div><span className="finding-location">Lines {lineNumbers.join(', ')}</span><span className="finding-severity medium">MED</span></div>
                    ))}
                    {[...audit.drift.malformedLines.map((issue) => ({ ...issue, file: '.env' })), ...audit.drift.exampleMalformedLines.map((issue) => ({ ...issue, file: '.env.example' }))].map((issue, index) => (
                      <div className="finding-row" key={`malformed-${issue.file}-${issue.lineNumber}-${index}`}><span className="finding-icon warn-icon">!</span><div className="finding-main"><strong>Malformed line</strong><span>{issue.reason}</span></div><span className="finding-location">{issue.file} · line {issue.lineNumber}</span><span className="finding-severity medium">MED</span></div>
                    ))}
                  </div>
                )}
                <div className="findings-footnote"><span className="footnote-check">✓</span> Secret values are never shown in findings.</div>
              </section>
            </>
          ) : (
            <section className="safe-panel">
              <div className="safe-panel-heading">
                <div><span className="section-kicker">SANITIZED OUTPUT</span><h2>Share the shape, not the secret.</h2><p>Every non-empty value is replaced with a key-specific placeholder. Comments and layout stay intact.</p></div>
                <div className="safe-lock"><span>⌑</span> GENERATED LOCALLY</div>
              </div>
              <div className="safe-editor-wrap">
                <div className="safe-editor-bar"><div><span className="file-icon">EX</span><span>.env.example</span></div><span>{safeExample.split(/\r\n|\n|\r/).length} lines</span></div>
                <textarea className="safe-editor" aria-label="Generated safe .env.example" readOnly spellCheck={false} value={safeExample} placeholder="Add values in the .env editor to generate a safe example." />
              </div>
              <div className="safe-actions">
                <span className="safe-note"><span className="safe-note-check">✓</span> Local transformation · no upload</span>
                <div className="safe-buttons">
                  <button className="button button-quiet" onClick={copySafeExample} type="button"><span className="button-symbol">▢</span> Copy</button>
                  <button className="button button-primary" onClick={downloadSafeExample} type="button"><span className="button-symbol">↓</span> Download .env.example</button>
                </div>
              </div>
            </section>
          )}

          <footer className="page-footer"><span>ENVGUARD <span className="footer-separator">/</span> PRIVATE BY DEFAULT</span><span>Built for teams that keep secrets secret.</span></footer>
        </div>
      </main>
      <div className={`toast ${notice ? 'toast-visible' : ''}`} role="status" aria-live="polite">{notice}</div>
    </div>
  );
}

export default App;
