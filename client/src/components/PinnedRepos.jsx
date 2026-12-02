
import { useEffect, useState } from 'react';
import {
  FiStar,
  FiGitBranch,
  FiExternalLink,
} from 'react-icons/fi';
import Reveal from './Reveal';
import api from '../utils/api';

function getArray(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.repos)) return response.repos;
  if (Array.isArray(response?.results)) return response.results;
  return [];
}

export default function PinnedRepos() {
  const [repos, setRepos] = useState([]);
  const [label, setLabel] = useState('Pinned Repositories');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function fetchRepos() {
      try {
        const pinnedResponse = await api.get('/github/pinned');
        let repositories = getArray(pinnedResponse.data);

        if (repositories.length > 0) {
          if (mounted) {
            setRepos(repositories);
            setLabel('Pinned Repositories');
          }
          return;
        }

        const reposResponse = await api.get('/github/repos');
        repositories = getArray(reposResponse.data);

        if (mounted) {
          setRepos(repositories);
          setLabel('Top Repositories');
        }
      } catch (error) {
        console.error('GitHub repositories error:', error);

        if (mounted) {
          setRepos([]);
        }
      } finally {
        if (mounted) {
          setLoaded(true);
        }
      }
    }

    fetchRepos();

    return () => {
      mounted = false;
    };
  }, []);

  if (!loaded || repos.length === 0) return null;

  return (
    <div>
      <h3 className="font-display font-semibold text-lg mb-4">
        {label}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {repos.map((repo, index) => {
          const repoName = repo?.name || 'Untitled Repository';
          const repoUrl =
            repo?.htmlUrl ||
            repo?.html_url ||
            repo?.url ||
            '#';

          const stars =
            repo?.stars ??
            repo?.stargazers_count ??
            0;

          const forks =
            repo?.forks ??
            repo?.forks_count ??
            0;

          return (
            <Reveal
              key={repo?.id || repoName}
              direction="up"
              delay={index * 0.05}
            >
              <div className="h-full rounded-2xl border border-border bg-card p-5 hover:border-secondary/50 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="font-semibold truncate">
                      {repoName}
                    </h4>

                    <p className="text-sm text-muted mt-2 line-clamp-2">
                      {repo?.description || 'No description available.'}
                    </p>
                  </div>

                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`View ${repoName} on GitHub`}
                    className="text-muted hover:text-secondary transition-colors shrink-0"
                  >
                    <FiExternalLink size={18} />
                  </a>
                </div>

                <div className="flex items-center flex-wrap gap-4 mt-5 text-xs text-muted">
                  {repo?.language && (
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-secondary" />
                      {repo.language}
                    </span>
                  )}

                  <span className="flex items-center gap-1">
                    <FiStar size={13} />
                    {stars}
                  </span>

                  <span className="flex items-center gap-1">
                    <FiGitBranch size={13} />
                    {forks}
                  </span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
