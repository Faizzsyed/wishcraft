import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  HiClipboardCopy,
  HiExternalLink,
  HiLogout,
  HiRefresh,
  HiSearch,
} from 'react-icons/hi';
import { ADMIN_PAGE_SIZE, fetchLettersPage, signOutAdmin } from '../../services/adminService';
import './Admin.css';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'birthday', label: 'Birthday' },
  { id: 'friendship', label: 'Friendship' },
  { id: 'love', label: 'Love' },
  { id: 'apology', label: 'Apology' },
  { id: 'anniversary', label: 'Anniversary' },
  { id: 'graduation', label: 'Graduation' },
  { id: 'thankyou', label: 'Thank You' },
  { id: 'congratulations', label: 'Congratulations' },
];

const normalizeText = (value, fallback = 'Not available') => {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed || fallback;
};

const getTemplateType = (letter) => normalizeText(letter.templateType || letter.theme, 'Unknown').toLowerCase();
const getDesignStyle = (letter) => normalizeText(letter.designStyle, 'classic');
const getGreetingOrName = (letter) => normalizeText(letter.greeting || letter.lovedOneName || letter.petName);
const getSenderName = (letter) => normalizeText(letter.senderName);

const toDate = (value) => {
  if (!value) return null;
  if (typeof value.toDate === 'function') return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === 'string' || typeof value === 'number') {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
};

