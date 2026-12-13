interface ModelContext {
  registerTool(tool: object, options?: { signal?: AbortSignal }): Promise<void>
}

interface Navigator {
  readonly modelContext?: ModelContext
}

interface Document {
  modelContext?: ModelContext
}
