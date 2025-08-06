/**
 * Jest mock for src/services/multiTenantDatabase.js to avoid ESM import.meta usage in tests.
 * We export a CommonJS-compatible module that Jest will resolve via moduleNameMapper.
 */
export const multiTenantDB = {
  query: async (_table, params) => {
    if (params?.operation === 'select') {
      if (_table === 'ml_model_weights' || _table === 'ml_model_metrics') {
        return { data: [] };
      }
    }
    return { data: { ok: true } };
  }
};
