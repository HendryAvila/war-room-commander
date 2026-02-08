<script lang="ts">
	import type { Source } from '$lib/data/modules';

	interface Props {
		sources: Source[];
	}

	let { sources }: Props = $props();
	let expanded = $state(false);
</script>

<div class="mt-8 pt-6 border-t border-war-border/50">
	<button
		onclick={() => expanded = !expanded}
		class="flex items-center gap-2 text-sm text-war-muted hover:text-war-accent transition-colors cursor-pointer"
	>
		<span>📚</span>
		<span class="font-semibold uppercase tracking-wider">Fuentes y Referencias</span>
		<span class="text-xs">{expanded ? '▲' : '▼'}</span>
	</button>

	{#if expanded}
		<div class="mt-3 space-y-2 fade-in">
			{#each sources as source}
				<a
					href={source.url}
					target="_blank"
					rel="noopener noreferrer"
					class="flex items-center gap-2 text-sm text-war-muted hover:text-war-accent transition-colors group"
				>
					<span class="text-war-border group-hover:text-war-accent">→</span>
					<span class="underline decoration-war-border/30 group-hover:decoration-war-accent/50">{source.name}</span>
					<span class="text-xs text-war-border">↗</span>
				</a>
			{/each}
		</div>
	{/if}
</div>
