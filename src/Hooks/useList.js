import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import api from "../Api/axios";

const readPath = (row, path) => path.split(".").reduce((v, k) => v?.[k], row);

const contains = (value, term) => {
  if (value === null || value === undefined) return false;
  if (typeof value === "object") {
    return Object.values(value).some((v) => contains(v, term));
  }
  return String(value).toLowerCase().includes(term);
};

const toArray = (body, key) => {
  if (Array.isArray(body)) return body;
  const found = body?.[key] ?? body?.data;
  if (Array.isArray(found)) return found;
  return Array.isArray(found?.data) ? found.data : [];
};

/**
 * Loads a dashboard list and sends search / status / sort_by / sort_dir to the API.
 *
 * sort        "column:asc" | "column:desc" | ""
 * field       value of the "Filter" dropdown (narrows results to one column)
 * localSearch true for endpoints that do not filter on the server yet
 * serverFields columns the backend searches; choosing another column in the
 *             Filter dropdown searches that column in the browser instead
 * sortValue   (row, column) => value, for nested columns
 */
export default function useList(
  endpoint,
  key,
  {
    search = "",
    sort = "",
    status = "",
    field = "",
    localSearch = false,
    serverFields,
    sortValue,
    transform,
  } = {},
) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [term, setTerm] = useState(search.trim());
  const [version, setVersion] = useState(0);
  const latest = useRef(0);

  // wait for the user to stop typing before calling the API
  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const column = field && field !== "Filter" ? field : "";
  const sendSearch = !column || !serverFields || serverFields.includes(column);
  const apiSearch = sendSearch ? term : "";
  const [sortBy, sortDir] = sort ? sort.split(":") : ["", ""];

  useEffect(() => {
    const request = ++latest.current;
    const params = {};
    if (apiSearch) params.search = apiSearch;
    if (status) params.status = status;
    if (sortBy) {
      params.sort_by = sortBy;
      params.sort_dir = sortDir;
    }
    api
      .get(endpoint, { params })
      .then((res) => {
        if (request !== latest.current) return; // a newer request is on its way
        setData(transform ? transform(res.data) : toArray(res.data, key));
        setError(null);
      })
      .catch((err) => {
        if (request === latest.current) setError(err);
      })
      .finally(() => {
        if (request === latest.current) setLoading(false);
      });
  }, [endpoint, key, apiSearch, status, sortBy, sortDir, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  const rows = useMemo(() => {
    let result = data;
    const needle = search.trim().toLowerCase();
    if (needle && column) {
      result = result.filter((row) => contains(readPath(row, column), needle));
    } else if (needle && localSearch) {
      result = result.filter((row) => contains(row, needle));
    }
    if (!sortBy) return result;
    // also order in the browser, so columns the API ignores still sort
    const get = sortValue || readPath;
    const direction = sortDir === "asc" ? 1 : -1;
    return [...result].sort((a, b) => {
      const x = get(a, sortBy);
      const y = get(b, sortBy);
      const xEmpty = x === null || x === undefined || x === "";
      const yEmpty = y === null || y === undefined || y === "";
      if (xEmpty || yEmpty) return xEmpty - yEmpty; // blanks last
      return (
        direction *
        String(x).localeCompare(String(y), undefined, { numeric: true })
      );
    });
  }, [data, search, column, localSearch, sortBy, sortDir]);

  // `loading` is only true for the first load, so typing never unmounts the page
  return { rows, data, loading, error: data.length ? null : error, reload };
}
