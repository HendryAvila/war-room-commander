<script lang="ts">
	export interface ScenarioNode {
		id: string;
		narrative: string;
		image?: string;
		choices?: ScenarioChoice[];
		outcome?: ScenarioOutcome;
	}

	export interface ScenarioChoice {
		text: string;
		nextId: string;
		points: number;
		feedback?: string;
	}

	export interface ScenarioOutcome {
		title: string;
		description: string;
		score: number;
		maxScore: number;
		grade: 'excellent' | 'good' | 'needs-work' | 'critical';
		lessons: string[];
	}

	interface Props {
		nodes: Record<string, ScenarioNode>;
		startId: string;
		title: string;
		onComplete?: (score: number, maxScore: number) => void;
	}

	let { nodes, startId, title, onComplete }: Props = $props();

	let currentId = $state(startId);
	let totalPoints = $state(0);
	let history = $state<string[]>([]);
	let selectedChoice = $state<number | null>(null);
	let showFeedback = $state(false);
	let feedbackText = $state('');
	let feedbackPoints = $state(0);

	const current = $derived(nodes[currentId]);
	const isEnd = $derived(!!current?.outcome);

	function choose(index: number) {
		if (showFeedback) return;
		const choice = current.choices![index];
		selectedChoice = index;
		feedbackText = choice.feedback ?? '';
		feedbackPoints = choice.points;
		totalPoints += choice.points;
		showFeedback = true;
	}

	function proceed() {
		const choice = current.choices![selectedChoice!];
		history = [...history, currentId];
		currentId = choice.nextId;
		selectedChoice = null;
		showFeedback = false;
		feedbackText = '';

		const next = nodes[choice.nextId];
		if (next?.outcome) {
			onComplete?.(totalPoints, next.outcome.maxScore);
		}
	}

	const gradeColors: Record<string, string> = {
		excellent: 'text-war-success border-war-success',
		good: 'text-war-accent border-war-accent',
		'needs-work': 'text-war-warning border-war-warning',
		critical: 'text-war-danger border-war-danger'
	};

	const gradeLabels: Record<string, string> = {
		excellent: 'Excelente',
		good: 'Buen Trabajo',
		'needs-work': 'Necesita Mejora',
		critical: 'Crítico'
	};
</script>

<div class="card fade-in">
	{#if !isEnd}
		<div class="flex items-center gap-2 mb-4">
			<span class="badge bg-war-info/20 text-war-info border border-war-info/30">{title}</span>
			<span class="text-xs text-war-muted">Paso {history.length + 1}</span>
		</div>

		<div class="prose prose-invert max-w-none mb-6">
			<p class="text-war-text leading-relaxed whitespace-pre-line">{current.narrative}</p>
		</div>

		{#if current.choices && !showFeedback}
			<div class="space-y-3">
				<p class="text-sm text-war-accent font-semibold uppercase tracking-wider">¿Qué haces?</p>
				{#each current.choices as choice, i}
					<button
						onclick={() => choose(i)}
						class="w-full text-left p-4 rounded-lg border border-war-border hover:border-war-accent/50 hover:bg-war-accent/5 transition-all duration-200 cursor-pointer"
					>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-7 h-7 rounded-full border border-war-accent/50 flex items-center justify-center text-xs font-bold text-war-accent">
								{i + 1}
							</span>
							<span>{choice.text}</span>
						</div>
					</button>
				{/each}
			</div>
		{/if}

		{#if showFeedback}
			<div class="p-4 rounded-lg border {feedbackPoints >= 2 ? 'border-war-success/30 bg-war-success/5' : feedbackPoints >= 1 ? 'border-war-warning/30 bg-war-warning/5' : 'border-war-danger/30 bg-war-danger/5'} fade-in mb-4">
				<div class="flex items-center gap-2 mb-1">
					<span class="text-sm font-bold {feedbackPoints >= 2 ? 'text-war-success' : feedbackPoints >= 1 ? 'text-war-warning' : 'text-war-danger'}">
						{feedbackPoints >= 2 ? '¡Buena decisión!' : feedbackPoints >= 1 ? 'Aceptable, pero...' : 'Decisión riesgosa'}
					</span>
					<span class="text-xs text-war-muted">+{feedbackPoints} pts</span>
				</div>
				{#if feedbackText}
					<p class="text-sm text-war-muted">{feedbackText}</p>
				{/if}
			</div>
			<button onclick={proceed} class="btn-primary w-full justify-center">
				Continuar →
			</button>
		{/if}

	{:else if current.outcome}
		<div class="text-center fade-in">
			<div class="text-5xl mb-4">
				{current.outcome.grade === 'excellent' ? '🏆' : current.outcome.grade === 'good' ? '👍' : current.outcome.grade === 'needs-work' ? '📝' : '⚠️'}
			</div>
			<h3 class="text-xl font-bold mb-1">{current.outcome.title}</h3>
			<span class="inline-block px-3 py-1 rounded-full text-sm font-bold border mb-4 {gradeColors[current.outcome.grade]}">
				{gradeLabels[current.outcome.grade]}
			</span>
			<p class="text-war-muted mb-4">{current.outcome.description}</p>

			<div class="text-left space-y-2 mb-4">
				<p class="text-sm font-semibold text-war-accent uppercase tracking-wider">Lecciones Clave:</p>
				{#each current.outcome.lessons as lesson}
					<div class="flex items-start gap-2 text-sm text-war-muted">
						<span class="text-war-accent mt-0.5">→</span>
						<span>{lesson}</span>
					</div>
				{/each}
			</div>

			<div class="text-sm text-war-muted">
				Puntuación: <span class="text-war-accent font-bold">{totalPoints}</span> / {current.outcome.maxScore}
			</div>
		</div>
	{/if}
</div>
