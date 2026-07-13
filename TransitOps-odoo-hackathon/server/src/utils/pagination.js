/**
 * utils/pagination.js
 * Pagination helpers for list queries.
 */

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

/**
 * Parse and normalize pagination query parameters.
 * @param {object} query - Express req.query
 * @returns {{ page: number, limit: number, offset: number }}
 */
export const parsePagination = (query = {}) => {
  let page = parseInt(query.page, 10) || DEFAULT_PAGE;
  let limit = parseInt(query.limit, 10) || DEFAULT_LIMIT;

  if (page < 1) { page = DEFAULT_PAGE; }
  if (limit < 1) { limit = DEFAULT_LIMIT; }
  if (limit > MAX_LIMIT) { limit = MAX_LIMIT; }

  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

/**
 * Parse sort parameters from query string.
 * @param {object} query - Express req.query
 * @param {string[]} allowedColumns - Whitelist of sortable columns
 * @param {string} defaultColumn - Default sort column
 * @returns {{ sortBy: string, sortOrder: string }}
 */
export const parseSort = (query = {}, allowedColumns = [], defaultColumn = 'created_at') => {
  const sortOrder = query.sortOrder?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  const sortBy = allowedColumns.includes(query.sortBy) ? query.sortBy : defaultColumn;
  return { sortBy, sortOrder };
};

/**
 * Build WHERE clause and params from filters.
 * Prevents SQL injection by using parameterized placeholders.
 * @param {object} filters - Key/value pairs
 * @param {object} columnMap - Maps filter key → actual column name
 * @returns {{ whereClause: string, params: Array }}
 */
export const buildWhereClause = (filters = {}, columnMap = {}) => {
  const conditions = ['deleted_at IS NULL'];
  const params = [];

  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') { continue; }

    const column = columnMap[key] || key;

    if (typeof value === 'string' && value.includes('%')) {
      conditions.push(`${column} LIKE ?`);
      params.push(value);
    } else {
      conditions.push(`${column} = ?`);
      params.push(value);
    }
  }

  return {
    whereClause: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
    params,
  };
};

export default { parsePagination, parseSort, buildWhereClause };
