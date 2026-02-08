<script lang="ts">
	import { base } from '$app/paths';
	import { courseStore, allBadges, totalModules, progressPercent } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';
	import { browser } from '$app/environment';

	const store = $derived($courseStore);
	const percent = $derived($progressPercent);
	const completedCount = $derived(Object.values(store.modules).filter(m => m.completed).length);
	const allCompleted = $derived(completedCount === totalModules);
	const maxPossibleScore = $derived(
		Object.values(store.modules).reduce((sum, m) => sum + m.maxScore, 0)
	);

	let userName = $state('');
	let nameSubmitted = $state(false);
	let showConfetti = $state(false);
	let showReset = $state(false);

	// Initialize userName from store
	$effect(() => {
		if (store.userName) {
			userName = store.userName;
			nameSubmitted = true;
		}
	});

	// Fire confetti on all completed
	$effect(() => {
		if (allCompleted && browser && !showConfetti) {
			showConfetti = true;
			fireConfetti();
		}
	});

	async function fireConfetti() {
		try {
			const JSConfetti = (await import('js-confetti')).default;
			const confetti = new JSConfetti();
			confetti.addConfetti({
				emojis: ['🎖️', '🏆', '⭐', '🔥', '🛡️'],
				emojiSize: 40,
				confettiNumber: 60
			});
			setTimeout(() => {
				confetti.addConfetti({
					confettiColors: ['#f59e0b', '#22c55e', '#3b82f6', '#ef4444', '#8b5cf6'],
					confettiNumber: 100
				});
			}, 1500);
		} catch (e) {
			// Confetti not critical, ignore
		}
	}

	function submitName() {
		if (userName.trim()) {
			courseStore.setUserName(userName.trim());
			nameSubmitted = true;
		}
	}

	function resetCourse() {
		courseStore.reset();
		showReset = false;
	}

	// Evaluation criteria mapping
	const evaluationCriteria = [
		{
			id: 'calm',
			name: 'Mantener la calma y guiar al equipo',
			icon: '🧊',
			relatedModules: [4, 5, 8],
			description: 'Regulacion emocional, Box Breathing, proyectar control'
		},
		{
			id: 'authority',
			name: 'Fortaleza para decir "no" a un superior',
			icon: '🛡️',
			relatedModules: [6, 8],
			description: 'Manejo del Executive Swoop, autoridad del IC'
		},
		{
			id: 'delegate',
			name: 'Soltar el teclado y confiar',
			icon: '🎯',
			relatedModules: [2, 5, 8],
			description: 'Delegacion efectiva, no freelancear'
		},
		{
			id: 'communication',
			name: 'Comunicacion clara bajo presion',
			icon: '📡',
			relatedModules: [3, 5, 8],
			description: 'Formato CAN, asignacion de tareas, cadencia de updates'
		},
		{
			id: 'datadriven',
			name: 'Acciones basadas en datos',
			icon: '📊',
			relatedModules: [4, 7, 8],
			description: 'Hypothesis-driven debugging, Five Whys, priorizacion por impacto'
		}
	];

	function getCriteriaScore(relatedModules: number[]): { score: number; max: number; percent: number } {
		let score = 0;
		let max = 0;
		for (const modId of relatedModules) {
			const modProgress = store.modules[modId];
			if (modProgress?.completed) {
				score += modProgress.score;
				max += modProgress.maxScore;
			} else {
				const modInfo = modules.find(m => m.id === modId);
				if (modInfo) max += 10; // estimate
			}
		}
		return { score, max: max || 1, percent: max > 0 ? Math.round((score / max) * 100) : 0 };
	}

	// Further learning resources
	const furtherLearning = [
		{ name: 'Google SRE Book (Completo)', url: 'https://sre.google/sre-book/table-of-contents/', desc: 'El libro de referencia de la industria. Gratuito online.' },
		{ name: 'PagerDuty Incident Response Docs', url: 'https://response.pagerduty.com/', desc: 'Framework open-source completo de incident response.' },
		{ name: 'Atlassian Incident Management Handbook', url: 'https://www.atlassian.com/incident-management', desc: 'Guias practicas y templates.' },
		{ name: 'FEMA IS-100 Course (ICS)', url: 'https://training.fema.gov/is/courseoverview.aspx?code=IS-100.c', desc: 'Curso oficial de FEMA sobre Incident Command System.' },
		{ name: 'Google SRE Workbook', url: 'https://sre.google/workbook/table-of-contents/', desc: 'Ejercicios practicos basados en el SRE Book.' },
		{ name: 'CISA Tabletop Exercises', url: 'https://www.cisa.gov/resources-tools/services/cisa-tabletop-exercise-packages', desc: 'Paquetes de ejercicios de simulacion para practicar incident response.' }
	];

	const today = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
