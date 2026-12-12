<script lang="ts" module>
  const paths = {
    pulse: 'M1 12h5l4-9 4 18 4-9h5',
    overview: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    search: 'M17 17l4 4 M19 10.8a8.2 8.2 0 1 1-16.4 0 8.2 8.2 0 1 1 16.4 0',
    verify: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8.5 11.5l2.5 2.5 5-5',
    saved: 'M5 4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-4-7 4z',
    down: 'M6 9l6 6 6-6',
    external: 'M6 18 18 6M7 6h11v11',
    revision: 'M2 12h5m10 0h5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    play: 'M6 4v16l14-8z',
    stop: 'M5 5h14v14H5z',
    deploy: 'M12 15V3M6 9l6-6 6 6M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
    reset: 'M3 4v6h6M3.5 10a9 9 0 1 1 1 8',
    latency: 'M9 2h6m-3 4V2m6 6 2-2M12 14l3-4M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
    threshold: 'M3 6h18M3 12h3m4 0h4m4 0h3M3 18h18',
    edit: 'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',
    alert: 'M12 3 1.5 21h21L12 3z M12 9v5m0 3v.2',
    check: 'M4 12l5 5L20 6',
    monitor:
      'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M8 22h8m-4-4v4M2 8h20',
    telemetry: 'M3 3v18h18M7 15l5-6 4 3 5-7',
    close: 'M6 6l12 12M6 18 18 6',
    code: 'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  };
</script>

<script lang="ts">
  export let name: keyof typeof paths;
  export let size = 17;
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  aria-hidden="true"
  fill={name === 'play' || name === 'stop' ? 'currentColor' : 'none'}
  stroke="currentColor"
  stroke-width="1.8"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <path d={paths[name]} />
</svg>
