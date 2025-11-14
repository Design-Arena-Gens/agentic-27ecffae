'use client';

import { useState, useEffect } from 'react';

interface Domain {
  id: string;
  name: string;
  currentBid: number;
  timeLeft: string;
  timeLeftSeconds: number;
  seoScore: number;
  estimatedValue: number;
  recommendedMaxBid: number;
  backlinks: number;
  searchVolume: number;
  status: 'watching' | 'bidding' | 'won' | 'lost';
}

export default function Home() {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [autoBidEnabled, setAutoBidEnabled] = useState(false);
  const [maxBidLimit, setMaxBidLimit] = useState(30);
  const [minSeoScore, setMinSeoScore] = useState(60);
  const [trackingActive, setTrackingActive] = useState(false);

  useEffect(() => {
    // Simulate initial domain data
    const mockDomains: Domain[] = [
      {
        id: '1',
        name: 'techstartup.com',
        currentBid: 15,
        timeLeft: '2h 45m',
        timeLeftSeconds: 9900,
        seoScore: 85,
        estimatedValue: 250,
        recommendedMaxBid: 28,
        backlinks: 1250,
        searchVolume: 8900,
        status: 'watching'
      },
      {
        id: '2',
        name: 'marketpro.io',
        currentBid: 22,
        timeLeft: '1h 15m',
        timeLeftSeconds: 4500,
        seoScore: 72,
        estimatedValue: 180,
        recommendedMaxBid: 25,
        backlinks: 890,
        searchVolume: 5600,
        status: 'watching'
      },
      {
        id: '3',
        name: 'cloudservices.net',
        currentBid: 8,
        timeLeft: '4h 30m',
        timeLeftSeconds: 16200,
        seoScore: 91,
        estimatedValue: 320,
        recommendedMaxBid: 30,
        backlinks: 2100,
        searchVolume: 12400,
        status: 'watching'
      },
      {
        id: '4',
        name: 'digitalagency.co',
        currentBid: 18,
        timeLeft: '45m',
        timeLeftSeconds: 2700,
        seoScore: 68,
        estimatedValue: 150,
        recommendedMaxBid: 22,
        backlinks: 650,
        searchVolume: 4200,
        status: 'watching'
      },
      {
        id: '5',
        name: 'aitools.app',
        currentBid: 25,
        timeLeft: '3h 20m',
        timeLeftSeconds: 12000,
        seoScore: 88,
        estimatedValue: 400,
        recommendedMaxBid: 30,
        backlinks: 1800,
        searchVolume: 15600,
        status: 'watching'
      }
    ];
    setDomains(mockDomains);
  }, []);

  useEffect(() => {
    if (!trackingActive) return;

    const interval = setInterval(() => {
      setDomains(prev => prev.map(domain => {
        const newTimeLeft = Math.max(0, domain.timeLeftSeconds - 1);
        const hours = Math.floor(newTimeLeft / 3600);
        const minutes = Math.floor((newTimeLeft % 3600) / 60);
        const seconds = newTimeLeft % 60;

        let timeString = '';
        if (hours > 0) timeString += `${hours}h `;
        if (minutes > 0) timeString += `${minutes}m `;
        if (hours === 0) timeString += `${seconds}s`;

        return {
          ...domain,
          timeLeftSeconds: newTimeLeft,
          timeLeft: timeString.trim() || 'Ended'
        };
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [trackingActive]);

  useEffect(() => {
    if (!autoBidEnabled || !trackingActive) return;

    const bidInterval = setInterval(() => {
      setDomains(prev => prev.map(domain => {
        // Auto-bid logic
        if (
          watchlist.includes(domain.id) &&
          domain.status === 'watching' &&
          domain.seoScore >= minSeoScore &&
          domain.recommendedMaxBid <= maxBidLimit &&
          domain.currentBid < domain.recommendedMaxBid &&
          domain.timeLeftSeconds < 300 && // Last 5 minutes
          domain.timeLeftSeconds > 0
        ) {
          const newBid = Math.min(domain.currentBid + 1, domain.recommendedMaxBid);
          return {
            ...domain,
            currentBid: newBid,
            status: 'bidding' as const
          };
        }

        // Mark as won/lost when auction ends
        if (domain.timeLeftSeconds === 0 && domain.status === 'bidding') {
          return {
            ...domain,
            status: 'won' as const
          };
        }

        return domain;
      }));
    }, 2000);

    return () => clearInterval(bidInterval);
  }, [autoBidEnabled, trackingActive, watchlist, maxBidLimit, minSeoScore]);

  const toggleWatchlist = (domainId: string) => {
    setWatchlist(prev =>
      prev.includes(domainId)
        ? prev.filter(id => id !== domainId)
        : [...prev, domainId]
    );
  };

  const placeBid = (domainId: string) => {
    setDomains(prev => prev.map(domain =>
      domain.id === domainId
        ? { ...domain, currentBid: domain.currentBid + 1, status: 'bidding' as const }
        : domain
    ));
  };

  const getSeoColor = (score: number) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'watching': return '#6b7280';
      case 'bidding': return '#3b82f6';
      case 'won': return '#10b981';
      case 'lost': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '30px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h1 style={{
            fontSize: '36px',
            fontWeight: 'bold',
            marginBottom: '10px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            🤖 Domain Auction Bot
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '30px' }}>
            Automated bidding with AI-powered domain valuation and real-time tracking
          </p>

          {/* Control Panel */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '15px',
            marginBottom: '30px',
            padding: '20px',
            background: '#f9fafb',
            borderRadius: '12px'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Tracking Status
              </label>
              <button
                onClick={() => setTrackingActive(!trackingActive)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: trackingActive ? '#10b981' : '#6b7280',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {trackingActive ? '🟢 Active' : '🔴 Stopped'}
              </button>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Auto Bidding
              </label>
              <button
                onClick={() => setAutoBidEnabled(!autoBidEnabled)}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: 'none',
                  background: autoBidEnabled ? '#3b82f6' : '#9ca3af',
                  color: 'white',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                {autoBidEnabled ? '⚡ Enabled' : '⏸️ Disabled'}
              </button>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Max Bid Limit ($)
              </label>
              <input
                type="number"
                value={maxBidLimit}
                onChange={(e) => setMaxBidLimit(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '2px solid #e5e7eb',
                  fontSize: '16px'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                Min SEO Score
              </label>
              <input
                type="number"
                value={minSeoScore}
                onChange={(e) => setMinSeoScore(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px',
                  borderRadius: '8px',
                  border: '2px solid #e5e7eb',
                  fontSize: '16px'
                }}
              />
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '15px',
            marginBottom: '30px'
          }}>
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '12px',
              color: 'white'
            }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{domains.length}</div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>Total Domains</div>
            </div>
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              borderRadius: '12px',
              color: 'white'
            }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>{watchlist.length}</div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>Watching</div>
            </div>
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
              borderRadius: '12px',
              color: 'white'
            }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>
                {domains.filter(d => d.status === 'bidding').length}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>Bidding</div>
            </div>
            <div style={{
              padding: '20px',
              background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
              borderRadius: '12px',
              color: 'white'
            }}>
              <div style={{ fontSize: '28px', fontWeight: 'bold' }}>
                {domains.filter(d => d.status === 'won').length}
              </div>
              <div style={{ fontSize: '14px', opacity: 0.9 }}>Won</div>
            </div>
          </div>

          {/* Domain List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            {domains.map(domain => (
              <div
                key={domain.id}
                style={{
                  padding: '20px',
                  background: watchlist.includes(domain.id) ? '#eff6ff' : 'white',
                  border: watchlist.includes(domain.id) ? '2px solid #3b82f6' : '2px solid #e5e7eb',
                  borderRadius: '12px',
                  transition: 'all 0.3s'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '15px' }}>
                  <div style={{ flex: '1', minWidth: '250px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      <h3 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0 }}>
                        {domain.name}
                      </h3>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600',
                        background: getStatusColor(domain.status),
                        color: 'white'
                      }}>
                        {domain.status.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', fontSize: '14px' }}>
                      <div>
                        <span style={{ color: '#6b7280' }}>Current Bid: </span>
                        <span style={{ fontWeight: 'bold', color: '#1f2937' }}>${domain.currentBid}</span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Time Left: </span>
                        <span style={{ fontWeight: 'bold', color: domain.timeLeftSeconds < 300 ? '#ef4444' : '#1f2937' }}>
                          {domain.timeLeft}
                        </span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Estimated Value: </span>
                        <span style={{ fontWeight: 'bold', color: '#10b981' }}>${domain.estimatedValue}</span>
                      </div>
                      <div>
                        <span style={{ color: '#6b7280' }}>Max Bid: </span>
                        <span style={{ fontWeight: 'bold', color: '#3b82f6' }}>${domain.recommendedMaxBid}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '200px' }}>
                    <div style={{
                      padding: '12px',
                      background: 'white',
                      borderRadius: '8px',
                      border: '2px solid #e5e7eb'
                    }}>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '5px' }}>SEO Score</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                          flex: 1,
                          height: '8px',
                          background: '#e5e7eb',
                          borderRadius: '4px',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                            width: `${domain.seoScore}%`,
                            height: '100%',
                            background: getSeoColor(domain.seoScore),
                            transition: 'width 0.3s'
                          }} />
                        </div>
                        <span style={{ fontWeight: 'bold', color: getSeoColor(domain.seoScore) }}>
                          {domain.seoScore}
                        </span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '5px' }}>
                        {domain.backlinks.toLocaleString()} backlinks • {domain.searchVolume.toLocaleString()} monthly searches
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => toggleWatchlist(domain.id)}
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: watchlist.includes(domain.id) ? '#3b82f6' : '#e5e7eb',
                          color: watchlist.includes(domain.id) ? 'white' : '#374151',
                          fontWeight: '600',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        {watchlist.includes(domain.id) ? '👁️ Watching' : '➕ Watch'}
                      </button>
                      <button
                        onClick={() => placeBid(domain.id)}
                        disabled={domain.timeLeftSeconds === 0}
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '8px',
                          border: 'none',
                          background: domain.timeLeftSeconds === 0 ? '#9ca3af' : '#10b981',
                          color: 'white',
                          fontWeight: '600',
                          cursor: domain.timeLeftSeconds === 0 ? 'not-allowed' : 'pointer',
                          fontSize: '14px'
                        }}
                      >
                        💰 Bid +$1
                      </button>
                    </div>
                  </div>
                </div>

                {/* Alert when auto-bidding will trigger */}
                {autoBidEnabled &&
                 watchlist.includes(domain.id) &&
                 domain.seoScore >= minSeoScore &&
                 domain.recommendedMaxBid <= maxBidLimit &&
                 domain.timeLeftSeconds < 300 &&
                 domain.timeLeftSeconds > 0 && (
                  <div style={{
                    marginTop: '12px',
                    padding: '10px',
                    background: '#fef3c7',
                    borderRadius: '8px',
                    fontSize: '13px',
                    color: '#92400e',
                    fontWeight: '600'
                  }}>
                    ⚡ Auto-bid will activate in final 5 minutes (Max: ${domain.recommendedMaxBid})
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Info Panel */}
          <div style={{
            marginTop: '30px',
            padding: '20px',
            background: '#f0fdf4',
            border: '2px solid #86efac',
            borderRadius: '12px'
          }}>
            <h4 style={{ margin: '0 0 10px 0', color: '#166534', fontSize: '16px' }}>
              ℹ️ How It Works
            </h4>
            <ul style={{ margin: 0, paddingLeft: '20px', color: '#15803d', fontSize: '14px' }}>
              <li>Enable tracking to monitor auction countdowns in real-time</li>
              <li>Add domains to watchlist to track specific auctions</li>
              <li>Bot analyzes SEO metrics: backlinks, search volume, and domain authority</li>
              <li>Set max bid limit (default $30) to control spending</li>
              <li>Auto-bidding activates in the last 5 minutes for watched domains</li>
              <li>Bot only bids on domains meeting your SEO score threshold</li>
              <li>Recommended max bid is calculated based on estimated domain value</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
