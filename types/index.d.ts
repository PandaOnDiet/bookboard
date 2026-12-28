declare module 'claude-code' {
  interface PluginState {
    'bookboard': {
      board: Shaped<string>; project: Shaped<string>; folders: Shaped<string[]>; replies: Shaped<string[]>
      expanded: Shaped<string[]>; tab: Shaped<'todo' | 'notes'>; drafts: Shaped<Record<string, string>>
      switching: Shaped<boolean>; menu: Shaped<string>
      editing: Shaped<null | { id: string; line: string; mode: 'edit' | 'park' }>
      decisions: Shaped<{ hash: string; who: string; date: string; text: string }[]>
      track: Shaped<{
        sprint: { id: string; name: string; end: string; status: string } | null
        stories: { id: string; title: string; status: string }[]
        news: string[]; offPlan: number; commits: number; stalled: string[]; due: string; error: string
      }>
      specs: Shaped<null | {
        folder: string; items: number; kinds: Record<string, number>; missing: string[]; duplicate: string[]
        uncovered: string[]; uncoveredMeans: string; unused: string[]
      }>
    }
  }
}