</script>

<svelte:head>
	<title>Resultados — War Room Commander</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 py-8">
	<!-- Header -->
	<div class="text-center mb-8 fade-in">
		<div class="text-5xl mb-4">{allCompleted ? '🏆' : '📊'}</div>
		<h1 class="text-3xl font-black mb-2">
			{allCompleted ? 'Curso Completado' : 'Resultados del Curso'}
		</h1>
		<p class="text-war-muted text-sm">
			{allCompleted
				? 'Felicitaciones, has completado el curso War Room Commander.'
				: `Has completado ${completedCount} de ${totalModules} modulos.`
			}
		</p>
	</div>

	<!-- Name Input / Certificate -->
	{#if !nameSubmitted}
		<div class="card mb-6 fade-in">
			<h2 class="text-lg font-bold mb-3 text-war-accent">Tu Nombre</h2>
			<p class="text-sm text-war-muted mb-4">
				Ingresa tu nombre para personalizar tu certificado y resultados.
			</p>
			<div class="flex gap-3">
				<input
					type="text"
					bind:value={userName}
					placeholder="Tu nombre completo"
					class="flex-grow bg-war-dark border border-war-border rounded-lg px-4 py-3 text-war-text focus:border-war-accent focus:outline-none transition-colors"
					onkeydown={(e: KeyboardEvent) => { if (e.key === 'Enter') submitName(); }}
				/>
				<button onclick={submitName} class="btn-primary" disabled={!userName.trim()}>
					Guardar
				</button>
			</div>
		</div>
	{/if}

	<!-- Overall Progress -->
	<div class="card mb-6 fade-in">
		<div class="flex items-center justify-between mb-4">
			<h2 class="text-lg font-bold">Progreso General</h2>
			<span class="text-2xl font-black text-war-accent">{percent}%</span>
		</div>

		<div class="w-full bg-war-dark rounded-full h-4 mb-4 overflow-hidden">
			<div
				class="h-full rounded-full transition-all duration-1000 {allCompleted ? 'bg-gradient-to-r from-war-accent via-amber-400 to-war-success' : 'bg-gradient-to-r from-war-accent to-amber-400'}"
				style="width: {percent}%"
			></div>
		</div>

		<div class="grid grid-cols-3 gap-4">
			<div class="text-center bg-war-dark rounded-lg p-3">
				<p class="text-2xl font-black text-war-accent">{completedCount}/{totalModules}</p>
				<p class="text-xs text-war-muted">Modulos</p>
			</div>
			<div class="text-center bg-war-dark rounded-lg p-3">
				<p class="text-2xl font-black text-war-accent">{store.totalScore}</p>
				<p class="text-xs text-war-muted">Puntos totales</p>
			</div>
			<div class="text-center bg-war-dark rounded-lg p-3">
				<p class="text-2xl font-black text-war-accent">{store.badges.length}/{allBadges.length}</p>
				<p class="text-xs text-war-muted">Badges</p>
			</div>
		</div>
	</div>

	<!-- Score Breakdown per Module -->
	<div class="card mb-6 fade-in">
		<h2 class="text-lg font-bold mb-4">Puntuacion por Modulo</h2>
		<div class="space-y-3">
			{#each modules as mod (mod.id)}
				{@const progress = store.modules[mod.id]}
				<div class="flex items-center gap-3 bg-war-dark rounded-lg p-3">
					<span class="text-xl">{mod.icon}</span>
					<div class="flex-grow min-w-0">
						<div class="flex items-center justify-between mb-1">
							<p class="text-sm font-semibold truncate">{mod.title}</p>
							{#if progress?.completed}
								<span class="text-sm font-bold text-war-accent ml-2 flex-shrink-0">
									{progress.score}/{progress.maxScore}
								</span>
							{:else}
								<span class="text-xs text-war-muted ml-2 flex-shrink-0">No completado</span>
							{/if}
						</div>
						{#if progress?.completed}
							<div class="w-full bg-war-darker rounded-full h-1.5">
								<div
									class="h-full rounded-full transition-all duration-500 {
										(progress.score / progress.maxScore) >= 0.7 ? 'bg-war-success' :
										(progress.score / progress.maxScore) >= 0.4 ? 'bg-war-warning' :
										'bg-war-danger'
									}"
									style="width: {(progress.score / progress.maxScore) * 100}%"
								></div>
							</div>
						{:else}
							<div class="w-full bg-war-darker rounded-full h-1.5">
								<div class="h-full bg-war-border/30 rounded-full" style="width: 0%"></div>
							</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Evaluation Criteria -->
	<div class="card mb-6 fade-in">
		<h2 class="text-lg font-bold mb-2">Las 5 Competencias del IC</h2>
		<p class="text-xs text-war-muted mb-4">Evaluacion basada en tus resultados en los modulos relacionados.</p>
		<div class="space-y-3">
			{#each evaluationCriteria as criteria}
				{@const result = getCriteriaScore(criteria.relatedModules)}
				{@const passed = result.percent >= 60}
				<div class="bg-war-dark rounded-lg p-4">
					<div class="flex items-start gap-3">
						<span class="text-xl">{criteria.icon}</span>
						<div class="flex-grow">
							<div class="flex items-center justify-between mb-1">
								<p class="text-sm font-semibold">{criteria.name}</p>
								<div class="flex items-center gap-2">
									{#if completedCount > 0}
										<span class="text-xs font-bold {passed ? 'text-war-success' : 'text-war-danger'}">
											{result.percent}%
										</span>
										<span class="badge {passed ? 'bg-war-success/20 text-war-success border border-war-success/30' : 'bg-war-danger/20 text-war-danger border border-war-danger/30'}">
											{passed ? 'APTO' : 'MEJORAR'}
										</span>
									{:else}
										<span class="text-xs text-war-muted">Sin datos</span>
									{/if}
								</div>
							</div>
							<p class="text-xs text-war-muted mb-2">{criteria.description}</p>
							{#if completedCount > 0}
								<div class="w-full bg-war-darker rounded-full h-1.5">
									<div
										class="h-full rounded-full transition-all duration-500 {passed ? 'bg-war-success' : 'bg-war-danger'}"
										style="width: {result.percent}%"
									></div>
								</div>
								<p class="text-xs text-war-muted/60 mt-1">
									Modulos evaluados: {criteria.relatedModules.map(id => `M${id}`).join(', ')}
								</p>
							{/if}
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<!-- Badges -->
	<div class="card mb-6 fade-in">
		<h2 class="text-lg font-bold mb-4">Badges</h2>
		<div class="grid grid-cols-2 md:grid-cols-4 gap-3">
			{#each allBadges as badge}
				{@const earned = store.badges.find(b => b.id === badge.id)}
				<div class="text-center p-4 rounded-lg border {
					earned ? 'bg-war-accent/5 border-war-accent/30' : 'bg-war-dark border-war-border/30 opacity-50'
				}">
					<div class="text-3xl mb-2 {earned ? '' : 'grayscale'}">{badge.icon}</div>
					<p class="text-xs font-bold {earned ? 'text-war-accent' : 'text-war-muted'}">{badge.name}</p>
					<p class="text-[10px] text-war-muted mt-1">{badge.description}</p>
					{#if earned?.unlockedAt}
						<p class="text-[10px] text-war-success mt-1">
							Desbloqueado
						</p>
					{:else}
						<p class="text-[10px] text-war-muted/50 mt-1">Bloqueado</p>
					{/if}
				</div>
			{/each}
		</div>
	</div>

	<!-- Certificate -->
	{#if allCompleted && nameSubmitted}
		<div class="card mb-6 fade-in border-war-accent/40 glow-accent">
			<div class="text-center py-6">
				<div class="border-2 border-war-accent/30 rounded-xl p-8 bg-gradient-to-b from-war-accent/5 to-transparent">
					<div class="text-4xl mb-4">🎖️</div>
					<p class="text-xs text-war-accent font-semibold uppercase tracking-[0.3em] mb-4">Certificado de Completitud</p>
					<h3 class="text-2xl font-black mb-2">War Room Commander</h3>
					<p class="text-sm text-war-muted mb-6">Curso de Formacion de Incident Commanders</p>

					<div class="border-t border-b border-war-accent/20 py-4 mb-4">
						<p class="text-xs text-war-muted mb-1">Otorgado a</p>
						<p class="text-xl font-bold text-war-accent">{store.userName}</p>
					</div>

					<div class="grid grid-cols-3 gap-4 mb-6 text-center">
						<div>
							<p class="text-lg font-bold text-war-accent">{store.totalScore}</p>
							<p class="text-[10px] text-war-muted">Puntos</p>
						</div>
						<div>
							<p class="text-lg font-bold text-war-accent">{store.badges.length}</p>
							<p class="text-[10px] text-war-muted">Badges</p>
						</div>
						<div>
							<p class="text-lg font-bold text-war-accent">{totalModules}/{totalModules}</p>
							<p class="text-[10px] text-war-muted">Modulos</p>
						</div>
					</div>

					<p class="text-xs text-war-muted">
						Ha completado satisfactoriamente el programa de formacion en Incident Command,
						demostrando competencia en gestion de crisis, comunicacion bajo presion,
						toma de decisiones basada en datos, y liderazgo de equipos tecnicos.
					</p>

					<div class="mt-6 flex items-center justify-center gap-8 text-xs text-war-muted">
						<div>
							<p class="border-t border-war-border pt-2">Fecha: {today}</p>
						</div>
						<div>
							<p class="border-t border-war-border pt-2">War Room Commander Academy</p>
						</div>
					</div>

					<p class="text-[10px] text-war-muted/40 mt-4">
						Basado en frameworks de Google SRE, PagerDuty, Atlassian, NIMS/ICS, Netflix y Amazon
					</p>
				</div>
			</div>
		</div>
	{:else if allCompleted && !nameSubmitted}
		<div class="card mb-6 fade-in border-war-accent/30">
			<div class="text-center py-4">
				<p class="text-sm text-war-muted mb-3">Ingresa tu nombre arriba para generar tu certificado.</p>
			</div>
		</div>
	{/if}

	<!-- Further Learning -->
	<div class="card mb-6 fade-in">
		<h2 class="text-lg font-bold mb-2">Continua Aprendiendo</h2>
		<p class="text-xs text-war-muted mb-4">
			Recursos recomendados para profundizar en Incident Management.
		</p>
		<div class="grid md:grid-cols-2 gap-3">
			{#each furtherLearning as resource}
				<a
					href={resource.url}
					target="_blank"
					rel="noopener noreferrer"
					class="bg-war-dark rounded-lg p-3 hover:bg-war-dark/80 transition-colors group block"
				>
					<p class="text-sm font-semibold group-hover:text-war-accent transition-colors">{resource.name}</p>
					<p class="text-xs text-war-muted mt-0.5">{resource.desc}</p>
					<span class="text-[10px] text-war-accent mt-1 inline-block">Abrir enlace ↗</span>
				</a>
			{/each}
		</div>
	</div>

	<!-- Actions -->
	<div class="flex items-center justify-center gap-4 mt-8 fade-in flex-wrap">
		<a href="{base}/" class="btn-secondary">
			← Volver al Inicio
		</a>
		{#if !allCompleted}
			{@const nextModule = Math.min((store.currentModule || 0) + 1, totalModules)}
			<a href="{base}/modulo/{nextModule}" class="btn-primary">
				Continuar Modulo {nextModule} →
			</a>
		{/if}
		<button onclick={() => showReset = true} class="btn-danger text-xs">
			Reiniciar Curso
		</button>
	</div>
</div>

{#if showReset}
	<div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
		<div class="card max-w-sm mx-4">
			<h3 class="font-bold text-lg mb-2">Reiniciar el curso?</h3>
			<p class="text-sm text-war-muted mb-4">Se perdera todo tu progreso, puntuacion y badges. Esta accion no se puede deshacer.</p>
			<div class="flex gap-3">
				<button onclick={() => showReset = false} class="btn-secondary flex-1 justify-center">Cancelar</button>
				<button onclick={resetCourse} class="btn-danger flex-1 justify-center">Reiniciar</button>
			</div>
		</div>
	</div>
{/if}
