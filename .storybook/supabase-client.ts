/** Stands in for the browser Supabase client: every query is accepted and returns nothing. */
export function createClient() {
  const query: object = new Proxy(() => query, {
    get: (_, key) =>
      key === 'then' ? (resolve: (value: object) => void) => resolve({ data: [], error: null }) : () => query,
  })
  return {
    from: () => query,
    channel: () => {
      const channel = { on: () => channel, subscribe: () => channel }
      return channel
    },
    removeChannel: () => {},
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      setSession: async () => ({ data: { session: null, user: null }, error: null }),
    },
    storage: {},
  }
}
