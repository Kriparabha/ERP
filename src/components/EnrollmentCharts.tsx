'use client';

import React, { useState, useMemo } from 'react';
import { Student } from '@/lib/db';

interface EnrollmentChartsProps {
  students: Student[];
}

export default function EnrollmentCharts({ students }: EnrollmentChartsProps) {
  const [trendMode, setTrendMode] = useState<'daily' | 'cumulative'>('cumulative');
  const [hoveredPoint, setHoveredPoint] = useState<{
    date: string;
    count: number;
    x: number;
    y: number;
    index: number;
  } | null>(null);
  
  const [hoveredProgram, setHoveredProgram] = useState<{
    name: string;
    count: number;
    percentage: number;
    color: string;
  } | null>(null);

  // ----------------------------------------------------
  // DATA PROCESSING: Registration Trend Over Time
  // ----------------------------------------------------
  const trendData = useMemo(() => {
    if (students.length === 0) return [];

    // Extract dates, default to now if undefined
    const dates = students
      .map(s => s.created_at ? new Date(s.created_at) : new Date())
      .sort((a, b) => a.getTime() - b.getTime());

    let minDate = new Date(dates[0]);
    let maxDate = new Date(dates[dates.length - 1]);

    // Ensure we cover at least a 7-day range for an aesthetically pleasing visual baseline
    const diffTime = Math.abs(maxDate.getTime() - minDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const start = new Date(minDate);
    const end = new Date(maxDate);
    
    if (diffDays < 7) {
      start.setDate(start.getDate() - 3);
      end.setDate(end.getDate() + 3);
    } else {
      start.setDate(start.getDate() - 1);
      end.setDate(end.getDate() + 1);
    }

    // Generate date array
    const dateList: string[] = [];
    let current = new Date(start);
    while (current <= end) {
      dateList.push(current.toISOString().split('T')[0]);
      current.setDate(current.getDate() + 1);
    }

    // Tally registrations by day
    const dailyCounts: Record<string, number> = {};
    students.forEach(s => {
      try {
        const dStr = (s.created_at ? new Date(s.created_at) : new Date()).toISOString().split('T')[0];
        dailyCounts[dStr] = (dailyCounts[dStr] || 0) + 1;
      } catch (e) {
        // Fallback for malformed dates
        const dStr = new Date().toISOString().split('T')[0];
        dailyCounts[dStr] = (dailyCounts[dStr] || 0) + 1;
      }
    });

    // Compute cumulative & daily counts
    let runningSum = 0;
    return dateList.map(dateStr => {
      const daily = dailyCounts[dateStr] || 0;
      runningSum += daily;
      return {
        dateStr,
        // Pretty date: e.g. "Jun 18"
        formattedDate: new Date(dateStr).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          timeZone: 'UTC'
        }),
        daily,
        cumulative: runningSum
      };
    });
  }, [students]);

  // ----------------------------------------------------
  // DATA PROCESSING: Program Distribution
  // ----------------------------------------------------
  const programData = useMemo(() => {
    const total = students.length;
    if (total === 0) return [];

    const counts: Record<string, number> = {};
    students.forEach(s => {
      counts[s.program] = (counts[s.program] || 0) + 1;
    });

    const list = Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: Math.round((count / total) * 100)
      }))
      .sort((a, b) => b.count - a.count);

    // Circumference of our donut ring is 2 * PI * r = 2 * 3.14159 * 60 = 377
    const circumference = 376.99;
    let accumulatedPercent = 0;

    const colors = [
      'hsl(221.2, 83.2%, 53.3%)', // primary blue
      'hsl(262.1, 83.3%, 57.8%)', // secondary purple
      'hsl(142.1, 70.6%, 45.3%)', // success green
      'hsl(47.9, 95.8%, 51.2%)',  // warning yellow
      'hsl(346.8, 77.2%, 49.8%)',  // danger red
      '#06b6d4',                  // cyan
      '#ec4899',                  // pink
      '#f97316'                   // orange
    ];

    return list.map((item, idx) => {
      const percent = item.count / total;
      const strokeLength = percent * circumference;
      const strokeOffset = circumference - (accumulatedPercent * circumference);
      accumulatedPercent += percent;
      const color = colors[idx % colors.length];

      return {
        ...item,
        percent,
        strokeLength,
        strokeOffset,
        color
      };
    });
  }, [students]);

  // ----------------------------------------------------
  // SVG Area / Line Chart Coordinate Math
  // ----------------------------------------------------
  const svgWidth = 580;
  const svgHeight = 240;
  const padding = { top: 25, right: 30, bottom: 40, left: 45 };

  const chartParams = useMemo(() => {
    if (trendData.length < 2) return null;

    const pointsCount = trendData.length;
    const maxVal = Math.max(
      ...trendData.map(d => trendMode === 'daily' ? d.daily : d.cumulative),
      5 // Avoid division by zero, set baseline y-axis max to 5
    );

    const plotWidth = svgWidth - padding.left - padding.right;
    const plotHeight = svgHeight - padding.top - padding.bottom;

    const coordinates = trendData.map((d, i) => {
      const val = trendMode === 'daily' ? d.daily : d.cumulative;
      const x = padding.left + (i / (pointsCount - 1)) * plotWidth;
      const y = padding.top + plotHeight - (val / maxVal) * plotHeight;
      return { x, y, value: val, date: d.formattedDate, index: i };
    });

    // Build SVG Path strings
    let linePath = '';
    let areaPath = '';

    if (coordinates.length > 0) {
      linePath = `M ${coordinates[0].x} ${coordinates[0].y}`;
      areaPath = `M ${coordinates[0].x} ${svgHeight - padding.bottom}`;
      
      coordinates.forEach((p, i) => {
        if (i > 0) {
          linePath += ` L ${p.x} ${p.y}`;
        }
        areaPath += ` L ${p.x} ${p.y}`;
      });

      areaPath += ` L ${coordinates[coordinates.length - 1].x} ${svgHeight - padding.bottom} Z`;
    }

    // Gridlines coordinates (y-axis helper ticks)
    const gridLines = Array.from({ length: 5 }).map((_, idx) => {
      const fraction = idx / 4;
      const val = Math.round(maxVal * fraction);
      const y = padding.top + plotHeight - fraction * plotHeight;
      return { y, value: val };
    });

    return { coordinates, linePath, areaPath, gridLines, maxVal };
  }, [trendData, trendMode, padding.left, padding.right, padding.top, padding.bottom]);

  // ----------------------------------------------------
  // Hover Zone Handlers for Line Chart
  // ----------------------------------------------------
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!chartParams || chartParams.coordinates.length === 0) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    
    // Scale clientX to SVG viewBox width (580)
    const scaleX = svgWidth / rect.width;
    const svgX = clientX * scaleX;

    // Find nearest point based on X coordinate
    let nearest = chartParams.coordinates[0];
    let minDist = Math.abs(nearest.x - svgX);

    chartParams.coordinates.forEach(p => {
      const dist = Math.abs(p.x - svgX);
      if (dist < minDist) {
        minDist = dist;
        nearest = p;
      }
    });

    setHoveredPoint({
      date: nearest.date,
      count: nearest.value,
      x: nearest.x,
      y: nearest.y,
      index: nearest.index
    });
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
  };

  if (students.length === 0) {
    return null; // Empty dashboard view is already handled at parent level
  }

  return (
    <div className="dashboard-charts-grid">
      {/* 1. Registration Trend Chart (Glass Panel) */}
      <div className="dashboard-chart-card glass-panel">
        <div className="chart-header">
          <div>
            <h3>Enrollment Trend</h3>
            <p className="chart-subtitle">
              {trendMode === 'cumulative' ? 'Cumulative growth timeline' : 'Daily registration activity'}
            </p>
          </div>
          <div className="chart-toggle-tabs">
            <button
              onClick={() => setTrendMode('cumulative')}
              className={`chart-tab-btn ${trendMode === 'cumulative' ? 'active' : ''}`}
            >
              Cumulative
            </button>
            <button
              onClick={() => setTrendMode('daily')}
              className={`chart-tab-btn ${trendMode === 'daily' ? 'active' : ''}`}
            >
              Daily
            </button>
          </div>
        </div>

        <div className="chart-wrapper">
          {chartParams && (
            <svg
              className="trend-svg"
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="var(--secondary)" />
                </linearGradient>
              </defs>

              {/* Grid Horizontal Lines */}
              {chartParams.gridLines.map((line, idx) => (
                <g key={idx}>
                  <line
                    x1={padding.left}
                    y1={line.y}
                    x2={svgWidth - padding.right}
                    y2={line.y}
                    stroke="rgba(255, 255, 255, 0.05)"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={padding.left - 12}
                    y={line.y + 4}
                    fill="var(--text-muted)"
                    fontSize="10px"
                    fontWeight="500"
                    textAnchor="end"
                  >
                    {line.value}
                  </text>
                </g>
              ))}

              {/* X-Axis Dates Labels (Show ~5 labels max to prevent overlap) */}
              {chartParams.coordinates.map((p, idx) => {
                const totalPoints = chartParams.coordinates.length;
                const labelStep = Math.max(1, Math.floor(totalPoints / 5));
                if (idx % labelStep === 0 || idx === totalPoints - 1) {
                  return (
                    <text
                      key={idx}
                      x={p.x}
                      y={svgHeight - padding.bottom + 18}
                      fill="var(--text-muted)"
                      fontSize="10px"
                      fontWeight="500"
                      textAnchor="middle"
                    >
                      {p.date}
                    </text>
                  );
                }
                return null;
              })}

              {/* Line & Filled Area */}
              <path d={chartParams.areaPath} fill="url(#areaGradient)" />
              <path
                d={chartParams.linePath}
                fill="none"
                stroke="url(#lineGradient)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Hover Interactions Indicator */}
              {hoveredPoint && (
                <g>
                  {/* Vertical indicator line */}
                  <line
                    x1={hoveredPoint.x}
                    y1={padding.top}
                    x2={hoveredPoint.x}
                    y2={svgHeight - padding.bottom}
                    stroke="rgba(255, 255, 255, 0.15)"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  {/* Outer glowing point indicator */}
                  <circle
                    cx={hoveredPoint.x}
                    cy={hoveredPoint.y}
                    r="8"
                    fill="var(--primary)"
                    opacity="0.3"
                  />
                  {/* Inner point indicator */}
                  <circle
                    cx={hoveredPoint.x}
                    cy={hoveredPoint.y}
                    r="4"
                    fill="white"
                    stroke="var(--primary)"
                    strokeWidth="2"
                  />
                </g>
              )}
            </svg>
          )}

          {/* Absolute Hover Tooltip */}
          {hoveredPoint && (
            <div
              className="chart-tooltip"
              style={{
                left: `${(hoveredPoint.x / svgWidth) * 100}%`,
                top: `${(hoveredPoint.y / svgHeight) * 100 - 24}%`
              }}
            >
              <div className="tooltip-date">{hoveredPoint.date}</div>
              <div className="tooltip-value">
                <span>Enrolled: </span>
                <strong>{hoveredPoint.count}</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. Program Distribution Donut Chart (Glass Panel) */}
      <div className="dashboard-chart-card glass-panel donut-card">
        <div className="chart-header">
          <div>
            <h3>Program Distribution</h3>
            <p className="chart-subtitle">Breakdown by academic program</p>
          </div>
        </div>

        <div className="donut-chart-container">
          <div className="donut-svg-wrapper">
            <svg viewBox="0 0 160 160" className="donut-svg">
              {/* Center Interactive Info */}
              <foreignObject x="30" y="30" width="100" height="100">
                <div className="donut-center-info">
                  {hoveredProgram ? (
                    <>
                      <span className="donut-hover-label" style={{ color: hoveredProgram.color }}>
                        {hoveredProgram.name}
                      </span>
                      <span className="donut-hover-val">{hoveredProgram.count}</span>
                      <span className="donut-hover-pct">{hoveredProgram.percentage}% of total</span>
                    </>
                  ) : (
                    <>
                      <span className="donut-total-label">Total Students</span>
                      <span className="donut-total-val">{students.length}</span>
                      <span className="donut-total-sub">Enrolled</span>
                    </>
                  )}
                </div>
              </foreignObject>

              {/* Donut Background track */}
              <circle
                cx="80"
                cy="80"
                r="60"
                fill="transparent"
                stroke="rgba(255, 255, 255, 0.03)"
                strokeWidth="15"
              />

              {/* Donut Glowing Interactive Slices */}
              {programData.map((prog, idx) => (
                <circle
                  key={idx}
                  cx="80"
                  cy="80"
                  r="60"
                  fill="transparent"
                  stroke={prog.color}
                  strokeWidth={hoveredProgram?.name === prog.name ? '18' : '15'}
                  strokeDasharray={`${prog.strokeLength} 377`}
                  strokeDashoffset={prog.strokeOffset}
                  transform="rotate(-90 80 80)"
                  strokeLinecap="round"
                  className="donut-slice"
                  onMouseEnter={() =>
                    setHoveredProgram({
                      name: prog.name,
                      count: prog.count,
                      percentage: prog.percentage,
                      color: prog.color
                    })
                  }
                  onMouseLeave={() => setHoveredProgram(null)}
                  style={{
                    filter: hoveredProgram?.name === prog.name ? `drop-shadow(0 0 6px ${prog.color})` : 'none'
                  }}
                />
              ))}
            </svg>
          </div>

          {/* Donut Legend */}
          <div className="donut-legend">
            {programData.map((prog, idx) => (
              <div
                key={idx}
                className={`legend-item ${hoveredProgram?.name === prog.name ? 'active' : ''}`}
                onMouseEnter={() =>
                  setHoveredProgram({
                    name: prog.name,
                    count: prog.count,
                    percentage: prog.percentage,
                    color: prog.color
                  })
                }
                onMouseLeave={() => setHoveredProgram(null)}
              >
                <span className="legend-dot" style={{ backgroundColor: prog.color }} />
                <span className="legend-name" title={prog.name}>
                  {prog.name}
                </span>
                <span className="legend-qty">
                  {prog.count} ({prog.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
