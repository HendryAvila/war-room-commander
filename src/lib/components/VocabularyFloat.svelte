<script lang="ts">
	import { courseStore } from '$lib/stores/course';
	import { vocabulary } from '$lib/data/vocabulary';

	interface Props {
		moduleId: number;
	}

	let { moduleId }: Props = $props();

	let currentIndex = $state(0);
	let visible = $state(true);
	let minimized = $state(false);

	const store = $derived($courseStore);
	const moduleTerms = $derived(
		vocabulary
			.filter(v => v.module === moduleId)
			.filter(v => !store.vocabularyDismissed.includes(v.term))
	);
	const currentTerm = $derived(moduleTerms[currentIndex]);
	const hasTerms = $derived(moduleTerms.length > 0);

	function dismiss() {
		if (currentTerm) {
			courseStore.dismissVocabulary(currentTerm.term);
		}
		if (currentIndex >= moduleTerms.length - 1) {
			currentIndex = 0;
		}
	}

	function nextTerm() {
		if (currentIndex < moduleTerms.length - 1) {
			currentIndex++;
		} else {
			currentIndex = 0;
		}
	}

	const categoryIcons: Record<string, string> = {
		communication: '📡',
		roles: '👤',
		process: '⚙️',
		technical: '🔧',
		severity: '🔴'
	};

	const categoryLabels: Record<string, string> = {
		communication: 'Comunicación',
		roles: 'Roles',
		process: 'Proceso',
		technical: 'Técnico',
		severity: 'Severidad'
	};
</script>

{#if hasTerms && visible && currentTerm}
	<div class="fixed bottom-4 right-4 z-50 max-w-sm slide-in">
		{#if minimized}
			<button
				onclick={() => minimized = false}
				class="bg-war-card border border-war-accent/30 rounded-full p-3 shadow-lg hover:border-war-accent transition-all cursor-pointer glow-accent"
				title="Ver vocabulario"
			>
				<span class="text-lg">📖</span>
			</button>
		{:else}
			<div class="bg-war-card border border-war-accent/20 rounded-xl shadow-2xl overflow-hidden">
				<div class="bg-war-accent/10 px-4 py-2 flex items-center justify-between border-b border-war-accent/20">
					<div class="flex items-center gap-2">
						<span class="text-sm">📖</span>
						<span class="text-xs font-semibold text-war-accent uppercase tracking-wider">Vocabulario</span>
					</div>
					<div class="flex items-center gap-1">
						<button onclick={() => minimized = true} class="text-war-muted hover:text-war-accent text-xs p-1 cursor-pointer" title="Minimizar">─</button>
						<button onclick={() => visible = false} class="text-war-muted hover:text-war-danger text-xs p-1 cursor-pointer" title="Cerrar">✕</button>
					</div>
				</div>
				<div class="p-4">
					<div class="flex items-center gap-2 mb-2">
						<span class="badge bg-war-dark text-war-muted border border-war-border">
							{categoryIcons[currentTerm.category]} {categoryLabels[currentTerm.category]}
						</span>
						<span class="text-xs text-war-muted">{currentIndex + 1}/{moduleTerms.length}</span>
					</div>
					<h4 class="font-bold text-war-accent text-sm mb-1">{currentTerm.term}</h4>
					<p class="text-xs text-war-muted leading-relaxed">{currentTerm.definition}</p>
					<div class="flex items-center gap-2 mt-3">
						<button onclick={nextTerm} class="text-xs text-war-muted hover:text-war-accent transition-colors cursor-pointer">
							Siguiente →
						</button>
						<span class="text-war-border">|</span>
						<button onclick={dismiss} class="text-xs text-war-muted hover:text-war-success transition-colors cursor-pointer">
							Ya lo sé ✓
						</button>
					</div>
				</div>
			</div>
		{/if}
	</div>
{/if}
