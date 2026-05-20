import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { 
  BarChart3, Users, Flame, Award, Globe, 
  Search, LogOut, RefreshCw, ChevronRight, X, Mail, Phone, Eye 
} from 'lucide-react';

export default function Dashboard({ config, onDisconnect }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [scoreFilter, setScoreFilter] = useState('all'); // all, hot, standard
  const [selectedLead, setSelectedLead] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const client = createClient(config.url, config.key);

  useEffect(() => {
    async function fetchLeads() {
      setLoading(true);
      try {
        const { data, error } = await client
          .from(config.tableName)
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        // Standardize keys (handling camelCase or snake_case differences dynamically)
        const normalized = (data || []).map(row => ({
          id: row.id,
          business_name: row.business_name || row['Business Name'] || row.title || 'Unknown Entity',
          cleaned_name: row.cleaned_name || row['Cleaned Name'] || 'Unknown Entity',
          website: row.website || row['Website'] || 'No Domain',
          phone: row.phone || row['Phone'] || 'No Phone',
          emails: row.emails || row['Emails'] || 'None Found',
          lead_score: row.lead_score || row['Lead Score'] || 0,
          ai_pitch: row.ai_pitch || row['Rescue Pitch'] || row.pitch || null,
          created_at: row.created_at || new Date().toISOString()
        }));
        setLeads(normalized);
      } catch (err) {
        console.error('Error fetching leads:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchLeads();
  }, [refreshKey]);

  // Calculations
  const totalLeads = leads.length;
  const avgScore = totalLeads ? Math.round(leads.reduce((sum, l) => sum + l.lead_score, 0) / totalLeads) : 0;
  const hotLeads = leads.filter(l => l.lead_score >= 80).length;
  const enrichedRate = totalLeads ? Math.round((leads.filter(l => l.emails !== 'None Found' || l.phone !== 'No Phone').length / totalLeads) * 100) : 0;

  // Filter logic
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.business_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.website.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phone.includes(searchTerm);

    const matchesScore = 
      scoreFilter === 'all' ? true :
      scoreFilter === 'hot' ? lead.lead_score >= 80 :
      lead.lead_score < 80;

    return matchesSearch && matchesScore;
  });

  // Score distribution for custom SVG bar chart
  const scoreBuckets = [0, 0, 0, 0]; // 0-39, 40-59, 60-79, 80-100
  leads.forEach(l => {
    if (l.lead_score < 40) scoreBuckets[0]++;
    else if (l.lead_score < 60) scoreBuckets[1]++;
    else if (l.lead_score < 80) scoreBuckets[2]++;
    else scoreBuckets[3]++;
  });
  const maxBucketCount = Math.max(...scoreBuckets, 1);

  return (
    <div style={{ minHeight: '100vh', padding: '32px 0 60px' }}>
      <div className="container">
        
        {/* Navigation / Header */}
        <header style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '24px',
          borderBottom: '1px solid var(--border-glass)',
          marginBottom: '40px'
        }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
              STAGIX<span style={{ color: 'var(--cyan)' }}>.</span>VULTURE-OS
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
              Connected Table: <code style={{ color: 'var(--cyan)' }}>{config.tableName}</code>
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={() => setRefreshKey(k => k + 1)}
              className="btn btn-secondary" 
              style={{ padding: '8px 16px' }}
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh Data
            </button>
            <button 
              onClick={onDisconnect}
              className="btn btn-secondary" 
              style={{ padding: '8px 16px', color: 'var(--red)' }}
            >
              <LogOut size={15} /> Disconnect
            </button>
          </div>
        </header>

        {/* Stats Row */}
        <section style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '24px',
          marginBottom: '40px'
        }}>
          {/* Card 1 */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'var(--cyan-dim)', display: 'flex', alignItems: 'center', justify: 'center', color: 'var(--cyan)' }}>
              <Users size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Leads Intercepted</p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{totalLeads}</h3>
            </div>
          </div>

          {/* Card 2 */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'var(--purple-dim)', display: 'flex', alignItems: 'center', justify: 'center', color: 'var(--purple)' }}>
              <Award size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Avg SGSA Score</p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{avgScore}/100</h3>
            </div>
          </div>

          {/* Card 3 */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'rgba(255, 184, 0, 0.08)', display: 'flex', alignItems: 'center', justify: 'center', color: 'var(--gold)' }}>
              <Flame size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Hot Targets ({'>='}80)</p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{hotLeads}</h3>
            </div>
          </div>

          {/* Card 4 */}
          <div className="glass-panel" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '8px', background: 'rgba(0, 230, 118, 0.08)', display: 'flex', alignItems: 'center', justify: 'center', color: 'var(--green)' }}>
              <Globe size={22} />
            </div>
            <div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Enrichment Rate</p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800 }}>{enrichedRate}%</h3>
            </div>
          </div>
        </section>

        {/* Charts & Graphs */}
        <section style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px', marginBottom: '40px' }}>
          
          {/* Custom SVG Bar Chart */}
          <div className="glass-panel" style={{ padding: '28px' }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem', fontWeight: 700, marginBottom: '24px' }}>
              <BarChart3 size={18} className="text-cyan" /> Lead Intent Score Density (SGSA distribution)
            </h4>
            <div style={{ height: '220px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', padding: '0 20px 20px 40px', borderLeft: '1px solid var(--border-glass)', borderBottom: '1px solid var(--border-glass)', position: 'relative' }}>
              
              {/* Chart Bars */}
              {scoreBuckets.map((count, idx) => {
                const heightPct = (count / maxBucketCount) * 160;
                const label = ['Cold (<40)', 'Mild (40-59)', 'Warm (60-79)', 'HOT (80-100)'][idx];
                const color = ['var(--text-muted)', 'var(--purple)', 'var(--cyan)', 'var(--gold)'][idx];
                return (
                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '20%' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>{count}</span>
                    <div style={{
                      width: '100%',
                      height: `${heightPct}px`,
                      background: color,
                      borderRadius: '4px 4px 0 0',
                      boxShadow: `0 0 20px ${color}20`,
                      transition: 'height 0.8s ease'
                    }}></div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '8px', position: 'absolute', bottom: '-20px' }}>
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Soria Tech Framework Claims */}
          <div className="glass-panel" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justify: 'space-between' }}>
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '16px' }}>Soria Technical Methodologies</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ padding: '12px', borderRadius: '6px', background: 'rgba(0, 210, 255, 0.03)', border: '1px solid rgba(0, 210, 255, 0.1)' }}>
                  <h5 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--cyan)', marginBottom: '4px' }}>Soria Gravity Scoring Algorithm (SGSA)</h5>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    Evaluates targets dynamically (0–100) matching structured data availability (Email: 40, Domain: 20, Phone: 20, Socials: 5–15).
                  </p>
                </div>
                <div style={{ padding: '12px', borderRadius: '6px', background: 'rgba(123, 47, 247, 0.03)', border: '1px solid rgba(123, 47, 247, 0.1)' }}>
                  <h5 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--purple)', marginBottom: '4px' }}>Soria Null-Safety Fallback (SNSF)</h5>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                    Resolves empty domains using customized fallback routing `fallback-[phone].internal` to avoid sheets write block errors.
                  </p>
                </div>
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-glass)', paddingTop: '12px', marginTop: '12px' }}>
              🔒 Architected under the authority of Benjamin Soria.
            </div>
          </div>
        </section>

        {/* Data Search & Grid */}
        <section className="glass-panel" style={{ padding: '32px' }}>
          
          {/* Controls */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '24px'
          }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '360px' }}>
              <input
                type="text"
                placeholder="Search leads by name, domain, or phone..."
                className="input-field"
                style={{ paddingLeft: '40px' }}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginRight: '8px' }}>FILTER SCORE:</span>
              <button 
                onClick={() => setScoreFilter('all')}
                className={`btn ${scoreFilter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                All
              </button>
              <button 
                onClick={() => setScoreFilter('hot')}
                className={`btn ${scoreFilter === 'hot' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                Hot Leads ({'>='}80)
              </button>
            </div>
          </div>

          {/* Lead Table */}
          <div style={{ overflowX: 'auto' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)' }}>
                <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 12px' }} />
                Loading intent targets...
              </div>
            ) : filteredLeads.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                No records found matching your filters.
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)' }}>
                    <th style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>BUSINESS NAME</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>DOMAIN</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>CONTACT info</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>SCORE</th>
                    <th style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700, textAlign: 'center' }}>OUTREACH</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => {
                    const isHot = lead.lead_score >= 80;
                    return (
                      <tr key={lead.id} style={{ borderBottom: '1px solid var(--border-glass)', transition: 'background 0.2s' }} className="table-row-hover">
                        <td style={{ padding: '16px' }}>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem', display: 'block' }}>{lead.cleaned_name}</span>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lead.business_name}</span>
                        </td>
                        <td style={{ padding: '16px', fontSize: '0.85rem' }}>
                          <a href={lead.website.startsWith('stagix') ? '#' : lead.website} target="_blank" rel="noopener noreferrer" style={{ color: lead.website.startsWith('stagix') ? 'var(--text-muted)' : 'var(--cyan)' }}>
                            {lead.website}
                          </a>
                        </td>
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.8rem' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}><Mail size={12} /> {lead.emails}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}><Phone size={12} /> {lead.phone}</span>
                          </div>
                        </td>
                        <td style={{ padding: '16px' }}>
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '100px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: isHot ? 'rgba(255, 184, 0, 0.12)' : 'var(--bg-glass)',
                            color: isHot ? 'var(--gold)' : 'var(--text-secondary)',
                            border: isHot ? '1px solid rgba(255, 184, 0, 0.2)' : '1px solid var(--border-glass)'
                          }}>
                            {lead.lead_score}/100
                          </span>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          {lead.ai_pitch ? (
                            <button
                              onClick={() => setSelectedLead(lead)}
                              className="btn btn-secondary"
                              style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Eye size={12} /> Inspect Pitch
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No Pitch Generated</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Lead Details Modal */}
        {selectedLead && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(6, 8, 15, 0.8)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '24px'
          }}>
            <div className="glass-panel" style={{
              width: '100%',
              maxWidth: '600px',
              padding: '36px',
              border: '1px solid var(--border-glass)',
              boxShadow: 'var(--shadow-elevated)',
              position: 'relative'
            }}>
              <button 
                onClick={() => setSelectedLead(null)}
                style={{ position: 'absolute', right: '20px', top: '20px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>

              <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '4px', letterSpacing: '-0.5px' }}>
                {selectedLead.cleaned_name}
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '24px' }}>
                Score: <span style={{ color: 'var(--gold)', fontWeight: 700 }}>{selectedLead.lead_score}/100 SGSA</span> | Domain: {selectedLead.website}
              </p>

              <div style={{
                background: 'rgba(6, 8, 15, 0.6)',
                border: '1px solid var(--border-glass)',
                borderRadius: '8px',
                padding: '20px',
                marginBottom: '24px'
              }}>
                <h5 style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--cyan)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.5px' }}>
                  AI Rescue Pitch (Vulture-OS output)
                </h5>
                <blockquote style={{
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  color: 'var(--text-primary)',
                  whiteSpace: 'pre-wrap',
                  fontStyle: 'italic'
                }}>
                  "{selectedLead.ai_pitch}"
                </blockquote>
              </div>

              <div style={{ display: 'flex', justify: 'flex-end' }}>
                <button 
                  onClick={() => setSelectedLead(null)}
                  className="btn btn-primary"
                  style={{ padding: '8px 20px', fontSize: '0.85rem' }}
                >
                  Close Inspector
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
