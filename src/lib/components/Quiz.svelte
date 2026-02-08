<script lang="ts">
	import { courseStore } from '$lib/stores/course';

	interface QuizOption {
		text: string;
		correct: boolean;
		explanation: string;
	}

	interface QuizQuestion {
		question: string;
		options: QuizOption[];
		source?: string;
		sourceUrl?: string;
	}

	interface Props {
		questions: QuizQuestion[];
		onComplete?: (score: number, total: number) => void;
	}

	let { questions, onComplete }: Props = $props();

	let currentIndex = $state(0);
	let selectedOption = $state<number | null>(null);
	let answered = $state(false);
	let score = $state(0);
	let finished = $state(false);
	let showExplanation = $state(false);

	const current = $derived(questions[currentIndex]);
	const isCorrect = $derived(selectedOption !== null && current.options[selectedOption]?.correct);

	function selectOption(index: number) {
		if (answered) return;
		selectedOption = index;
		answered = true;
		showExplanation = true;
		if (current.options[index].correct) score++;
	}

	function next() {
		if (currentIndex < questions.length - 1) {
			currentIndex++;
			selectedOption = null;
			answered = false;
			showExplanation = false;
		} else {
			finished = true;
			onComplete?.(score, questions.length);
		}
	}
</script>

{#if !finished}
	<div class="card fade-in">
		<div class="flex items-center justify-between mb-4">
			<span class="badge bg-war-accent/20 text-war-accent border border-war-accent/30">
				Pregunta {currentIndex + 1} de {questions.length}
			</span>
			<span class="text-sm text-war-muted">{score} correctas</span>
		</div>

		<h3 class="text-lg font-bold mb-6">{current.question}</h3>

		<div class="space-y-3">
			{#each current.options as option, i}
				<button
					onclick={() => selectOption(i)}
					disabled={answered}
					class="w-full text-left p-4 rounded-lg border transition-all duration-200 {
						answered && option.correct
							? 'border-war-success bg-war-success/10 text-war-success'
							: answered && selectedOption === i && !option.correct
								? 'border-war-danger bg-war-danger/10 text-war-danger'
								: answered
									? 'border-war-border/50 text-war-muted/60 cursor-not-allowed'
									: 'border-war-border hover:border-war-accent/50 hover:bg-war-accent/5 cursor-pointer'
					}"
				>
					<div class="flex items-start gap-3">
						<span class="flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold {
							answered && option.correct ? 'border-war-success text-war-success' :
							answered && selectedOption === i && !option.correct ? 'border-war-danger text-war-danger' :
							'border-war-border text-war-muted'
						}">
							{String.fromCharCode(65 + i)}
						</span>
						<span class="pt-0.5">{option.text}</span>
					</div>
				</button>
			{/each}
		</div>

		{#if showExplanation && selectedOption !== null}
			<div class="mt-4 p-4 rounded-lg border {isCorrect ? 'border-war-success/30 bg-war-success/5' : 'border-war-danger/30 bg-war-danger/5'} fade-in">
				<p class="text-sm font-semibold mb-1 {isCorrect ? 'text-war-success' : 'text-war-danger'}">
					{isCorrect ? '¡Correcto!' : 'Incorrecto'}
				</p>
				<p class="text-sm text-war-muted">{current.options[selectedOption].explanation}</p>
				{#if current.source}
					<p class="text-xs text-war-muted/60 mt-2">
						Fuente: <a href={current.sourceUrl} target="_blank" rel="noopener" class="underline hover:text-war-accent">{current.source}</a>
					</p>
				{/if}
			</div>

			<button onclick={next} class="btn-primary mt-4 w-full justify-center">
				{currentIndex < questions.length - 1 ? 'Siguiente Pregunta →' : 'Ver Resultados'}
			</button>
		{/if}
	</div>
{:else}
	<div class="card text-center fade-in">
		<div class="text-5xl mb-4">{score >= questions.length * 0.7 ? '🎉' : '📚'}</div>
		<h3 class="text-xl font-bold mb-2">
			{score >= questions.length * 0.7 ? '¡Excelente trabajo!' : 'Sigue practicando'}
		</h3>
		<p class="text-war-muted mb-4">
			Obtuviste <span class="text-war-accent font-bold">{score}</span> de <span class="font-bold">{questions.length}</span> correctas
		</p>
		<div class="w-full bg-war-dark rounded-full h-3 mb-4">
			<div
				class="h-full rounded-full transition-all duration-1000 {score >= questions.length * 0.7 ? 'bg-war-success' : 'bg-war-warning'}"
				style="width: {(score / questions.length) * 100}%"
			></div>
		</div>
	</div>
{/if}
