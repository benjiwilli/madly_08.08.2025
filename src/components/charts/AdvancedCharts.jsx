import React, { useRef, useEffect } from 'react';

// Waterfall Chart Component
export const WaterfallChart = ({ data, width = 600, height = 400, title = "Valuation Bridge" }) => {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const svg = svgRef.current;
    const margin = { top: 40, right: 30, bottom: 60, left: 80 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Clear existing content
    svg.innerHTML = '';

    // Calculate cumulative values for waterfall
    let cumulative = 0;
    const processedData = data.map((item, index) => {
      const start = cumulative;
      cumulative += item.value;
      return {
        ...item,
        start,
        end: cumulative,
        isPositive: item.value >= 0
      };
    });

    // Scales
    const maxValue = Math.max(...processedData.map(d => Math.max(d.start, d.end)));
    const minValue = Math.min(...processedData.map(d => Math.min(d.start, d.end)), 0);
    const yScale = (value) => chartHeight - ((value - minValue) / (maxValue - minValue)) * chartHeight;
    const xScale = (index) => (index * chartWidth) / data.length;
    const barWidth = chartWidth / data.length * 0.6;

    // Create SVG elements
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${margin.left},${margin.top})`);

    // Add title
    const titleElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    titleElement.setAttribute('x', chartWidth / 2);
    titleElement.setAttribute('y', -10);
    titleElement.setAttribute('text-anchor', 'middle');
    titleElement.setAttribute('class', 'text-lg font-semibold fill-current');
    titleElement.textContent = title;
    g.appendChild(titleElement);

    // Add bars
    processedData.forEach((item, index) => {
      const x = xScale(index) + (chartWidth / data.length - barWidth) / 2;
      const barHeight = Math.abs(yScale(item.start) - yScale(item.end));
      const y = Math.min(yScale(item.start), yScale(item.end));

      // Bar
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', barWidth);
      rect.setAttribute('height', barHeight);
      rect.setAttribute('class', `fill-current ${item.isPositive ? 'text-green-500' : 'text-red-500'}`);
      rect.setAttribute('stroke', 'currentColor');
      rect.setAttribute('stroke-width', '1');
      g.appendChild(rect);

      // Value label
      const valueLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      valueLabel.setAttribute('x', x + barWidth / 2);
      valueLabel.setAttribute('y', y - 5);
      valueLabel.setAttribute('text-anchor', 'middle');
      valueLabel.setAttribute('class', 'text-xs fill-current');
      valueLabel.textContent = `$${(item.value / 1000).toFixed(1)}M`;
      g.appendChild(valueLabel);

      // Category label
      const categoryLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      categoryLabel.setAttribute('x', x + barWidth / 2);
      categoryLabel.setAttribute('y', chartHeight + 20);
      categoryLabel.setAttribute('text-anchor', 'middle');
      categoryLabel.setAttribute('class', 'text-xs fill-current');
      categoryLabel.setAttribute('transform', `rotate(-45, ${x + barWidth / 2}, ${chartHeight + 20})`);
      categoryLabel.textContent = item.label;
      g.appendChild(categoryLabel);

      // Connecting lines (except for last item)
      if (index < processedData.length - 1) {
        const nextX = xScale(index + 1) + (chartWidth / data.length - barWidth) / 2;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x + barWidth);
        line.setAttribute('y1', yScale(item.end));
        line.setAttribute('x2', nextX);
        line.setAttribute('y2', yScale(item.end));
        line.setAttribute('stroke', 'currentColor');
        line.setAttribute('stroke-dasharray', '2,2');
        line.setAttribute('class', 'stroke-muted-foreground');
        g.appendChild(line);
      }
    });

    // Y-axis
    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', 0);
    yAxis.setAttribute('y1', 0);
    yAxis.setAttribute('x2', 0);
    yAxis.setAttribute('y2', chartHeight);
    yAxis.setAttribute('stroke', 'currentColor');
    yAxis.setAttribute('class', 'stroke-muted-foreground');
    g.appendChild(yAxis);

    // X-axis
    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', 0);
    xAxis.setAttribute('y1', chartHeight);
    xAxis.setAttribute('x2', chartWidth);
    xAxis.setAttribute('y2', chartHeight);
    xAxis.setAttribute('stroke', 'currentColor');
    xAxis.setAttribute('class', 'stroke-muted-foreground');
    g.appendChild(xAxis);

    svg.appendChild(g);
  }, [data, width, height, title]);

  return (
    <div className="w-full">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible" />
    </div>
  );
};

// Tornado Chart Component
export const TornadoChart = ({ data, width = 500, height = 400, title = "Sensitivity Analysis" }) => {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const svg = svgRef.current;
    const margin = { top: 40, right: 80, bottom: 30, left: 120 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Clear existing content
    svg.innerHTML = '';

    // Sort data by total range (high to low impact)
    const sortedData = [...data].sort((a, b) => b.totalRange - a.totalRange);
    
    const maxImpact = Math.max(...sortedData.map(d => Math.max(Math.abs(d.lowImpact), Math.abs(d.highImpact))));
    const barHeight = chartHeight / sortedData.length * 0.7;
    const barSpacing = chartHeight / sortedData.length;

    // Create SVG elements
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${margin.left},${margin.top})`);

    // Add title
    const titleElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    titleElement.setAttribute('x', chartWidth / 2);
    titleElement.setAttribute('y', -10);
    titleElement.setAttribute('text-anchor', 'middle');
    titleElement.setAttribute('class', 'text-lg font-semibold fill-current');
    titleElement.textContent = title;
    g.appendChild(titleElement);

    // Center line
    const centerLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    centerLine.setAttribute('x1', chartWidth / 2);
    centerLine.setAttribute('y1', 0);
    centerLine.setAttribute('x2', chartWidth / 2);
    centerLine.setAttribute('y2', chartHeight);
    centerLine.setAttribute('stroke', 'currentColor');
    centerLine.setAttribute('class', 'stroke-muted-foreground');
    g.appendChild(centerLine);

    // Add bars
    sortedData.forEach((item, index) => {
      const y = index * barSpacing + (barSpacing - barHeight) / 2;
      const centerX = chartWidth / 2;
      
      // Negative impact bar (left side)
      const negWidth = (Math.abs(item.lowImpact) / maxImpact) * (chartWidth / 2);
      const negRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      negRect.setAttribute('x', centerX - negWidth);
      negRect.setAttribute('y', y);
      negRect.setAttribute('width', negWidth);
      negRect.setAttribute('height', barHeight);
      negRect.setAttribute('class', 'fill-red-400 stroke-red-500');
      negRect.setAttribute('stroke-width', '1');
      g.appendChild(negRect);

      // Positive impact bar (right side)
      const posWidth = (Math.abs(item.highImpact) / maxImpact) * (chartWidth / 2);
      const posRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      posRect.setAttribute('x', centerX);
      posRect.setAttribute('y', y);
      posRect.setAttribute('width', posWidth);
      posRect.setAttribute('height', barHeight);
      posRect.setAttribute('class', 'fill-green-400 stroke-green-500');
      posRect.setAttribute('stroke-width', '1');
      g.appendChild(posRect);

      // Variable label
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', -10);
      label.setAttribute('y', y + barHeight / 2 + 4);
      label.setAttribute('text-anchor', 'end');
      label.setAttribute('class', 'text-sm fill-current');
      label.textContent = item.variable.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      g.appendChild(label);

      // Impact values
      const negLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      negLabel.setAttribute('x', centerX - negWidth - 5);
      negLabel.setAttribute('y', y + barHeight / 2 + 4);
      negLabel.setAttribute('text-anchor', 'end');
      negLabel.setAttribute('class', 'text-xs fill-red-600');
      negLabel.textContent = `${item.lowImpact.toFixed(1)}%`;
      g.appendChild(negLabel);

      const posLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      posLabel.setAttribute('x', centerX + posWidth + 5);
      posLabel.setAttribute('y', y + barHeight / 2 + 4);
      posLabel.setAttribute('text-anchor', 'start');
      posLabel.setAttribute('class', 'text-xs fill-green-600');
      posLabel.textContent = `+${item.highImpact.toFixed(1)}%`;
      g.appendChild(posLabel);
    });

    svg.appendChild(g);
  }, [data, width, height, title]);

  return (
    <div className="w-full">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible" />
    </div>
  );
};

