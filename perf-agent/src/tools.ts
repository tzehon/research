// Use the same completed calls for the dashboard checklist and the pre-edit gate.
export const telemetryTools: Record<string, string> = {
  'observability/metrics_query': 'Metrics',
  'observability/logs_query': 'Structured logs',
  'observability/traces_search': 'Trace search',
  'observability/trace_get': 'Trace details',
};

export function successfulTool(method: string, item: any) {
  if (
    method === 'item/completed' &&
    item?.type === 'mcpToolCall' &&
    item.status === 'completed' &&
    !item.error &&
    !item.result?.isError
  )
    return `${item.server}/${item.tool}`;
}
