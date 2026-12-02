
import { useEffect, useState } from 'react';
import {
  FiGitCommit,
  FiGitPullRequest,
  FiStar,
  FiGitBranch,
  FiPlusCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import Reveal from './Reveal';
import api from '../utils/api';

const ICONS = {
  PushEvent: FiGitCommit,
  CreateEvent: FiPlusCircle,
  PullRequestEvent: FiGitPullRequest,
  IssuesEvent: FiAlertCircle,
  WatchEvent: FiStar,
  ForkEvent: FiGitBranch,
  PublicEvent: FiGitBranch,
};

function getArray(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.activity)) return response.activity;
  if (Array.isArray(response?.results)) return response.results;
  return [];
}

function timeAgo(dateStr) {
  if (!dateStr) return '';

  const date = new Date(dateStr);

  if (Number.isNaN(date.getTime())) return '';

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];

  for (const [name, secs] of units) {
    const value = Math.floor(seconds / secs);

    if (value >= 1) {
      return `${value} ${name}${value > 1 ? 's' : ''} ago`;
    }
  }

  return 'just now';
}

export default function RecentActivity() {
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    let mounted = true;

    api
      .get('/github/activity')
      .then((res) => {
        const items = getArray(res.data);

        if (mounted) {
          setActivity(items);
        }
      })
      .catch((err) => {
        console.error('GitHub activity error:', err);

        if (mounted) {
          setActivity([]);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (activity.length === 0) return null;

  return (
    <div>
      <h3 className="font-display font-semibold text-lg mb-4">
        Latest Activity
      </h3>

      <div className="rounded-2xl border border-border bg-card divide-y divide-border">
        {activity.map((item, index) => {
          const Icon = ICONS[item?.type] || FiGitCommit;

          return (
            <Reveal
              key={item?.id || index}
              direction="up"
              delay={index * 0.05}
              className="flex items-center gap-3 p-4"
            >
              <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
                <Icon className="text-secondary" size={18} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm truncate">
                  {item?.description || item?.type || 'GitHub activity'}
                </p>

                <p className="text-xs text-muted mt-1">
                  {item?.repo?.name || item?.repo || item?.repository || ''}
                </p>
              </div>

              <span className="text-xs text-muted whitespace-nowrap">
                {timeAgo(item?.createdAt || item?.created_at)}
              </span>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
