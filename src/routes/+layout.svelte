<script lang="ts">
	import '../app.css';
	import ProgressBar from '$lib/components/ProgressBar.svelte';
	import { courseStore, progressPercent } from '$lib/stores/course';
	import { base } from '$app/paths';
	import { page } from '$app/stores';

	let { children } = $props();

	const store = $derived($courseStore);
	const currentPage = $derived($page);
	const isHome = $derived(currentPage.url.pathname === base + '/' || currentPage.url.pathname === base);
	const isResults = $derived(currentPage.url.pathname.includes('/resultados'));
</script>

<svelte:head>
	<title>War Room Commander — Curso de Incident Command</title>
</svelte:head>

<div class="min-h-screen flex flex-col">
	{#if !isHome}
		<header class="sticky top-0 z-40 bg-war-darker/95 backdrop-blur-sm border-b border-war-border/50">
			<div class="max-w-4xl mx-auto px-4 py-3">
				<div class="flex items-center justify-between mb-2">
					<a href="{base}/" class="flex items-center gap-2 text-war-muted hover:text-war-accent transition-colors">
						<span class="text-lg">🎖️</span>
						<span class="text-sm font-bold uppercase tracking-wider">War Room Commander</span>
					</a>
					{#if store.totalScore > 0}
						<div class="flex items-center gap-3">
							<span class="text-xs text-war-muted">
								{store.badges.length} badges
							</span>
							<span class="text-sm font-bold text-war-accent">{store.totalScore} pts</span>
						</div>
					{/if}
				</div>
				{#if !isResults}
					<ProgressBar />
				{/if}
			</div>
		</header>
	{/if}

	<main class="flex-grow">
		{@render children()}
	</main>

	<footer class="border-t border-war-border/30 py-6 mt-12">
		<div class="max-w-4xl mx-auto px-4 text-center">
			<p class="text-xs text-war-muted/60">
				War Room Commander — Curso de Formación de Incident Commanders
			</p>
			<p class="text-xs text-war-muted/40 mt-1">
				Basado en frameworks de Google SRE, PagerDuty, Atlassian, NIMS/ICS, Netflix y Amazon
			</p>
		</div>
	</footer>
</div>
