<script lang="ts">
	import { courseStore, progressPercent, allBadges, totalModules } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';
	import { base } from '$app/paths';

	const store = $derived($courseStore);
	const percent = $derived($progressPercent);
	const completedCount = $derived(Object.values(store.modules).filter(m => m.completed).length);

	let showReset = $state(false);

	function resetCourse() {
		courseStore.reset();
		showReset = false;
	}
</script>

<svelte:head>
	<title>War Room Commander — Curso Interactivo de Incident Command</title>
</svelte:head>

<div class="min-h-screen">
	<!-- Hero -->
	<section class="relative overflow-hidden">
		<div class="absolute inset-0 bg-gradient-to-b from-war-accent/5 via-transparent to-transparent"></div>
		<div class="max-w-4xl mx-auto px-4 pt-16 pb-12 relative">
			<div class="text-center">
				<div class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-war-accent/10 border border-war-accent/20 mb-6">
					<span class="text-sm">🎖️</span>
					<span class="text-xs font-semibold text-war-accent uppercase tracking-wider">Curso Interactivo</span>
				</div>

				<h1 class="text-4xl md:text-5xl font-black mb-4 leading-tight">
					War Room
					<span class="text-war-accent block">Commander</span>
				</h1>

				<p class="text-lg text-war-muted max-w-2xl mx-auto mb-2">
					De Operador a Líder de Incidentes
				</p>
				<p class="text-sm text-war-muted/70 max-w-xl mx-auto mb-8">
					Curso interactivo de formación en Incident Command para War Rooms.
					Basado en los frameworks de Google SRE, PagerDuty, NIMS/ICS, Netflix y Amazon.
				</p>

				{#if completedCount > 0}
					<div class="mb-8 max-w-md mx-auto">
						<div class="card">
							<div class="flex items-center justify-between mb-2">
								<span class="text-xs text-war-muted">Tu progreso</span>
								<span class="text-sm font-bold text-war-accent">{percent}%</span>
							</div>
							<div class="w-full bg-war-dark rounded-full h-2.5">
								<div class="h-full bg-gradient-to-r from-war-accent to-amber-400 rounded-full transition-all duration-700" style="width: {percent}%"></div>
							</div>
							<div class="flex items-center justify-between mt-2">
								<span class="text-xs text-war-muted">{completedCount}/{totalModules} módulos</span>
								<span class="text-xs text-war-muted">{store.totalScore} puntos</span>
							</div>
						</div>
					</div>
				{/if}

				<div class="flex items-center justify-center gap-4 flex-wrap">
					{#if completedCount > 0 && completedCount < totalModules}
						<a href="{base}/modulo/{Math.min((store.currentModule || 0) + 1, totalModules)}" class="btn-primary text-base">
							Continuar Módulo {Math.min((store.currentModule || 0) + 1, totalModules)} →
						</a>
					{:else if completedCount === totalModules}
						<a href="{base}/resultados" class="btn-primary text-base">Ver Resultados 🎖️</a>
					{:else}
						<a href="{base}/modulo/1" class="btn-primary text-base">Comenzar el Curso →</a>
					{/if}
					{#if completedCount > 0}
						<button onclick={() => showReset = true} class="btn-secondary text-xs">Reiniciar</button>
					{/if}
				</div>
			</div>
		</div>
	</section>

	<!-- Stats -->
	<section class="max-w-4xl mx-auto px-4 pb-8">
		<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
			<div class="card text-center"><div class="text-2xl mb-1">📚</div><div class="text-xl font-black text-war-accent">8</div><div class="text-xs text-war-muted">Módulos</div></div>
			<div class="card text-center"><div class="text-2xl mb-1">⏱️</div><div class="text-xl font-black text-war-accent">~2h</div><div class="text-xs text-war-muted">Duración</div></div>
			<div class="card text-center"><div class="text-2xl mb-1">🎮</div><div class="text-xl font-black text-war-accent">12+</div><div class="text-xs text-war-muted">Ejercicios</div></div>
			<div class="card text-center"><div class="text-2xl mb-1">🎖️</div><div class="text-xl font-black text-war-accent">{allBadges.length}</div><div class="text-xs text-war-muted">Badges</div></div>
		</div>
	</section>

	<!-- Modules -->
	<section class="max-w-4xl mx-auto px-4 pb-12">
		<h2 class="text-xl font-bold mb-6">Módulos del Curso</h2>
		<div class="space-y-3">
			{#each modules as mod (mod.id)}
				{@const isCompleted = store.modules[mod.id]?.completed}
				{@const isAvailable = mod.id <= (store.currentModule || 0) + 1}
				<a
					href={isAvailable ? `${base}/modulo/${mod.id}` : undefined}
					class="block {isAvailable ? 'card-interactive' : 'card opacity-50 cursor-not-allowed'} {isCompleted ? 'border-war-success/30' : ''}"
				>
					<div class="flex items-start gap-4">
						<div class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-dark flex items-center justify-center text-2xl {isCompleted ? 'ring-2 ring-war-success/40' : ''}">
							{#if isCompleted}<span class="text-war-success">✓</span>{:else}{mod.icon}{/if}
						</div>
						<div class="flex-grow min-w-0">
							<div class="flex items-center gap-2 mb-1 flex-wrap">
								<span class="text-xs text-war-muted">Módulo {mod.id}</span>
								<span class="badge bg-war-dark text-war-muted border border-war-border text-[10px]">{mod.duration}</span>
								<span class="badge bg-war-dark text-war-muted border border-war-border text-[10px]">{mod.type}</span>
							</div>
							<h3 class="font-bold text-sm {isCompleted ? 'text-war-success' : ''}">{mod.title}</h3>
							<p class="text-xs text-war-muted mt-0.5">{mod.subtitle}</p>
							{#if isCompleted && store.modules[mod.id]}
								<span class="text-xs text-war-success mt-1 inline-block">{store.modules[mod.id].score}/{store.modules[mod.id].maxScore} pts</span>
							{/if}
						</div>
						{#if isAvailable && !isCompleted}
							<span class="text-war-accent text-sm self-center">→</span>
						{/if}
					</div>
				</a>
			{/each}
		</div>
	</section>

	<!-- Sources -->
	<section class="max-w-4xl mx-auto px-4 pb-12">
		<div class="card">
			<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-4">📚 Fuentes y Frameworks de Referencia</h3>
			<div class="grid md:grid-cols-2 gap-3">
				{#each [
					{ icon: '🔴', name: 'Google SRE Book', desc: 'IMAG Framework por Brent Chapman', url: 'https://sre.google/sre-book/managing-incidents/' },
					{ icon: '🟢', name: 'PagerDuty IR Docs', desc: 'Framework Open Source de Incident Response', url: 'https://response.pagerduty.com/' },
					{ icon: '🔵', name: 'Atlassian Handbook', desc: 'Incident Management Handbook', url: 'https://www.atlassian.com/incident-management' },
					{ icon: '🟡', name: 'FEMA NIMS/ICS', desc: 'Framework original de Emergency Management', url: 'https://www.fema.gov/emergency-managers/nims/components' },
					{ icon: '🟣', name: 'Netflix Dispatch', desc: 'Crisis Management Framework', url: 'https://netflixtechblog.com/introducing-dispatch-da4b8a2a8072' },
					{ icon: '🟠', name: 'Amazon COE Process', desc: 'Correction of Error Framework', url: 'https://aws.amazon.com/blogs/mt/why-you-should-develop-a-correction-of-error-coe/' }
				] as source}
					<a href={source.url} target="_blank" rel="noopener" class="flex items-center gap-3 p-3 rounded-lg bg-war-dark hover:bg-war-dark/80 transition-colors group">
						<span class="text-lg">{source.icon}</span>
						<div>
							<p class="text-sm font-semibold group-hover:text-war-accent transition-colors">{source.name}</p>
							<p class="text-xs text-war-muted">{source.desc}</p>
						</div>
					</a>
				{/each}
			</div>
		</div>
	</section>
</div>

{#if showReset}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
		<div class="card max-w-sm mx-4">
			<h3 class="font-bold text-lg mb-2">¿Reiniciar el curso?</h3>
			<p class="text-sm text-war-muted mb-4">Se perderá todo tu progreso, puntuación y badges.</p>
			<div class="flex gap-3">
				<button onclick={() => showReset = false} class="btn-secondary flex-1 justify-center">Cancelar</button>
				<button onclick={resetCourse} class="btn-danger flex-1 justify-center">Reiniciar</button>
			</div>
		</div>
	</div>
{/if}
