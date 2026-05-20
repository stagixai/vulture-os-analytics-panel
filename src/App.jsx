import React, { useState, useEffect } from 'react';
import ConnectPanel from './components/ConnectPanel';
import Dashboard from './components/Dashboard';

export default function App() {
  const [config, setConfig] = useState(null);

  // Check if credentials already exist on startup
  useEffect(() => {
    const savedUrl = localStorage.getItem('vulture_supabase_url');
    const savedKey = localStorage.getItem('vulture_supabase_key');
    const savedTable = localStorage.getItem('vulture_supabase_table') || 'leads';

    if (savedUrl && savedKey) {
      setConfig({ url: savedUrl, key: savedKey, tableName: savedTable });
    }
  }, []);

  const handleConnect = (verifiedConfig) => {
    setConfig(verifiedConfig);
  };

  const handleDisconnect = () => {
    localStorage.removeItem('vulture_supabase_url');
    localStorage.removeItem('vulture_supabase_key');
    // We keep table name for convenience
    setConfig(null);
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      
      {/* Ambient Cyber Background */}
      <div className="ambient-container">
        <div className="ambient-orb orb-cyan"></div>
        <div className="ambient-orb orb-purple"></div>
      </div>

      {config ? (
        <Dashboard config={config} onDisconnect={handleDisconnect} />
      ) : (
        <ConnectPanel onConnect={handleConnect} />
      )}
    </div>
  );
}
