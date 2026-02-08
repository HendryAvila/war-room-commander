<script lang="ts">
	import type { Badge } from '$lib/stores/course';

	interface Props {
		badge: Badge;
		onClose?: () => void;
	}

	let { badge, onClose }: Props = $props();

	let visible = $state(true);

	function close() {
		visible = false;
		onClose?.();
	}

	$effect(() => {
		const timeout = setTimeout(close, 5000);
		return () => clearTimeout(timeout);
	});
</script>

{#if visible}
	<div class="fixed top-4 left-1/2 -translate-x-1/2 z-[100] slide-in">
		<div class="bg-war-card border border-war-accent/40 rounded-xl shadow-2xl px-6 py-4 flex items-center gap-4 glow-accent">
			<span class="text-4xl">{badge.icon}</span>
			<div>
				<p class="text-xs text-war-accent font-semibold uppercase tracking-wider">¡Badge Desbloqueado!</p>
				<p class="font-bold text-war-text">{badge.name}</p>
				<p class="text-xs text-war-muted">{badge.description}</p>
			</div>
			<button onclick={close} class="text-war-muted hover:text-war-text cursor-pointer ml-2">✕</button>
		</div>
	</div>
{/if}
