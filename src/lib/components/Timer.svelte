<script lang="ts">
	import { onDestroy } from 'svelte';

	interface Props {
		duration: number;
		onTimeUp?: () => void;
		autoStart?: boolean;
		label?: string;
	}

	let { duration, onTimeUp, autoStart = true, label = 'Tiempo restante' }: Props = $props();

	let remaining = $state(duration);
	let running = $state(autoStart);
	let interval: ReturnType<typeof setInterval> | null = null;

	const percent = $derived(Math.max(0, (remaining / duration) * 100));
	const isCritical = $derived(remaining <= duration * 0.25);
	const isWarning = $derived(remaining <= duration * 0.5);

	const minutes = $derived(Math.floor(remaining / 60));
	const seconds = $derived(remaining % 60);
	const display = $derived(`${minutes}:${seconds.toString().padStart(2, '0')}`);

	$effect(() => {
		if (running && !interval) {
			interval = setInterval(() => {
				remaining--;
				if (remaining <= 0) {
					remaining = 0;
					running = false;
					if (interval) clearInterval(interval);
					interval = null;
					onTimeUp?.();
				}
			}, 1000);
		}
		return () => {
			if (interval) clearInterval(interval);
			interval = null;
		};
	});

	onDestroy(() => {
		if (interval) clearInterval(interval);
	});

	export function start() { running = true; }
	export function pause() {
		running = false;
		if (interval) { clearInterval(interval); interval = null; }
	}
	export function reset() {
		remaining = duration;
		running = false;
		if (interval) { clearInterval(interval); interval = null; }
	}
</script>

<div class="flex items-center gap-3 p-3 rounded-lg border {
	isCritical ? 'border-war-danger bg-war-danger/10 pulse-border' :
	isWarning ? 'border-war-warning/50 bg-war-warning/5' :
	'border-war-border bg-war-card'
}">
	<div class="flex-shrink-0">
		<span class="text-lg {isCritical ? 'timer-critical' : ''}">⏱️</span>
	</div>
	<div class="flex-grow">
		<div class="flex justify-between items-center mb-1">
			<span class="text-xs text-war-muted uppercase tracking-wider">{label}</span>
			<span class="text-sm font-mono font-bold {
				isCritical ? 'text-war-danger' : isWarning ? 'text-war-warning' : 'text-war-text'
			}">{display}</span>
		</div>
		<div class="w-full bg-war-dark rounded-full h-1.5">
			<div
				class="h-full rounded-full transition-all duration-1000 {
					isCritical ? 'bg-war-danger' : isWarning ? 'bg-war-warning' : 'bg-war-accent'
				}"
				style="width: {percent}%"
			></div>
		</div>
	</div>
</div>
