// MOCKED — in-memory PostgreSQL-compatible store when DATABASE_URL is unavailable
function normalizeSql(sql) {
  return sql.replace(/\s+/g, ' ').trim();
}

function matchLike(value, pattern) {
  const needle = String(pattern || '')
    .replace(/^%|%$/g, '')
    .toLowerCase();
  if (!needle) return true;
  return String(value || '').toLowerCase().includes(needle);
}

export function createMockDatabase() {
  const tables = {
    admin_users: [],
    website_settings: [],
    sections: [],
    trainers: [],
    testimonials: [],
    learning_schedule: [],
    faqs: [],
    community_items: [],
    media_library: [],
    leads: [],
  };

  let nextAdminId = 1;

  function sortRows(rows, orderClause) {
    if (!orderClause) return [...rows];
    const parts = orderClause.split(',').map((p) => p.trim());
    return [...rows].sort((a, b) => {
      for (const part of parts) {
        const [col, dirRaw] = part.split(/\s+/);
        const dir = (dirRaw || 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
        const av = a[col];
        const bv = b[col];
        if (av === bv) continue;
        if (typeof av === 'boolean' && typeof bv === 'boolean') {
          return (Number(av) - Number(bv)) * dir;
        }
        if (typeof av === 'number' && typeof bv === 'number') {
          return (av - bv) * dir;
        }
        return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
      }
      return 0;
    });
  }

  async function query(rawSql, params = []) {
    const sql = normalizeSql(rawSql);

    if (
      sql.startsWith('CREATE TABLE') ||
      sql === 'BEGIN' ||
      sql === 'COMMIT' ||
      sql === 'ROLLBACK'
    ) {
      return { rows: [], rowCount: 0 };
    }

    // COUNT(*) queries
    let match = sql.match(
      /^SELECT COUNT\(\*\)::int AS (\w+) FROM (\w+)(?: WHERE (.+))?$/i
    );
    if (match) {
      const [, alias, table, where] = match;
      let rows = tables[table] || [];
      if (where && /is_published\s*=\s*TRUE/i.test(where)) {
        rows = rows.filter((r) => Boolean(r.is_published));
      }
      return { rows: [{ [alias]: rows.length }], rowCount: 1 };
    }

    // MAX() queries
    match = sql.match(
      /^SELECT COALESCE\(MAX\((\w+)\), 0\)::int AS "?(\w+)"? FROM (\w+)(?: WHERE (.+))?$/i
    );
    if (match) {
      const [, col, alias, table, where] = match;
      let rows = tables[table] || [];
      if (where && /is_archived\s*=\s*FALSE/i.test(where)) {
        rows = rows.filter((r) => !r.is_archived);
      }
      const maxVal = rows.reduce(
        (max, r) => (Number(r[col]) > max ? Number(r[col]) : max),
        0
      );
      return { rows: [{ [alias]: maxVal }], rowCount: 1 };
    }

    // INSERT queries
    match = sql.match(
      /^INSERT INTO (\w+)\s*\(([^)]+)\)\s*VALUES\s*\(([^)]+)\)(?:\s+ON CONFLICT.*DO NOTHING)?$/i
    );
    if (match) {
      const [, table, colsRaw, valsRaw] = match;
      const cols = colsRaw.split(',').map((c) => c.trim());
      const vals = valsRaw.split(',').map((v) => v.trim());
      const list = tables[table];
      const row = {};

      cols.forEach((col, idx) => {
        const token = vals[idx];
        const paramMatch = token.match(/^\$(\d+)$/);
        if (paramMatch) {
          row[col] = params[Number(paramMatch[1]) - 1];
        } else if (/^TRUE$/i.test(token)) {
          row[col] = true;
        } else if (/^FALSE$/i.test(token)) {
          row[col] = false;
        } else if (/^NULL$/i.test(token)) {
          row[col] = null;
        } else if (/^\d+$/.test(token)) {
          row[col] = Number(token);
        } else {
          row[col] = token.replace(/^'|'$/g, '');
        }
      });

      if (table === 'admin_users') {
        if (
          list.some(
            (u) =>
              u.email.toLowerCase() === String(row.email).toLowerCase() ||
              u.username.toLowerCase() === String(row.username).toLowerCase()
          )
        ) {
          return { rows: [], rowCount: 0 };
        }
        row.id = nextAdminId++;
      } else if (row.id !== undefined) {
        if (list.some((r) => r.id === row.id)) {
          return { rows: [], rowCount: 0 };
        }
      }

      list.push(row);
      return { rows: [row], rowCount: 1 };
    }

    // UPDATE website_settings
    if (/^UPDATE website_settings SET /i.test(sql)) {
      const row = tables.website_settings.find((r) => r.id === 1);
      if (!row) return { rows: [], rowCount: 0 };
      if (sql.includes('published_json = draft_json')) {
        row.published_json = row.draft_json;
        row.published_at = params[0];
        row.updated_at = params[1];
      } else if (sql.includes('draft_json = published_json')) {
        row.draft_json = row.published_json;
        row.updated_at = params[0];
      } else if (sql.includes('published_json = $2')) {
        row.draft_json = params[0];
        row.published_json = params[1];
        row.updated_at = params[2];
        row.published_at = params[3];
      } else {
        row.draft_json = params[0];
        row.updated_at = params[1];
      }
      return { rows: [row], rowCount: 1 };
    }

    // UPDATE sections
    if (/^UPDATE sections SET /i.test(sql)) {
      if (sql.includes('WHERE is_archived = FALSE') && !sql.includes('id =')) {
        const now = params[0];
        let count = 0;
        for (const s of tables.sections) {
          if (!s.is_archived) {
            const nextStatus =
              s.draft_status === 'draft' ? 'published' : s.draft_status;
            s.status = nextStatus;
            s.draft_status = nextStatus;
            s.display_order = s.draft_order;
            s.published_content = s.draft_content;
            s.updated_at = now;
            count++;
          }
        }
        return { rows: [], rowCount: count };
      }
      if (sql.includes('WHERE published_content IS NOT NULL')) {
        const now = params[0];
        let count = 0;
        for (const s of tables.sections) {
          if (s.published_content !== null && s.published_content !== undefined) {
            s.draft_status = s.status;
            s.draft_order = s.display_order;
            s.draft_content = s.published_content;
            s.updated_at = now;
            count++;
          }
        }
        return { rows: [], rowCount: count };
      }
      if (sql.includes('SET draft_order = $1, updated_at = $2 WHERE id = $3')) {
        const s = tables.sections.find(
          (r) => r.id === params[2] && !r.is_archived
        );
        if (!s) return { rows: [], rowCount: 0 };
        s.draft_order = params[0];
        s.updated_at = params[1];
        return { rows: [s], rowCount: 1 };
      }
      if (sql.includes('published_content = $5, display_order = draft_order')) {
        const s = tables.sections.find((r) => r.id === params[6]);
        if (!s) return { rows: [], rowCount: 0 };
        s.title = params[0];
        s.draft_status = params[1];
        s.status = params[2];
        s.draft_content = params[3];
        s.published_content = params[4];
        s.display_order = s.draft_order;
        s.updated_at = params[5];
        return { rows: [s], rowCount: 1 };
      }
      if (sql.includes('SET title = $1, draft_status = $2, draft_content = $3')) {
        const s = tables.sections.find((r) => r.id === params[4]);
        if (!s) return { rows: [], rowCount: 0 };
        s.title = params[0];
        s.draft_status = params[1];
        s.draft_content = params[2];
        s.updated_at = params[3];
        return { rows: [s], rowCount: 1 };
      }
      if (sql.includes('SET status = $1, draft_status = $2, display_order = draft_order')) {
        const s = tables.sections.find((r) => r.id === params[3]);
        if (!s) return { rows: [], rowCount: 0 };
        s.status = params[0];
        s.draft_status = params[1];
        s.display_order = s.draft_order;
        s.published_content = s.draft_content;
        s.updated_at = params[2];
        return { rows: [s], rowCount: 1 };
      }
      if (sql.includes('SET draft_status = status, draft_order = display_order')) {
        const s = tables.sections.find((r) => r.id === params[1]);
        if (!s) return { rows: [], rowCount: 0 };
        s.draft_status = s.status;
        s.draft_order = s.display_order;
        s.draft_content = s.published_content;
        s.updated_at = params[0];
        return { rows: [s], rowCount: 1 };
      }
      if (sql.includes('SET is_archived = TRUE')) {
        const s = tables.sections.find((r) => r.id === params[1]);
        if (!s) return { rows: [], rowCount: 0 };
        s.is_archived = true;
        s.status = 'hidden';
        s.draft_status = 'hidden';
        s.updated_at = params[0];
        return { rows: [s], rowCount: 1 };
      }
      if (sql.includes('SET is_archived = FALSE')) {
        const s = tables.sections.find((r) => r.id === params[1]);
        if (!s) return { rows: [], rowCount: 0 };
        s.is_archived = false;
        s.draft_status = 'draft';
        s.updated_at = params[0];
        return { rows: [s], rowCount: 1 };
      }
    }

    // Generic UPDATE <table> SET col1 = $1, ... WHERE id = $N
    match = sql.match(/^UPDATE (\w+) SET (.+) WHERE id = \$(\d+)$/i);
    if (match) {
      const [, table, setClause, idParamIdx] = match;
      const targetId = params[Number(idParamIdx) - 1];
      const row = (tables[table] || []).find((r) => r.id === targetId);
      if (!row) return { rows: [], rowCount: 0 };
      const assignments = setClause.split(',').map((s) => s.trim());
      for (const assign of assignments) {
        const parts = assign.match(/^(\w+)\s*=\s*\$(\d+)$/);
        if (parts) {
          row[parts[1]] = params[Number(parts[2]) - 1];
        }
      }
      return { rows: [row], rowCount: 1 };
    }

    // DELETE FROM <table> WHERE id = $1
    match = sql.match(/^DELETE FROM (\w+) WHERE id = \$1$/i);
    if (match) {
      const [, table] = match;
      const list = tables[table] || [];
      const before = list.length;
      tables[table] = list.filter((r) => r.id !== params[0]);
      return { rows: [], rowCount: before - tables[table].length };
    }

    // SELECT queries
    match = sql.match(
      /^SELECT (.+?) FROM (\w+)(?: WHERE (.+?))?(?: ORDER BY (.+))?$/i
    );
    if (match) {
      const [, , table, where, orderBy] = match;
      let rows = [...(tables[table] || [])];

      if (where) {
        if (table === 'admin_users' && where.includes('lower(email) = $1')) {
          const id1 = String(params[0] || '').toLowerCase();
          const id2 = String(params[1] || '').toLowerCase();
          rows = rows.filter(
            (r) =>
              r.email.toLowerCase() === id1 || r.username.toLowerCase() === id2
          );
        } else if (where === 'id = $1') {
          rows = rows.filter((r) => r.id === params[0]);
        } else if (where === 'id = 1') {
          rows = rows.filter((r) => r.id === 1);
        } else if (where === 'is_published = TRUE') {
          rows = rows.filter((r) => Boolean(r.is_published));
        } else if (
          table === 'sections' &&
          where.includes("status = 'published'")
        ) {
          rows = rows.filter(
            (r) =>
              !r.is_archived &&
              r.status === 'published' &&
              r.published_content !== null &&
              r.published_content !== undefined
          );
        } else if (
          table === 'sections' &&
          where.includes("draft_status != 'hidden'")
        ) {
          rows = rows.filter(
            (r) => !r.is_archived && r.draft_status !== 'hidden'
          );
        } else if (table === 'media_library' && where.includes('LIKE $1')) {
          const pattern = params[0];
          rows = rows.filter(
            (r) =>
              matchLike(r.original_name, pattern) ||
              matchLike(r.filename, pattern) ||
              matchLike(r.alt_text, pattern)
          );
        } else if (table === 'leads') {
          let pIdx = 0;
          if (where.includes('LIKE')) {
            const pattern = params[pIdx++];
            rows = rows.filter(
              (r) =>
                matchLike(r.full_name, pattern) ||
                matchLike(r.email, pattern) ||
                matchLike(r.phone, pattern) ||
                matchLike(r.message, pattern)
            );
          }
          if (where.includes('education =')) {
            const edu = params[pIdx++];
            rows = rows.filter((r) => r.education === edu);
          }
        }
      }

      if (orderBy) {
        rows = sortRows(rows, orderBy);
      }

      return { rows: rows.map((r) => ({ ...r })), rowCount: rows.length };
    }

    console.warn('[AI Studio MockDB] Unhandled SQL query:', sql);
    return { rows: [], rowCount: 0 };
  }

  return {
    query,
    connect: async () => ({
      query,
      release: () => {},
    }),
    end: async () => {},
  };
}
