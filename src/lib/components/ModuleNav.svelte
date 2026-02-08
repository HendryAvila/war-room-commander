<script lang="ts">
	import { base } from '$app/paths';

	interface Props {
		currentModule: number;
		totalModules?: number;
	}

	let { currentModule, totalModules = 8 }: Props = $props();

	const prevModule = $derived(currentModule > 1 ? currentModule - 1 : null);
	const nextModule = $derived(currentModule < totalModules ? currentModule + 1 : null);
</script>

<div class="flex items-center justify-between mt-8 pt-6 border-t border-war-border/50">
	{#if prevModule}
		<a href="{base}/modulo/{prevModule}" class="btn-secondary">
			← Módulo {prevModule}
		</a>
	{:else}
		<a href="{base}/" class="btn-secondary">← Inicio</a>
	{/if}

	<span class="text-sm text-war-muted">Módulo {currentModule} / {totalModules}</span>

	{#if nextModule}
		<a href="{base}/modulo/{nextModule}" class="btn-primary">
			Módulo {nextModule} →
		</a>
	{:else}
		<a href="{base}/resultados" class="btn-primary">
			Ver Resultados 🎖️
		</a>
	{/if}
</div>
