export function createSupabaseClientMock(overrides = {}) {
  const rows = overrides.rows ?? [];
  const error = overrides.error ?? null;

  const mockSelect = async () => ({ data: rows, error });
  const mockDelete = () => ({
    eq: () => ({ select: mockSelect })
  });

  const table = () => ({
    insert: () => ({ select: mockSelect }),
    delete: mockDelete,
    select: mockSelect
  });

  return {
    from: table,
    auth: {
      getUser: async () => ({ data: { user: overrides.user ?? { id: "test-user" } }, error: null })
    }
  };
}

export const supabase = createSupabaseClientMock();