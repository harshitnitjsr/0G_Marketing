import { useState } from 'react';

export default function LaunchKitResult({ data, onReset }: { data: any, onReset: () => void }) {
  const [activeTab, setActiveTab] = useState('positioning');

  const tabs = [
    { id: 'positioning', label: 'Positioning' },
    { id: 'icp', label: 'Customer Profile (ICP)' },
    { id: 'landingPage', label: 'Landing Page' },
    { id: 'gtmPlan', label: 'GTM Plan' }
  ];

  const contentMap: Record<string, string> = {
    positioning: data?.positioning || 'No positioning generated.',
    icp: data?.icp || 'No ICP generated.',
    landingPage: data?.landingPage || 'No landing page generated.',
    gtmPlan: data?.gtmPlan || 'No GTM plan generated.'
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(contentMap[activeTab]);
    // Optional: add a nice toast here instead of alert in production
  };

  const handleCopyAll = () => {
    const allText = tabs.map(t => `--- ${t.label} ---\n${contentMap[t.id]}\n`).join('\n');
    navigator.clipboard.writeText(allText);
  };

  // Very lightweight markdown renderer to avoid npm install issues
  const renderInline = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{ color: '#fff', fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  const formatMarkdown = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (line.startsWith('### ')) return <h4 key={i} style={{ margin: '1.5em 0 0.5em', color: '#fff', fontSize: '1.1rem' }}>{renderInline(line.slice(4))}</h4>;
      if (line.startsWith('## ')) return <h3 key={i} style={{ margin: '1.5em 0 0.5em', color: '#fff', borderBottom: '1px solid var(--border)', paddingBottom: '0.5em', fontSize: '1.3rem' }}>{renderInline(line.slice(3))}</h3>;
      if (line.startsWith('# ')) return <h2 key={i} style={{ margin: '1.2em 0 0.5em', color: 'var(--primary)', fontSize: '1.6rem' }}>{renderInline(line.slice(2))}</h2>;
      if (line.startsWith('- ')) return <li key={i} style={{ margin: '0.5em 0 0.5em 1.5em', listStyleType: 'disc' }}>{renderInline(line.slice(2))}</li>;
      if (line.trim() === '') return <div key={i} style={{ height: '0.8em' }} />;
      return <p key={i} style={{ margin: '0 0 0.8em', lineHeight: '1.7', color: '#d4d4d8' }}>{renderInline(line)}</p>;
    });
  };

  return (
    <div className="glass" style={{ width: '100%', maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column' }}>
      
      {/* Modern Tab Bar */}
      <div style={{ 
        display: 'flex', 
        padding: '16px 24px', 
        gap: '12px',
        background: 'rgba(0,0,0,0.3)',
        borderBottom: '1px solid var(--border)',
        overflowX: 'auto'
      }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '10px 20px',
                background: isActive ? 'var(--primary)' : 'transparent',
                color: isActive ? '#fff' : '#a1a1aa',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.95rem',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
                boxShadow: isActive ? '0 4px 15px var(--primary-glow)' : 'none'
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      
      {/* Content Area */}
      <div style={{ padding: '32px' }}>
        
        {/* Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '24px', gap: '12px' }}>
           <button onClick={handleCopy} className="btn btn-secondary" style={{ padding: '8px 16px' }}>
             <svg style={{ width: '16px', height: '16px', marginRight: '8px' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
             Copy Tab
           </button>
           <button onClick={handleCopyAll} className="btn btn-primary" style={{ padding: '8px 16px' }}>
             Copy Kit
           </button>
        </div>

        {/* Markdown Render Box */}
        <div style={{ 
          background: 'rgba(0,0,0,0.4)', 
          padding: '32px', 
          borderRadius: '16px', 
          border: '1px solid rgba(255,255,255,0.05)',
          minHeight: '300px',
          boxShadow: 'inset 0 2px 20px rgba(0,0,0,0.5)'
        }}>
          {formatMarkdown(contentMap[activeTab])}
        </div>
        
        {/* 0G Storage Proof */}
        {data.storageReference && (
          <div style={{ 
            marginTop: '32px', 
            padding: '20px', 
            background: 'linear-gradient(90deg, rgba(79, 70, 229, 0.1), rgba(236, 72, 153, 0.05))', 
            borderRadius: '12px', 
            border: '1px solid rgba(79, 70, 229, 0.3)',
            display: 'flex',
            alignItems: 'center',
            gap: '16px'
          }}>
            <div style={{ background: 'var(--primary)', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 15px var(--primary-glow)' }}>
              <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
            </div>
            <div>
              <h4 style={{ margin: '0 0 6px 0', color: '#fff', fontSize: '1rem' }}>Secured on 0G Storage</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#a1a1aa', wordBreak: 'break-all' }}>
                Root Hash: <span style={{ color: '#93c5fd', fontFamily: 'monospace' }}>{data.storageReference.rootHash}</span>
              </p>
            </div>
          </div>
        )}

        {/* Reset Button */}
        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <button onClick={onReset} className="btn btn-secondary" style={{ padding: '10px 30px' }}>
            Generate New Project
          </button>
        </div>
      </div>
    </div>
  );
}
