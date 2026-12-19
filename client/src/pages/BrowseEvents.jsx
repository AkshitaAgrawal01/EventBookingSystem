import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { getEvents } from "../api/eventService";
import { CATEGORIES } from "../utils/categories";
import { CITIES } from "../utils/cities";
import EventCard from "../components/EventCard";

const PAGE_SIZE = 9;

function BrowseEvents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";
  const city = searchParams.get("city") || "";
  const sort = searchParams.get("sort") || "date";
  const available = searchParams.get("available") === "true";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [result, setResult] = useState({ key: "", data: null, error: "" });

  // Changing a filter puts the URL back on page 1
  const updateParam = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          if ((prev.get(key) || "") === value) return prev;
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          if (key !== "page") next.delete("page");
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // Typing waits for a 400ms pause before it changes the URL
  useEffect(() => {
    const timer = setTimeout(() => updateParam("search", searchInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchInput, updateParam]);

  const requestKey = [search, category, city, sort, available, page].join("|");

  useEffect(() => {
    let cancelled = false;

    const params = { page, limit: PAGE_SIZE };
    if (search) params.search = search;
    if (category) params.category = category;
    if (city) params.city = city;
    if (sort !== "date") params.sort = sort;
    if (available) params.available = "true";

    getEvents(params)
      .then((data) => {
        if (!cancelled) setResult({ key: requestKey, data, error: "" });
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            data: null,
            error: err.response?.data?.message || "Could not load events",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, search, category, city, sort, available, page]);

  // Still waiting for the answer to the current filters
  const loading = result.key !== requestKey;
  const error = loading ? "" : result.error;
  const events = result.data?.events ?? [];
  const total = result.data?.total ?? 0;
  const pages = result.data?.pages ?? 1;

  const hasFilters = Boolean(search || category || city || available || sort !== "date");

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({}, { replace: true });
  };

  const goToPage = (nextPage) => {
    updateParam("page", nextPage > 1 ? String(nextPage) : "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <h1>Events</h1>
      <p className="muted">Find something to go to, then pick your tickets.</p>

      <div className="filters">
        <div className="filters-row">
          <input
            type="search"
            className="search"
            placeholder="Search by title or venue"
            aria-label="Search events"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <select
            aria-label="Filter by city"
            value={city}
            onChange={(e) => updateParam("city", e.target.value)}
          >
            <option value="">All cities</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Sort events"
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value === "date" ? "" : e.target.value)}
          >
            <option value="date">Soonest first</option>
            <option value="newest">Recently added</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
          <label className="check">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => updateParam("available", e.target.checked ? "true" : "")}
            />
            Tickets available
          </label>
        </div>

        <div className="chips">
          <button
            type="button"
            className="chip"
            aria-pressed={!category}
            onClick={() => updateParam("category", "")}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              aria-pressed={category === c}
              onClick={() => updateParam("category", c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {loading && events.length === 0 && <p>Loading events...</p>}

      {!loading && !error && events.length === 0 && (
        <div className="note">
          {page > 1 ? (
            <>
              <p>There are no events on this page.</p>
              <button type="button" onClick={() => goToPage(1)}>Go to the first page</button>
            </>
          ) : (
            <>
              <p>{hasFilters ? "No events match these filters." : "No upcoming events yet."}</p>
              {hasFilters && <button type="button" onClick={clearFilters}>Clear filters</button>}
            </>
          )}
        </div>
      )}

      {events.length > 0 && (
        <>
          <p className="muted" aria-live="polite">
            {loading ? "Updating..." : `${total} ${total === 1 ? "event" : "events"}`}
          </p>
          <div className={`grid ${loading ? "is-loading" : ""}`}>
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        </>
      )}

      {pages > 1 && events.length > 0 && (
        <nav className="pagination" aria-label="Pages">
          <button type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
            Previous
          </button>
          <span className="muted">Page {page} of {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => goToPage(page + 1)}>
            Next
          </button>
        </nav>
      )}
    </div>
  );
}

export default BrowseEvents;