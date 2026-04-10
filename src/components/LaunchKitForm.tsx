import { useState } from 'react';

export default function LaunchKitForm({ onSubmit, isLoading }: { onSubmit: (data: any) => void, isLoading: boolean }) {
  const [formData, setFormData] = useState({
    agentName: '',
    description: '',
    useCase: '',
    targetAudience: '',
    githubLink: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="glass" style={{ padding: '30px', maxWidth: '600px', margin: '0 auto' }}>
      <h2 style={{ marginTop: 0, marginBottom: '20px', fontSize: '1.5rem' }}>Describe your AI agent</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#a1a1aa' }}>Agent Name *</label>
          <input required className="input-field" type="text" name="agentName" value={formData.agentName} onChange={handleChange} placeholder="e.g. SalesBot3000" />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#a1a1aa' }}>Description *</label>
          <textarea required className="input-field" name="description" value={formData.description} onChange={handleChange} placeholder="What does your AI agent do?" rows={4} />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#a1a1aa' }}>Use Case</label>
          <input className="input-field" type="text" name="useCase" value={formData.useCase} onChange={handleChange} placeholder="e.g. Automating outbound sales" />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#a1a1aa' }}>Target Audience (Optional)</label>
          <input className="input-field" type="text" name="targetAudience" value={formData.targetAudience} onChange={handleChange} placeholder="e.g. Web3 founders" />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', color: '#a1a1aa' }}>GitHub / Link (Optional)</label>
          <input className="input-field" type="url" name="githubLink" value={formData.githubLink} onChange={handleChange} placeholder="https://github.com/..." />
        </div>
        <button type="submit" className="btn btn-primary" disabled={isLoading} style={{ marginTop: '10px' }}>
          {isLoading ? 'Generating Launch Kit...' : 'Generate Launch Kit'}
        </button>
      </form>
    </div>
  );
}
