import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Database, Key, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

export default function ConnectPanel({ onConnect }) {
  const [url, setUrl] = useState(localStorage.getItem('vulture_supabase_url') || '');
  const [key, setKey] = useState(localStorage.getItem('vulture_supabase_key') || '');
  const [tableName, setTableName] = useState(localStorage.getItem('vulture_supabase_table') || 'leads');
  
  const [status, setStatus] = useState('idle'); // idle, connecting, success, error
  const [errorMsg, setErrorMsg] = useState('');

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!url || !key) {
      setStatus('error');
      setErrorMsg('Both Supabase URL and Key are required.');
      return;
    }

    setStatus('connecting');
    setErrorMsg('');

    try {
      // Initialize temporary client
      const client = createClient(url, key);
      
      // Test connection by querying 1 record from the specified table
      const { data, error } = await client
        .from(tableName)
        .select('*')
        .limit(1);

      if (error) {
        throw new Error(error.message);
      }

      // If successful, save to localStorage
      localStorage.setItem('vulture_supabase_url', url);
      localStorage.setItem('vulture_supabase_key', key);
      localStorage.setItem('vulture_supabase_table', tableName);

      setStatus('success');
      setTimeout(() => {
        onConnect({ url, key, tableName });
      }, 1000);

    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMsg(`Connection failed: ${err.message || 'Check URL and Keys.'}`);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      zIndex: 10
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '40px',
        border: '1px solid var(--border-glass)',
        boxShadow: 'var(--shadow-elevated)'
      }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '12px',
            background: 'var(--cyan-dim)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            color: 'var(--cyan)',
            border: '1px solid rgba(0, 210, 255, 0.2)'
          }}>
            <Database size={32} />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '8px', letterSpacing: '-0.5px' }}>
            Vulture-OS <span className="text-gradient">Console</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            Connect to your Supabase instance to load real-time intent scraping and AI outreach metrics.
          </p>
        </div>

        {/* Connection Form */}
        <form onSubmit={handleConnect} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Supabase Project URL
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="url"
                placeholder="https://xyzcompany.supabase.co"
                className="input-field"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={status === 'connecting' || status === 'success'}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Supabase API Key
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                placeholder="eyJhbGciOi..."
                className="input-field"
                value={key}
                onChange={(e) => setKey(e.target.value)}
                disabled={status === 'connecting' || status === 'success'}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Database Table Name
            </label>
            <input
              type="text"
              placeholder="leads"
              className="input-field"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              disabled={status === 'connecting' || status === 'success'}
              required
            />
          </div>

          {/* Messages */}
          {status === 'error' && (
            <div style={{
              display: 'flex',
              gap: '10px',
              padding: '12px',
              borderRadius: '6px',
              background: 'rgba(255, 61, 113, 0.08)',
              border: '1px solid rgba(255, 61, 113, 0.2)',
              color: 'var(--red)',
              fontSize: '0.85rem'
            }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {status === 'success' && (
            <div style={{
              display: 'flex',
              gap: '10px',
              padding: '12px',
              borderRadius: '6px',
              background: 'rgba(0, 230, 118, 0.08)',
              border: '1px solid rgba(0, 230, 118, 0.2)',
              color: 'var(--green)',
              fontSize: '0.85rem'
            }}>
              <CheckCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>Connection Verified. Initializing dashboard...</span>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={status === 'connecting' || status === 'success'}
            style={{ width: '100%', marginTop: '8px' }}
          >
            {status === 'connecting' ? 'Verifying Integrity...' : (
              <>
                Initialize Console <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Security Warning */}
        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          🔒 Your keys never leave this browser. Connection is established directly between your client and Supabase.
        </div>
      </div>
    </div>
  );
}
