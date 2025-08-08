export function createSupabaseClientMock(overrides = {}) {
  const initialDb = overrides.initialDb || {};
  const db = new Map(Object.entries(initialDb).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : []]));
  const ensureTable = (name) => {
    if (!db.has(name)) db.set(name, []);
    return db.get(name);
  };

  const makeId = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

  const applyFilters = (rows, filters) => {
    return rows.filter((row) =>
      filters.every((f) => {
        const value = row[f.column];
        switch (f.type) {
          case 'eq':
            return value === f.value;
          case 'in':
            return Array.isArray(f.value) && f.value.includes(value);
          case 'like': {
            const pattern = String(f.value).replace(/%/g, '');
            return String(value ?? '').includes(pattern);
          }
          default:
            return true;
        }
      })
    );
  };

  const tenantScopedTables = new Set(['profiles', 'deals', 'financial_models', 'documents', 'tasks', 'user_tenant_memberships', 'tenant_invitations']);

  const execute = (state) => {
    const tableRows = ensureTable(state.table);
    // Enforce simple RLS: when tenant context is set, restrict tenant-scoped tables
    const rlsTenant = supabaseMock.__tenantContext || null;
    const baseRows = rlsTenant && tenantScopedTables.has(state.table)
      ? tableRows.filter((r) => r.tenant_id === rlsTenant)
      : tableRows;
    const filtered = applyFilters(baseRows, state.filters);
    const sorted = state.order
      ? filtered.slice().sort((a, b) => {
          const av = a[state.order.column];
          const bv = b[state.order.column];
          if (av === bv) return 0;
          return (av > bv ? 1 : -1) * (state.order.ascending ? 1 : -1);
        })
      : filtered;
    const ranged = typeof state.range.from === 'number' && typeof state.range.to === 'number'
      ? sorted.slice(state.range.from, state.range.to + 1)
      : typeof state.limit === 'number'
        ? sorted.slice(0, state.limit)
        : sorted;

    // SELECT default
    if (state.operation === 'select') {
      const out = { data: ranged, error: null };
      if (state.selectOptions?.count) {
        out.count = filtered.length;
      }
      return out;
    }

    if (state.operation === 'insert') {
      const payload = Array.isArray(state.payload) ? state.payload : [state.payload];
      const inserted = payload.map((p) => ({ id: p.id ?? makeId(state.table.slice(0, 3)), ...p }));
      // Simulate NOT NULL tenant_id constraint for tenant-scoped tables
      if (tenantScopedTables.has(state.table) && inserted.some((r) => r.tenant_id == null)) {
        return { data: null, error: { message: 'null value in column "tenant_id" violates not-null constraint' } };
      }
      const rows = ensureTable(state.table);
      rows.push(...inserted);
      const resultRows = state.selectApplied ? inserted : [];
      return { data: resultRows, error: null };
    }

    if (state.operation === 'update') {
      const updates = state.payload || {};
      const rows = ensureTable(state.table);
      const toUpdate = applyFilters(rows, state.filters);
      const updated = [];
      rows.forEach((row) => {
        if (toUpdate.includes(row)) {
          Object.assign(row, updates);
          updated.push(row);
        }
      });
      return { data: state.selectApplied ? updated : [], error: null };
    }

    if (state.operation === 'upsert') {
      // naive upsert: append
      const payload = Array.isArray(state.payload) ? state.payload : [state.payload];
      const rows = ensureTable(state.table);
      const upserted = payload.map((p) => ({ id: p.id ?? makeId(state.table.slice(0, 3)), ...p }));
      rows.push(...upserted);
      return { data: state.selectApplied ? upserted : [], error: null };
    }

    if (state.operation === 'delete') {
      const rows = ensureTable(state.table);
      const toDelete = new Set(applyFilters(rows, state.filters));
      const remaining = rows.filter((r) => !toDelete.has(r));
      db.set(state.table, remaining);
      return { data: [], error: null };
    }

    return { data: [], error: null };
  };

  const makeBuilder = (table) => {
    const state = {
      table,
      operation: 'select',
      payload: null,
      filters: [],
      order: null,
      limit: null,
      range: { from: null, to: null },
      selectApplied: false,
      selectOptions: null,
    };

    const builder = {
      select: (columns = '*', options = undefined) => {
        state.operation = state.operation || 'select';
        state.selectApplied = true;
        state.selectOptions = options || null;
        return builder;
      },
      single: async () => {
        const res = execute(state);
        return { data: Array.isArray(res.data) ? res.data[0] ?? null : null, error: res.error };
      },
      eq: (column, value) => {
        state.filters.push({ type: 'eq', column, value });
        return builder;
      },
      in: (column, values) => {
        state.filters.push({ type: 'in', column, value: values });
        return builder;
      },
      like: (column, pattern) => {
        state.filters.push({ type: 'like', column, value: pattern });
        return builder;
      },
      order: (column, { ascending = true } = {}) => {
        state.order = { column, ascending };
        return builder;
      },
      limit: (n) => {
        state.limit = n;
        return builder;
      },
      range: (from, to) => {
        state.range = { from, to };
        return builder;
      },
      insert: (payload) => {
        state.operation = 'insert';
        state.payload = payload;
        return builder;
      },
      update: (payload) => {
        state.operation = 'update';
        state.payload = payload;
        return builder;
      },
      upsert: (payload) => {
        state.operation = 'upsert';
        state.payload = payload;
        return builder;
      },
      delete: () => {
        state.operation = 'delete';
        return builder;
      },
      then: (onFulfilled, onRejected) => Promise.resolve(execute(state)).then(onFulfilled, onRejected),
      catch: (onRejected) => Promise.resolve(execute(state)).catch(onRejected),
    };
    return builder;
  };

  const supabaseMock = {
    from: (name) => makeBuilder(name),
    auth: {
      getUser: async () => ({ data: { user: overrides.user ?? { id: 'test-user' } }, error: null }),
      getSession: async () => ({ data: { session: { user: overrides.user ?? { id: 'test-user' } } }, error: null }),
      signUp: async ({ email }) => ({ data: { user: { id: 'u_' + (email ?? 'test') } }, error: null }),
      signInWithPassword: async ({ email }) => ({ data: { user: { id: 'u_' + (email ?? 'test') }, session: { user: { id: 'u_' + (email ?? 'test') } } }, error: null }),
      signOut: async () => ({ error: null }),
      onAuthStateChange: (cb) => {
        // simplistic subscription object
        const subscription = { unsubscribe: () => {} };
        return { data: { subscription }, error: null };
      },
    },
    __tenantContext: null,
    __setTenant(tenantId) {
      this.__tenantContext = tenantId;
    },
    __db: db,
  };

  return supabaseMock;
}

export const supabase = createSupabaseClientMock();