const formatDate = (value) => {
  const date = toDate(value);
  if (!date) return 'Not available';

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

const getPhotoCount = (letter) => {
  if (Array.isArray(letter.images)) return letter.images.length;
  if (Array.isArray(letter.photos)) return letter.photos.length;
  return 0;
};

const getMusicSource = (letter) => normalizeText(letter.musicSource, 'None');
const publicLetterUrl = (id) => `${window.location.origin}/view/${id}`;

const LetterActions = ({ letterId, onCopy }) => (
  <div className="admin-letter-actions">
    <button type="button" className="admin-icon-btn" onClick={() => onCopy(letterId)} aria-label={`Copy public link for ${letterId}`}>
      <HiClipboardCopy />
      <span>Copy</span>
    </button>
    <a className="admin-icon-btn" href={publicLetterUrl(letterId)} target="_blank" rel="noreferrer" aria-label={`Open receiver page for ${letterId}`}>
      <HiExternalLink />
      <span>Open</span>
    </a>
  </div>
);

const LoadingSkeleton = () => (
  <div className="admin-skeleton-list" aria-hidden="true">
    {Array.from({ length: 5 }).map((_, index) => (
      <div className="admin-skeleton-row" key={index} />
    ))}
  </div>
);

const AdminDashboard = ({ adminUser }) => {
  const navigate = useNavigate();
  const [letters, setLetters] = useState([]);
  const [pageCursor, setPageCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [queryText, setQueryText] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const loadLetters = useCallback(async ({ reset = false } = {}) => {
    setError('');
    if (reset) {
      setIsLoading(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
      const page = await fetchLettersPage({ cursor: reset ? null : pageCursor, pageSize: ADMIN_PAGE_SIZE });
      setLetters((currentLetters) => (reset ? page.letters : [...currentLetters, ...page.letters]));
      setPageCursor(page.cursor);
      setHasMore(page.hasMore);
    } catch (loadError) {
      console.error('Admin letters fetch failed:', loadError);
      setError('Unable to load letters. Check your admin permissions and Firestore rules.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [pageCursor]);

  useEffect(() => {
    loadLetters({ reset: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const summary = useMemo(() => {
    const counts = letters.reduce((accumulator, letter) => {
      const templateType = getTemplateType(letter);
      accumulator.total += 1;
      if (templateType === 'birthday') accumulator.birthday += 1;
      else if (templateType === 'friendship') accumulator.friendship += 1;
      else if (templateType === 'love') accumulator.love += 1;
      else accumulator.other += 1;
      return accumulator;
    }, { total: 0, birthday: 0, friendship: 0, love: 0, other: 0 });

    return [
      ['Total loaded letters', counts.total],
      ['Birthday letters', counts.birthday],
      ['Friendship letters', counts.friendship],
      ['Love letters', counts.love],
      ['Other occasions', counts.other],
    ];
  }, [letters]);

  const filteredLetters = useMemo(() => {
    const searchValue = queryText.trim().toLowerCase();

    return letters.filter((letter) => {
      const templateType = getTemplateType(letter);
      const matchesFilter = activeFilter === 'all' || templateType === activeFilter;
      if (!matchesFilter) return false;

      if (!searchValue) return true;

      const searchableText = [
        letter.id,
        templateType,
        getGreetingOrName(letter),
        letter.lovedOneName,
        letter.petName,
      ].join(' ').toLowerCase();

      return searchableText.includes(searchValue);
    });
  }, [activeFilter, letters, queryText]);

  const handleCopy = async (letterId) => {
    const link = publicLetterUrl(letterId);
    try {
      await navigator.clipboard.writeText(link);
      setCopyStatus(`Copied link for ${letterId}`);
    } catch {
      setCopyStatus(link);
    }
  };

  const handleRefresh = () => {
    setPageCursor(null);
    setHasMore(false);
    loadLetters({ reset: true });
  };

  const handleSignOut = async () => {
    await signOutAdmin();
    navigate('/admin/login', { replace: true });
  };

  return (
    <main className="admin-shell admin-dashboard-shell">
      <header className="admin-dashboard-header">
        <div>
          <p className="admin-eyebrow">Secure Dashboard</p>
          <h1>WishCraft Admin</h1>
          <p>Signed in as {adminUser?.email || 'Admin'}</p>
        </div>
        <div className="admin-header-actions">
          <button type="button" className="admin-btn admin-btn--ghost" onClick={handleRefresh} disabled={isLoading}>
            <HiRefresh />
            Refresh
          </button>
          <button type="button" className="admin-btn admin-btn--primary" onClick={handleSignOut}>
            <HiLogout />
            Sign Out
          </button>
        </div>
      </header>

      <section className="admin-summary-grid" aria-label="Letter summary">
        {summary.map(([label, value]) => (
          <article className="admin-summary-card glass-panel" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <section className="admin-panel glass-panel" aria-labelledby="letters-heading">
        <div className="admin-panel-header">
          <div>
            <p className="admin-eyebrow">Letters</p>
            <h2 id="letters-heading">Saved Firestore Letters</h2>
          </div>
          <Link to="/" className="admin-link-button">Home</Link>
        </div>

        <div className="admin-toolbar">
          <label className="admin-search-field">
            <HiSearch aria-hidden="true" />
            <span className="sr-only">Search letters</span>
            <input
              type="search"
              value={queryText}
              onChange={(event) => setQueryText(event.target.value)}
              placeholder="Search ID, template, greeting or name"
            />
          </label>

          <div className="admin-filter-group" aria-label="Filter letters by occasion">
            {filters.map((filter) => (
              <button
                type="button"
                key={filter.id}
                className={`admin-filter-chip ${activeFilter === filter.id ? 'active' : ''}`}
                onClick={() => setActiveFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {copyStatus && <p className="admin-copy-status" role="status">{copyStatus}</p>}
        {error && <p className="admin-form-message admin-form-message--error" role="alert">{error}</p>}

        {isLoading ? (
          <LoadingSkeleton />
        ) : filteredLetters.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No letters found</h3>
            <p>Try changing the search or filter. Newly generated letters will appear here after saving.</p>
          </div>
        ) : (
          <>
            <div className="admin-table-wrap">
              <table className="admin-letter-table">
                <thead>
                  <tr>
                    <th>Document ID</th>
                    <th>Template</th>
                    <th>Design</th>
                    <th>Greeting / Name</th>
                    <th>Sender</th>
                    <th>Created</th>
                    <th>Updated</th>
                    <th>Photos</th>
                    <th>Music</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLetters.map((letter) => (
                    <tr key={letter.id}>
                      <td><code>{letter.id}</code></td>
                      <td>{getTemplateType(letter)}</td>
                      <td>{getDesignStyle(letter)}</td>
                      <td>{getGreetingOrName(letter)}</td>
                      <td>{getSenderName(letter)}</td>
                      <td>{formatDate(letter.createdAt)}</td>
                      <td>{formatDate(letter.updatedAt)}</td>
                      <td>{getPhotoCount(letter)}</td>
                      <td>{getMusicSource(letter)}</td>
                      <td><LetterActions letterId={letter.id} onCopy={handleCopy} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-mobile-list" aria-label="Saved letters">
              {filteredLetters.map((letter) => (
                <article className="admin-letter-card" key={letter.id}>
                  <div className="admin-letter-card__top">
                    <div>
                      <span>{getTemplateType(letter)}</span>
                      <h3>{getGreetingOrName(letter)}</h3>
                    </div>
                    <LetterActions letterId={letter.id} onCopy={handleCopy} />
                  </div>
                  <dl>
                    <div><dt>Document ID</dt><dd><code>{letter.id}</code></dd></div>
                    <div><dt>Design</dt><dd>{getDesignStyle(letter)}</dd></div>
                    <div><dt>Sender</dt><dd>{getSenderName(letter)}</dd></div>
                    <div><dt>Created</dt><dd>{formatDate(letter.createdAt)}</dd></div>
                    <div><dt>Updated</dt><dd>{formatDate(letter.updatedAt)}</dd></div>
                    <div><dt>Photos</dt><dd>{getPhotoCount(letter)}</dd></div>
                    <div><dt>Music</dt><dd>{getMusicSource(letter)}</dd></div>
                  </dl>
                </article>
              ))}
            </div>
          </>
        )}

        {hasMore && !isLoading && (
          <div className="admin-load-more">
            <button type="button" className="admin-btn admin-btn--ghost" onClick={() => loadLetters()} disabled={isLoadingMore}>
              {isLoadingMore ? 'Loading...' : 'Load More'}
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default AdminDashboard;
