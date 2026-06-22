# Demo Graph

Минимальный React/Vite график, повторяющий CleanShot GIF: 4 time-series рисуются как `area`, `spline`, `line` и `bar`, при hover показывается tooltip со значениями всех рядов.

## Запуск

```bash
npm install
npm run dev
```

Открой URL, который покажет Vite. Обычно это `http://localhost:5173`.

Production build:

```bash
npm run build
```

## Инициализация четырьмя последовательностями

```tsx
import { DemoChart, type TimeSeriesPoint } from './DemoChart';

const area: TimeSeriesPoint[] = [
  { date: '10.06.2026', value: 2.04 },
  { date: '11.06.2026', value: 25.85 },
];

const spline: TimeSeriesPoint[] = [
  { date: '10.06.2026', value: 610.78 },
  { date: '11.06.2026', value: 180.5 },
];

const line: TimeSeriesPoint[] = [
  { date: '10.06.2026', value: 3 },
  { date: '11.06.2026', value: 30 },
];

const bar: TimeSeriesPoint[] = [
  { date: '10.06.2026', value: 0.68 },
  { date: '11.06.2026', value: 0.86 },
];

<DemoChart area={area} spline={spline} line={line} bar={bar} />;
```

Все четыре массива должны идти в одном порядке по датам. Значения каждого ряда нормализуются отдельно, как на референсе: у `Cost`, `CPA`, `ROI confirmed` и `Conversions` разные шкалы, но общая ось времени.

## Что сделано

SVG без chart library: меньше зависимостей и проще точно повторить hover, tooltip и стили.
