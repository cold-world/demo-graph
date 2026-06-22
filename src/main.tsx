import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DemoChart, type TimeSeriesPoint } from './DemoChart';
import './styles.css';

const dates = ['10.06.2026', '11.06.2026', '12.06.2026', '13.06.2026', '14.06.2026'];
const series = (values: number[]): TimeSeriesPoint[] => dates.map((date, i) => ({ date, value: values[i] }));

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="page">
      <aside className="fake-axis" aria-hidden="true">
        <strong>Tdy</strong>
        <span>0%</span>
        <span>$0</span>
        <span>$0</span>
        <span>0</span>
        <span>0</span>
        <span>−</span>
      </aside>

      <DemoChart
        area={series([2.04, 25.85, 44.36, 56.2, 63.75])}
        spline={series([610.78, 180.5, 161.47, 92.3, 357.25])}
        line={series([3, 30, 36, 68, 90])}
        bar={series([0.68, 0.86, 1.23, 0.92, 0.71])}
      />

      <button className="tool" aria-label="Chart controls">✎⌄</button>
    </main>
  </StrictMode>,
);
