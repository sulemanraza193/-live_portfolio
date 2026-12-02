
import { useEffect, useState } from 'react';
import Reveal from './Reveal';
import api from '../utils/api';

const LEVEL_COLORS = [
  'var(--color-border)',
  'color-mix(in srgb, var(--color-primary) 35%, var(--color-border))',
  'color-mix(in srgb, var(--color-primary) 60%, var(--color-secondary))',
  'color-mix(in srgb, var(--color-primary) 30%, var(--color-secondary))',
  'var(--color-secondary)',
];

function getContributionData(response) {
  if (Array.isArray(response?.contributions)) {
    return response;
  }

  if (Array.isArray(response?.data?.contributions)) {
    return response.data;
  }

  if (Array.isArray(response?.data)) {
    return {
      contributions: response.data,
      total: response.total || 0,
    };
  }

  return {
    contributions: [],
    total: 0,
  };
}

function buildWeeks(days) {
  if (!Array.isArray(days) || days.length === 0) {
    return [];
  }

  const firstDayOfWeek = new Date(days[0].date).getDay();

  const padded = [
    ...Array(firstDayOfWeek).fill(null),
    ...days,
  ];

  const weeks = [];

  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }

  return weeks;
}

export default function ContributionHeatmap() {
  const [data, setData] = useState({
    contributions: [],
    total: 0,
  });

  useEffect(() => {
    let mounted = true;

    api
      .get('/github/contributions')
      .then((res) => {
        const result = getContributionData(res.data);

        if (mounted) {
          setData(result);
        }
      })
      .catch((error) => {
        console.error('GitHub contributions error:', error);

        if (mounted) {
          setData({
            contributions: [],
            total: 0,
          });
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const contributions = data.contributions;

  if (!Array.isArray(contributions) || contributions.length === 0) {
    return null;
  }

  const weeks = buildWeeks(contributions);

  return (
    <Reveal>
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-display font-semibold">
            Contribution Activity
          </h3>

          <span className="text-xs text-muted">
            {data.total || 0} contributions in the last year
          </span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div
            className="inline-grid grid-flow-col gap-[3px]"
            style={{
              gridTemplateRows: 'repeat(7, 11px)',
            }}
          >
            {weeks.map((week, weekIndex) =>
              week.map((day, dayIndex) => {
                const level = Math.min(
                  4,
                  Math.max(0, Number(day?.level) || 0)
                );

                return (
                  <div
                    key={`${weekIndex}-${dayIndex}`}
                    title={
                      day
                        ? `${day.date}: ${day.count || 0} contributions`
                        : ''
                    }
                    className="w-[11px] h-[11px] rounded-[2px]"
                    style={{
                      backgroundColor: day
                        ? LEVEL_COLORS[level]
                        : 'transparent',
                    }}
                  />
                );
              })
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 mt-3 text-[11px] text-muted">
          Less

          {LEVEL_COLORS.map((color, index) => (
            <span
              key={index}
              className="w-[10px] h-[10px] rounded-[2px]"
              style={{ backgroundColor: color }}
            />
          ))}

          More
        </div>
      </div>
    </Reveal>
  );
}