// Distribution Histogram Component
export const DistributionHistogram = ({ data, width = 600, height = 300, title = "Monte Carlo Distribution" }) => {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const svg = svgRef.current;
    const margin = { top: 40, right: 30, bottom: 60, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Clear existing content
    svg.innerHTML = '';

    const maxFrequency = Math.max(...data.map(d => d.frequency));
    const barWidth = chartWidth / data.length;

    // Create SVG elements
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${margin.left},${margin.top})`);

    // Add title
    const titleElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    titleElement.setAttribute('x', chartWidth / 2);
    titleElement.setAttribute('y', -10);
    titleElement.setAttribute('text-anchor', 'middle');
    titleElement.setAttribute('class', 'text-lg font-semibold fill-current');
    titleElement.textContent = title;
    g.appendChild(titleElement);

    // Add bars
    data.forEach((bin, index) => {
      const x = index * barWidth;
      const barHeight = (bin.frequency / maxFrequency) * chartHeight;
      const y = chartHeight - barHeight;

      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', barWidth - 1);
      rect.setAttribute('height', barHeight);
      rect.setAttribute('class', 'fill-blue-400 stroke-blue-500');
      rect.setAttribute('stroke-width', '0.5');
      g.appendChild(rect);
    });

    // Y-axis
    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', 0);
    yAxis.setAttribute('y1', 0);
    yAxis.setAttribute('x2', 0);
    yAxis.setAttribute('y2', chartHeight);
    yAxis.setAttribute('stroke', 'currentColor');
    yAxis.setAttribute('class', 'stroke-muted-foreground');
    g.appendChild(yAxis);

    // X-axis
    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', 0);
    xAxis.setAttribute('y1', chartHeight);
    xAxis.setAttribute('x2', chartWidth);
    xAxis.setAttribute('y2', chartHeight);
    xAxis.setAttribute('stroke', 'currentColor');
    xAxis.setAttribute('class', 'stroke-muted-foreground');
    g.appendChild(xAxis);

    // Axis labels
    const yLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    yLabel.setAttribute('x', -40);
    yLabel.setAttribute('y', chartHeight / 2);
    yLabel.setAttribute('text-anchor', 'middle');
    yLabel.setAttribute('transform', `rotate(-90, -40, ${chartHeight / 2})`);
    yLabel.setAttribute('class', 'text-sm fill-current');
    yLabel.textContent = 'Frequency';
    g.appendChild(yLabel);

    const xLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    xLabel.setAttribute('x', chartWidth / 2);
    xLabel.setAttribute('y', chartHeight + 40);
    xLabel.setAttribute('text-anchor', 'middle');
    xLabel.setAttribute('class', 'text-sm fill-current');
    xLabel.textContent = 'Enterprise Value ($M)';
    g.appendChild(xLabel);

    svg.appendChild(g);
  }, [data, width, height, title]);

  return (
    <div className="w-full">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible" />
    </div>
  );
};

// Risk-Return Scatter Plot
export const RiskReturnScatter = ({ data, width = 500, height = 400, title = "Risk-Return Analysis" }) => {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || !svgRef.current) return;

    const svg = svgRef.current;
    const margin = { top: 40, right: 30, bottom: 60, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Clear existing content
    svg.innerHTML = '';

    const maxRisk = Math.max(...data.map(d => d.risk));
    const maxReturn = Math.max(...data.map(d => d.return));
    const minReturn = Math.min(...data.map(d => d.return));

    // Create SVG elements
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('transform', `translate(${margin.left},${margin.top})`);

    // Add title
    const titleElement = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    titleElement.setAttribute('x', chartWidth / 2);
    titleElement.setAttribute('y', -10);
    titleElement.setAttribute('text-anchor', 'middle');
    titleElement.setAttribute('class', 'text-lg font-semibold fill-current');
    titleElement.textContent = title;
    g.appendChild(titleElement);

    // Add points
    data.forEach((point, index) => {
      const x = (point.risk / maxRisk) * chartWidth;
      const y = chartHeight - ((point.return - minReturn) / (maxReturn - minReturn)) * chartHeight;

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', 4);
      circle.setAttribute('class', `fill-${point.color || 'blue'}-500 stroke-${point.color || 'blue'}-700`);
      circle.setAttribute('stroke-width', '2');
      g.appendChild(circle);

      // Label
      if (point.label) {
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', x + 6);
        label.setAttribute('y', y - 6);
        label.setAttribute('class', 'text-xs fill-current');
        label.textContent = point.label;
        g.appendChild(label);
      }
    });

    // Axes
    const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    yAxis.setAttribute('x1', 0);
    yAxis.setAttribute('y1', 0);
    yAxis.setAttribute('x2', 0);
    yAxis.setAttribute('y2', chartHeight);
    yAxis.setAttribute('stroke', 'currentColor');
    yAxis.setAttribute('class', 'stroke-muted-foreground');
    g.appendChild(yAxis);

    const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    xAxis.setAttribute('x1', 0);
    xAxis.setAttribute('y1', chartHeight);
    xAxis.setAttribute('x2', chartWidth);
    xAxis.setAttribute('y2', chartHeight);
    xAxis.setAttribute('stroke', 'currentColor');
    xAxis.setAttribute('class', 'stroke-muted-foreground');
    g.appendChild(xAxis);

    svg.appendChild(g);
  }, [data, width, height, title]);

  return (
    <div className="w-full">
      <svg ref={svgRef} width={width} height={height} className="overflow-visible" />
    </div>
  );
};

const AdvancedChartsExports = { WaterfallChart, TornadoChart, DistributionHistogram, RiskReturnScatter };
export default AdvancedChartsExports;