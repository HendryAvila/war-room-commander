<script lang="ts">
	import { base } from '$app/paths';
	import Quiz from '$lib/components/Quiz.svelte';
	import ModuleNav from '$lib/components/ModuleNav.svelte';
	import VocabularyFloat from '$lib/components/VocabularyFloat.svelte';
	import SourcesSection from '$lib/components/SourcesSection.svelte';
	import BadgeNotification from '$lib/components/BadgeNotification.svelte';
	import { courseStore, allBadges } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';

	const mod = modules.find(m => m.id === 6)!;

	// State
	let currentSection = $state(0);
	let scenarioAAnswer = $state<number | null>(null);
	let scenarioBAnswer = $state<number | null>(null);
	let scenarioCAnswer = $state<number | null>(null);
	let pollingExerciseDone = $state(false);
	let pollingChoice = $state<number | null>(null);
	let breathingActive = $state(false);
	let breathingPhase = $state<'inhale' | 'hold1' | 'exhale' | 'hold2'>('inhale');
	let breathingCycle = $state(0);
	let breathingInterval: ReturnType<typeof setInterval> | null = null;
	let quizScore = $state(0);
	let quizDone = $state(false);
	let showBadge = $state(false);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);
	let roleplayScore = $state(0);

	const totalSections = 6;
	const maxRoleplayScore = 6;
	const maxQuizScore = 4;
	const maxScore = maxRoleplayScore + maxQuizScore;

	courseStore.startModule(6);

	// Scenario feedback
	const scenarioAFeedback = [
		{ type: 'bad' as const, text: 'Incorrecto. Si haces todo lo que dice un ejecutivo sin cuestionarlo, pierdes tu autoridad como IC. El equipo dejara de confiar en tus decisiones porque cualquier ejecutivo puede anularlas.' },
		{ type: 'correct' as const, text: 'Correcto. Esta es la respuesta que recomienda PagerDuty. Al preguntar "Desea tomar el comando?", le das la oportunidad de asumir la responsabilidad completa. El 99% de los ejecutivos dira que no. Entonces estableces: si no tomas el comando, por favor no interfieras.' },
		{ type: 'bad' as const, text: 'Incorrecto. Ignorar a un ejecutivo no resuelve nada. Escalara por otros canales, creara tension en el equipo, y perderas un aliado potencial. Mejor enfrentarlo directamente con respeto.' }
	];

	const scenarioBFeedback = [
		{ type: 'bad' as const, text: 'Incorrecto. Si dejas de resolver el incidente para compilar un reporte, estas priorizando la politica sobre los usuarios. El incidente es tu prioridad #1.' },
		{ type: 'correct' as const, text: 'Correcto. Esta frase es casi textual de la documentacion de PagerDuty. Establece la realidad: hay un costo de oportunidad. No puedes hacer ambas cosas. El incidente SIEMPRE tiene prioridad.' },
		{ type: 'acceptable' as const, text: 'Aceptable pero no ideal. "Espera" sin contexto puede parecer grosero y no le da al ejecutivo una expectativa clara. Mejor explicar POR QUE no puedes atenderlo ahora y CUANDO recibira informacion.' }
	];

	const scenarioCFeedback = [
		{ type: 'bad' as const, text: 'Incorrecto. Si dejas que continue, la disruption afecta a todo el equipo. Otros ingenieros se distraen, la comunicacion se rompe, y el incidente se extiende.' },
		{ type: 'correct' as const, text: 'Correcto. Directo, claro, y con una consecuencia definida. PagerDuty recomienda que el IC tenga autoridad absoluta sobre quien esta en la llamada. Si alguien es disruptivo, primero se le advierte, luego se le remueve.' },
		{ type: 'bad' as const, text: 'Incorrecto. Mutear a alguien sin decirle es pasivo-agresivo y crea desconfianza. La persona no sabe que fue muteada, el resto del equipo ve la accion sin contexto, y no se resuelve el comportamiento de fondo.' }
	];

	function selectScenarioA(index: number) {
		if (scenarioAAnswer !== null) return;
		scenarioAAnswer = index;
		if (index === 1) roleplayScore += 2;
	}

	function selectScenarioB(index: number) {
		if (scenarioBAnswer !== null) return;
		scenarioBAnswer = index;
		if (index === 1) roleplayScore += 2;
	}

	function selectScenarioC(index: number) {
		if (scenarioCAnswer !== null) return;
		scenarioCAnswer = index;
		if (index === 1) roleplayScore += 2;
	}

	function selectPolling(index: number) {
		if (pollingExerciseDone) return;
		pollingChoice = index;
		pollingExerciseDone = true;
	}

	function startBreathing() {
		breathingActive = true;
		breathingCycle = 0;
		breathingPhase = 'inhale';
		let step = 0;

		breathingInterval = setInterval(() => {
			step++;
			const position = step % 16;

			if (position < 4) {
				breathingPhase = 'inhale';
			} else if (position < 8) {
				breathingPhase = 'hold1';
			} else if (position < 12) {
				breathingPhase = 'exhale';
			} else {
				breathingPhase = 'hold2';
			}

			if (position === 0) {
				breathingCycle++;
			}

			if (breathingCycle >= 4) {
				if (breathingInterval) clearInterval(breathingInterval);
				breathingActive = false;
			}
		}, 1000);
	}

	function stopBreathing() {
		if (breathingInterval) clearInterval(breathingInterval);
		breathingActive = false;
	}

	function onQuizComplete(score: number, total: number) {
		quizScore = score;
		quizDone = true;
		const finalScore = roleplayScore + quizScore;
		courseStore.completeModule(6, finalScore, maxScore);

		const badge = allBadges.find(b => b.id === 'no-means-no')!;
		courseStore.unlockBadge(badge);
		earnedBadge = badge;
		showBadge = true;
	}

	const quizQuestions = [
		{
			question: 'Segun PagerDuty, cual es la respuesta correcta cuando un ejecutivo intenta tomar decisiones durante tu incidente?',
			options: [
				{ text: 'Hacer lo que dice porque tiene mas autoridad', correct: false, explanation: 'Incorrecto. El IC tiene autoridad absoluta durante el incidente, independientemente de la jerarquia organizacional.' },
				{ text: 'Preguntarle si desea tomar el comando del incidente', correct: true, explanation: 'Correcto. Esta es la respuesta documentada por PagerDuty. Si acepta, le transfieres el comando formalmente. Si no, le pides que no interfiera.' },
				{ text: 'Escalar con tu manager para que maneje al ejecutivo', correct: false, explanation: 'Incorrecto. Escalar a otro manager durante un incidente activo pierde tiempo y no resuelve la situacion inmediata.' },
				{ text: 'Cerrar el canal para que no pueda entrar', correct: false, explanation: 'Incorrecto. Los canales de incidentes deben ser accesibles. El problema no es su presencia, sino su interferencia.' }
			],
			source: 'PagerDuty - IC Training',
			sourceUrl: 'https://response.pagerduty.com/training/incident_commander/'
		},
		{
			question: 'Cuando hay opiniones conflictivas sobre la causa raiz durante un incidente, el IC debe:',
			options: [
				{ text: 'Votar democraticamente entre las opciones', correct: false, explanation: 'Incorrecto. Votar genera ganadores y perdedores. La persona cuya opcion "perdio" puede desengancharse.' },
				{ text: 'Hacer polling: proponer una accion y pedir objeciones ("alguien ve un problema con esto?")', correct: true, explanation: 'Correcto. El polling busca objeciones, no votos. "Propongo X. Alguien ve un problema?" Si nadie objeta, se procede. Si alguien objeta, se discute la objecion especifica.' },
				{ text: 'Ir con la opinion del ingeniero mas senior', correct: false, explanation: 'Incorrecto. La seniority no determina quien tiene razon durante un incidente. Los datos y la evidencia son los que guian las decisiones.' },
				{ text: 'Investigar todas las opciones en paralelo sin limite de tiempo', correct: false, explanation: 'Incorrecto. Sin time-boxing, las investigaciones se extienden indefinidamente. Siempre necesitas limites de tiempo claros.' }
			],
			source: 'PagerDuty - Anti-Patterns',
			sourceUrl: 'https://response.pagerduty.com/resources/anti_patterns/'
		},
		{
			question: 'Cual de estas es una razon VALIDA para transferir el comando del IC?',
			options: [
				{ text: 'Un manager mas senior llega al incidente', correct: false, explanation: 'Incorrecto. La seniority NUNCA es razon para transferir el comando. El IC actual tiene el contexto del incidente.' },
				{ text: 'El IC lleva 4 horas y esta fatigado', correct: true, explanation: 'Correcto. La fatiga cognitiva es una razon valida y documentada para transferir el comando. Despues de varias horas, la capacidad de toma de decisiones se degrada significativamente.' },
				{ text: 'Alguien con mas experiencia en el sistema afectado se ofrece', correct: false, explanation: 'Incorrecto. Esa persona debe ser SME (Subject Matter Expert), no IC. El IC coordina; los SMEs investigan y ejecutan.' },
				{ text: 'El CEO pide que alguien mas se haga cargo', correct: false, explanation: 'Incorrecto. Ni siquiera el CEO deberia cambiar al IC durante un incidente. Si quiere asumir, se le ofrece el comando completo con el briefing correspondiente.' }
			],
			source: 'PagerDuty - Incident Commander',
			sourceUrl: 'https://response.pagerduty.com/training/incident_commander/'
		},
		{
			question: 'La tecnica de Box Breathing (4-4-4-4) se usa durante incidentes para:',
			options: [
				{ text: 'Ganar tiempo mientras piensas en una excusa', correct: false, explanation: 'No es una tecnica de procrastinacion. Es una herramienta de regulacion emocional.' },
				{ text: 'Activar el sistema nervioso parasimpatico y reducir el cortisol, permitiendo pensar con mas claridad', correct: true, explanation: 'Correcto. Box Breathing activa la respuesta de relajacion del sistema nervioso parasimpatico. Usado por Navy SEALs, bomberos, y ahora por Incident Commanders para mantener la calma bajo presion.' },
				{ text: 'Demostrar al equipo que estas calmado aunque no lo estes', correct: false, explanation: 'No es teatro. Es una tecnica real de regulacion fisiologica que tiene efectos medibles en la frecuencia cardiaca y los niveles de cortisol.' },
				{ text: 'Meditar durante el incidente para tener mejor energia', correct: false, explanation: 'No es meditacion. Es una tecnica rapida (1-2 minutos) de regulacion fisiologica que se puede hacer mientras sigues coordinando.' }
			],
			source: 'Stress Inoculation Training Research',
			sourceUrl: 'https://www.tac-med.org/post/simulating-stress-how-realistic-training-prepares-you-for-real-emergencies'
		}
	];

	const breathingLabels: Record<string, string> = {
		inhale: 'INHALA',
		hold1: 'MANTEN',
		exhale: 'EXHALA',
		hold2: 'MANTEN'
	};

	const breathingColors: Record<string, string> = {
		inhale: 'text-war-info',
		hold1: 'text-war-accent',
		exhale: 'text-war-success',
		hold2: 'text-war-accent'
	};
</script>

<svelte:head>
	<title>Modulo 6: {mod.title} — War Room Commander</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 py-8">
	<!-- Header -->
	<div class="mb-8 fade-in">
		<div class="flex items-center gap-3 mb-4">
			<span class="text-3xl">{mod.icon}</span>
			<div>
				<div class="flex items-center gap-2">
					<span class="badge bg-war-accent/20 text-war-accent border border-war-accent/30">Modulo 6</span>
					<span class="badge bg-war-dark text-war-muted border border-war-border">{mod.duration}</span>
					<span class="badge bg-war-info/20 text-war-info border border-war-info/30">{mod.type}</span>
				</div>
				<h1 class="text-2xl font-black mt-1">{mod.title}</h1>
				<p class="text-war-muted text-sm">{mod.subtitle}</p>
			</div>
		</div>
	</div>

	<!-- Section Navigation -->
	<div class="flex flex-wrap gap-2 mb-6">
		{#each ['Executive Swoop', 'Escenarios', 'Polling', 'Transferencia', 'Respiracion', 'Quiz'] as section, i}
			<button
				onclick={() => currentSection = i}
				class="text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer {
					currentSection === i
						? 'bg-war-accent/20 border-war-accent/50 text-war-accent'
						: 'border-war-border text-war-muted hover:border-war-accent/30'
				}"
			>
				{section}
			</button>
		{/each}
	</div>

	<!-- SECTION 0: What is Executive Swoop -->
	{#if currentSection === 0}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-danger">Que es el Executive Swoop?</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					El <span class="text-war-text font-semibold">Executive Swoop</span> (o "Swooping") ocurre cuando un ejecutivo
					o superior entra al War Room durante un incidente activo e intenta tomar control de las decisiones
					sin tener el contexto completo de la situacion.
				</p>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-xs text-war-danger font-semibold uppercase tracking-wider mb-3">Senales de un Executive Swoop</p>
					<div class="space-y-3">
						<div class="flex items-start gap-3">
							<span class="text-war-danger text-sm mt-0.5">1.</span>
							<div>
								<p class="text-sm font-semibold">"Hagan rollback de TODO ahora"</p>
								<p class="text-xs text-war-muted">Ordena acciones sin entender la causa raiz</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="text-war-danger text-sm mt-0.5">2.</span>
							<div>
								<p class="text-sm font-semibold">"Necesito un reporte completo en 5 minutos"</p>
								<p class="text-xs text-war-muted">Exige informacion que distrae del incidente</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="text-war-danger text-sm mt-0.5">3.</span>
							<div>
								<p class="text-sm font-semibold">"No, hagan esto en vez de eso"</p>
								<p class="text-xs text-war-muted">Anula decisiones del IC sin contexto</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="text-war-danger text-sm mt-0.5">4.</span>
							<div>
								<p class="text-sm font-semibold">"Quien esta a cargo? Yo me encargo"</p>
								<p class="text-xs text-war-muted">Intenta tomar el comando sin transferencia formal</p>
							</div>
						</div>
					</div>
				</div>

				<div class="bg-war-info/5 border border-war-info/20 rounded-lg p-4">
					<p class="text-xs text-war-info font-semibold uppercase tracking-wider mb-2">Lo que dice PagerDuty</p>
					<blockquote class="text-sm text-war-muted italic border-l-2 border-war-info/30 pl-3">
						"Si un ejecutivo entra y empieza a dar ordenes, el IC debe preguntar directamente:
						'Desea tomar el comando de este incidente?' Si la respuesta es no, entonces debe
						permitir que el IC continue sin interferencia."
					</blockquote>
					<p class="text-xs text-war-muted mt-2">
						Fuente: <a href="https://response.pagerduty.com/training/incident_commander/" target="_blank" rel="noopener" class="text-war-info underline">PagerDuty IC Training</a>
					</p>
				</div>
			</div>

			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-3">Por que sucede?</h3>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					Los ejecutivos no lo hacen por maldad. Generalmente actuan por:
				</p>
				<div class="grid md:grid-cols-2 gap-3">
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Presion del negocio</p>
						<p class="text-xs text-war-muted">Ven el impacto en revenue/usuarios y quieren resolverlo rapido</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Falta de visibilidad</p>
						<p class="text-xs text-war-muted">No saben que esta pasando y la incertidumbre les genera ansiedad</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Responsabilidad percibida</p>
						<p class="text-xs text-war-muted">Sienten que SI ELLOS no actuan, nadie lo hara</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Habito de mando</p>
						<p class="text-xs text-war-muted">Estan acostumbrados a dar ordenes y se les dificulta soltar</p>
					</div>
				</div>
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 1} class="btn-primary">
					Practicar Escenarios →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 1: Interactive Role-play Scenarios -->
	{#if currentSection === 1}
		<div class="space-y-6 fade-in">
			<!-- Scenario A -->
			<div class="card">
				<div class="flex items-center gap-2 mb-3">
					<span class="badge bg-war-danger/20 text-war-danger border border-war-danger/30">Escenario A</span>
					<span class="text-sm font-bold">Ejecutivo intenta anular al IC</span>
				</div>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-sm text-war-muted leading-relaxed">
						<span class="text-war-text font-semibold">Situacion:</span> Estas coordinando un incidente SEV-2.
						Tu equipo esta investigando la causa raiz. De repente, el Director de Ingenieria entra al canal y escribe:
					</p>
					<div class="mt-3 bg-war-card rounded-lg p-3 border border-war-border">
						<p class="text-xs text-war-muted mb-1">Director de Ingenieria:</p>
						<p class="text-sm italic">"Esto esta tardando demasiado. Reinicien todos los servicios. Eso deberia arreglarlo. Haganlo ya."</p>
					</div>
				</div>

				<p class="text-xs text-war-accent font-semibold uppercase tracking-wider mb-3">Como respondes?</p>

				<div class="space-y-2">
					{#each [
						'Hacer lo que dice inmediatamente. Es el director, sabe lo que hace.',
						'"Director, desea tomar el comando de este incidente? Si la respuesta es no, le pido que nos permita continuar con la investigacion. Le enviare un update en 5 minutos."',
						'Ignorar el mensaje y seguir coordinando.'
					] as option, i}
						<button
							onclick={() => selectScenarioA(i)}
							disabled={scenarioAAnswer !== null}
							class="w-full text-left p-3 rounded-lg border text-sm transition-all {
								scenarioAAnswer === i && scenarioAFeedback[i].type === 'correct'
									? 'border-war-success/50 bg-war-success/10 text-war-success'
									: scenarioAAnswer === i && scenarioAFeedback[i].type === 'bad'
										? 'border-war-danger/50 bg-war-danger/10 text-war-danger'
										: scenarioAAnswer !== null
											? 'border-war-border/30 text-war-muted/50 cursor-not-allowed'
											: 'border-war-border hover:border-war-accent/50 cursor-pointer'
							}"
						>
							<div class="flex items-start gap-2">
								<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
									scenarioAAnswer === i && scenarioAFeedback[i].type === 'correct' ? 'border-war-success text-war-success' :
									scenarioAAnswer === i ? 'border-war-danger text-war-danger' : 'border-war-border text-war-muted'
								}">{i + 1}</span>
								<span>{option}</span>
							</div>
						</button>
					{/each}
				</div>

				{#if scenarioAAnswer !== null}
					<div class="mt-3 p-3 rounded-lg border fade-in {
						scenarioAFeedback[scenarioAAnswer].type === 'correct' ? 'border-war-success/30 bg-war-success/5' : 'border-war-danger/30 bg-war-danger/5'
					}">
						<p class="text-sm text-war-muted">{scenarioAFeedback[scenarioAAnswer].text}</p>
					</div>
				{/if}
			</div>

			<!-- Scenario B -->
			<div class="card">
				<div class="flex items-center gap-2 mb-3">
					<span class="badge bg-war-warning/20 text-war-warning border border-war-warning/30">Escenario B</span>
					<span class="text-sm font-bold">Ejecutivo exige informacion durante incidente activo</span>
				</div>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-sm text-war-muted leading-relaxed">
						<span class="text-war-text font-semibold">Situacion:</span> El incidente lleva 15 minutos.
						Estan haciendo progreso en la investigacion. El VP de Producto entra al canal:
					</p>
					<div class="mt-3 bg-war-card rounded-lg p-3 border border-war-border">
						<p class="text-xs text-war-muted mb-1">VP de Producto:</p>
						<p class="text-sm italic">"Necesito un reporte detallado del impacto en los proximos 5 minutos para la junta con el CEO. Incluyan metricas de usuarios afectados, revenue perdido, y timeline."</p>
					</div>
				</div>

				<p class="text-xs text-war-accent font-semibold uppercase tracking-wider mb-3">Como respondes?</p>

				<div class="space-y-2">
					{#each [
						'Dejar todo y compilar el reporte. El CEO lo necesita.',
						'"Podemos conseguirte esa informacion O resolver el incidente. No ambas cosas al mismo tiempo. El incidente tiene prioridad. Te enviaremos un resumen cuando estabilicemos."',
						'"Espera, estamos ocupados."'
					] as option, i}
						<button
							onclick={() => selectScenarioB(i)}
							disabled={scenarioBAnswer !== null}
							class="w-full text-left p-3 rounded-lg border text-sm transition-all {
								scenarioBAnswer === i && scenarioBFeedback[i].type === 'correct'
									? 'border-war-success/50 bg-war-success/10 text-war-success'
									: scenarioBAnswer === i && scenarioBFeedback[i].type === 'acceptable'
										? 'border-war-warning/50 bg-war-warning/10 text-war-warning'
										: scenarioBAnswer === i
											? 'border-war-danger/50 bg-war-danger/10 text-war-danger'
											: scenarioBAnswer !== null
												? 'border-war-border/30 text-war-muted/50 cursor-not-allowed'
												: 'border-war-border hover:border-war-accent/50 cursor-pointer'
							}"
						>
							<div class="flex items-start gap-2">
								<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
									scenarioBAnswer === i && scenarioBFeedback[i].type === 'correct' ? 'border-war-success text-war-success' :
									scenarioBAnswer === i && scenarioBFeedback[i].type === 'acceptable' ? 'border-war-warning text-war-warning' :
									scenarioBAnswer === i ? 'border-war-danger text-war-danger' : 'border-war-border text-war-muted'
								}">{i + 1}</span>
								<span>{option}</span>
							</div>
						</button>
					{/each}
				</div>

				{#if scenarioBAnswer !== null}
					<div class="mt-3 p-3 rounded-lg border fade-in {
						scenarioBFeedback[scenarioBAnswer].type === 'correct' ? 'border-war-success/30 bg-war-success/5' :
						scenarioBFeedback[scenarioBAnswer].type === 'acceptable' ? 'border-war-warning/30 bg-war-warning/5' :
						'border-war-danger/30 bg-war-danger/5'
					}">
						<p class="text-sm text-war-muted">{scenarioBFeedback[scenarioBAnswer].text}</p>
					</div>
				{/if}
			</div>

			<!-- Scenario C -->
			<div class="card">
				<div class="flex items-center gap-2 mb-3">
					<span class="badge bg-war-info/20 text-war-info border border-war-info/30">Escenario C</span>
					<span class="text-sm font-bold">Miembro del equipo disruptivo</span>
				</div>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-sm text-war-muted leading-relaxed">
						<span class="text-war-text font-semibold">Situacion:</span> En la llamada de incidentes,
						un ingeniero empieza a discutir agresivamente con otro sobre la causa raiz.
						La discusion se esta calentando y el resto del equipo se quedo en silencio.
					</p>
					<div class="mt-3 bg-war-card rounded-lg p-3 border border-war-border">
						<p class="text-xs text-war-muted mb-1">Ingeniero A:</p>
						<p class="text-sm italic mb-2">"Esto es OBVIO que fue por tu deploy, no entiendo como no lo ves!"</p>
						<p class="text-xs text-war-muted mb-1">Ingeniero B:</p>
						<p class="text-sm italic">"Eso es ridiculo, mi deploy paso todas las pruebas. El problema es tu servicio que esta mal hecho!"</p>
					</div>
				</div>

				<p class="text-xs text-war-accent font-semibold uppercase tracking-wider mb-3">Como IC, que haces?</p>

				<div class="space-y-2">
					{#each [
						'Dejar que se resuelva solo. A veces la friccion genera buenas ideas.',
						'"Ambos, estan siendo disruptivos. Por favor detengan esta discusion. Necesitamos datos, no opiniones. Si continuan, tendre que removerlos de la llamada. Pedro, que dicen las metricas?"',
						'Mutear a ambos sin decir nada y continuar con los demas.'
					] as option, i}
						<button
							onclick={() => selectScenarioC(i)}
							disabled={scenarioCAnswer !== null}
							class="w-full text-left p-3 rounded-lg border text-sm transition-all {
								scenarioCAnswer === i && scenarioCFeedback[i].type === 'correct'
									? 'border-war-success/50 bg-war-success/10 text-war-success'
									: scenarioCAnswer === i
										? 'border-war-danger/50 bg-war-danger/10 text-war-danger'
										: scenarioCAnswer !== null
											? 'border-war-border/30 text-war-muted/50 cursor-not-allowed'
											: 'border-war-border hover:border-war-accent/50 cursor-pointer'
							}"
						>
							<div class="flex items-start gap-2">
								<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
									scenarioCAnswer === i && scenarioCFeedback[i].type === 'correct' ? 'border-war-success text-war-success' :
									scenarioCAnswer === i ? 'border-war-danger text-war-danger' : 'border-war-border text-war-muted'
								}">{i + 1}</span>
								<span>{option}</span>
							</div>
						</button>
					{/each}
				</div>

				{#if scenarioCAnswer !== null}
					<div class="mt-3 p-3 rounded-lg border fade-in {
						scenarioCFeedback[scenarioCAnswer].type === 'correct' ? 'border-war-success/30 bg-war-success/5' : 'border-war-danger/30 bg-war-danger/5'
					}">
						<p class="text-sm text-war-muted">{scenarioCFeedback[scenarioCAnswer].text}</p>
					</div>
				{/if}
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 2} class="btn-primary">
					Aprender Polling →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 2: Polling vs Voting -->
	{#if currentSection === 2}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Polling vs. Voting: Manejar Opiniones Conflictivas</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					Cuando hay desacuerdo en el equipo sobre que hacer, muchos ICs cometen el error de
					<span class="text-war-danger font-semibold">votar</span>. La votacion crea ganadores y perdedores.
					En su lugar, el IC usa <span class="text-war-success font-semibold">polling</span>.
				</p>

				<div class="grid md:grid-cols-2 gap-4 mb-4">
					<div class="bg-war-danger/5 border border-war-danger/20 rounded-lg p-4">
						<p class="text-sm font-bold text-war-danger mb-2">Voting (Anti-patron)</p>
						<p class="text-xs text-war-muted mb-2">"Levanten la mano los que quieren hacer rollback."</p>
						<ul class="text-xs text-war-muted space-y-1">
							<li>- Crea facciones en el equipo</li>
							<li>- La minoria se desconecta</li>
							<li>- No busca la mejor decision</li>
							<li>- Presion social influye el voto</li>
						</ul>
					</div>
					<div class="bg-war-success/5 border border-war-success/20 rounded-lg p-4">
						<p class="text-sm font-bold text-war-success mb-2">Polling (Mejor practica)</p>
						<p class="text-xs text-war-muted mb-2">"Propongo hacer rollback. Alguien ve un problema?"</p>
						<ul class="text-xs text-war-muted space-y-1">
							<li>+ El IC propone, el equipo valida</li>
							<li>+ Busca objeciones especificas</li>
							<li>+ Quien objeta, debe explicar por que</li>
							<li>+ Si nadie objeta, se procede</li>
						</ul>
					</div>
				</div>
			</div>

			<!-- Interactive Polling Exercise -->
			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-3">Ejercicio: Practica el Polling</h3>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-sm text-war-muted leading-relaxed">
						<span class="text-war-text font-semibold">Situacion:</span> Tu equipo encontro que un memory leak esta causando el incidente.
						Hay dos opciones posibles:
					</p>
					<ul class="mt-2 space-y-1 text-sm text-war-muted">
						<li>A) Reiniciar los pods afectados (rapido, pero podria perder requests en vuelo)</li>
						<li>B) Escalar horizontalmente para absorber la carga mientras se aplica un fix (mas lento, pero sin perdida)</li>
					</ul>
					<p class="text-sm text-war-muted mt-2">Tu, como IC, crees que la opcion A es mejor.</p>
				</div>

				<p class="text-xs text-war-accent font-semibold uppercase tracking-wider mb-3">Como lo propones al equipo?</p>

				<div class="space-y-2">
					{#each [
						'"Votemos: quien prefiere reiniciar pods y quien prefiere escalar?"',
						'"Propongo reiniciar los pods afectados con rolling restart para minimizar requests perdidos. Alguien ve un problema con este approach?"',
						'"Vamos a reiniciar los pods. Es lo mas rapido. Ya, haganlo."'
					] as option, i}
						<button
							onclick={() => selectPolling(i)}
							disabled={pollingExerciseDone}
							class="w-full text-left p-3 rounded-lg border text-sm transition-all {
								pollingExerciseDone && i === 1 && pollingChoice === 1
									? 'border-war-success/50 bg-war-success/10 text-war-success'
									: pollingExerciseDone && pollingChoice === i && i !== 1
										? 'border-war-danger/50 bg-war-danger/10 text-war-danger'
										: pollingExerciseDone && i === 1
											? 'border-war-success/30 bg-war-success/5'
										: pollingExerciseDone
											? 'border-war-border/30 text-war-muted/50 cursor-not-allowed'
											: 'border-war-border hover:border-war-accent/50 cursor-pointer'
							}"
						>
							<div class="flex items-start gap-2">
								<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
									pollingExerciseDone && i === 1 ? 'border-war-success text-war-success' :
									pollingExerciseDone && pollingChoice === i ? 'border-war-danger text-war-danger' :
									'border-war-border text-war-muted'
								}">{i + 1}</span>
								<span>{option}</span>
							</div>
						</button>
					{/each}
				</div>

				{#if pollingExerciseDone}
					<div class="mt-3 p-3 rounded-lg border fade-in {pollingChoice === 1 ? 'border-war-success/30 bg-war-success/5' : 'border-war-danger/30 bg-war-danger/5'}">
						{#if pollingChoice === 0}
							<p class="text-sm text-war-muted">Incorrecto. Votar crea division. El IC PROPONE y pide objeciones, no pide que el equipo decida por el.</p>
						{:else if pollingChoice === 1}
							<p class="text-sm text-war-muted">Correcto. Propusiste una accion concreta con un detalle adicional (rolling restart) y pediste objeciones. Si nadie objeta, se procede. Si alguien tiene una objecion valida, se discute esa objecion puntual.</p>
						{:else}
							<p class="text-sm text-war-muted">Incorrecto. Imponer sin buscar feedback es peligroso. Tu equipo puede ver un riesgo que tu no ves. El polling no es debilidad - es inteligencia colectiva con direccion.</p>
						{/if}
					</div>
				{/if}
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 3} class="btn-primary">
					Transferencia de Comando →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 3: When to Transfer Command -->
	{#if currentSection === 3}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Cuando Transferir el Comando</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					La transferencia de comando es un proceso <span class="text-war-text font-semibold">formal y documentado</span>.
					No sucede porque alguien "mas importante" llega. Tiene razones especificas y un protocolo definido.
				</p>

				<div class="space-y-4">
					<div class="bg-war-success/5 border border-war-success/20 rounded-lg p-4">
						<p class="text-sm font-bold text-war-success mb-2">Razones VALIDAS para transferir</p>
						<div class="space-y-2">
							<div class="flex items-start gap-2">
								<span class="text-war-success mt-0.5">✓</span>
								<div>
									<p class="text-sm font-semibold">Fatiga del IC</p>
									<p class="text-xs text-war-muted">Despues de 3-4 horas, la capacidad cognitiva se degrada significativamente. Es responsabilidad del IC pedir relevo.</p>
								</div>
							</div>
							<div class="flex items-start gap-2">
								<span class="text-war-success mt-0.5">✓</span>
								<div>
									<p class="text-sm font-semibold">Cambio de turno/zona horaria</p>
									<p class="text-xs text-war-muted">En incidentes prolongados, el comando se transfiere al equipo del siguiente turno con un briefing completo.</p>
								</div>
							</div>
							<div class="flex items-start gap-2">
								<span class="text-war-success mt-0.5">✓</span>
								<div>
									<p class="text-sm font-semibold">Cambio de severidad que requiere IC diferente</p>
									<p class="text-xs text-war-muted">Un SEV-3 que escala a SEV-1 puede requerir un IC con mas experiencia en incidentes de alta severidad.</p>
								</div>
							</div>
							<div class="flex items-start gap-2">
								<span class="text-war-success mt-0.5">✓</span>
								<div>
									<p class="text-sm font-semibold">IC tiene conflicto de interes</p>
									<p class="text-xs text-war-muted">Si el componente afectado es uno que el IC desarrollo, puede transferir para mantener objectividad.</p>
								</div>
							</div>
						</div>
					</div>

					<div class="bg-war-danger/5 border border-war-danger/20 rounded-lg p-4">
						<p class="text-sm font-bold text-war-danger mb-2">Razones INVALIDAS para transferir</p>
						<div class="space-y-2">
							<div class="flex items-start gap-2">
								<span class="text-war-danger mt-0.5">✗</span>
								<div>
									<p class="text-sm font-semibold">Una persona mas senior llega</p>
									<p class="text-xs text-war-muted">Seniority NO es razon para transferir. El IC actual tiene el contexto.</p>
								</div>
							</div>
							<div class="flex items-start gap-2">
								<span class="text-war-danger mt-0.5">✗</span>
								<div>
									<p class="text-sm font-semibold">Un ejecutivo lo exige</p>
									<p class="text-xs text-war-muted">Si un ejecutivo quiere tomar el control, debe asumir el comando completo con briefing. No puede solo "dar ordenes".</p>
								</div>
							</div>
							<div class="flex items-start gap-2">
								<span class="text-war-danger mt-0.5">✗</span>
								<div>
									<p class="text-sm font-semibold">Alguien "sabe mas" del sistema afectado</p>
									<p class="text-xs text-war-muted">Esa persona debe ser SME (Subject Matter Expert), no IC. El IC coordina, los SMEs investigan.</p>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-3">Protocolo de Transferencia</h3>
				<div class="space-y-3">
					{#each [
						{ step: '1', title: 'Briefing completo', desc: 'El IC saliente explica: situacion actual, acciones tomadas, acciones pendientes, timeline, y contactos clave.' },
						{ step: '2', title: 'Transferencia verbal', desc: '"Estoy transfiriendo el comando a [nombre]. [Nombre], confirmas que aceptas el comando?"' },
						{ step: '3', title: 'Anuncio al equipo', desc: 'El nuevo IC anuncia: "Soy [nombre], nuevo IC a partir de este momento. [Resumen de la situacion]."' },
						{ step: '4', title: 'Documentacion', desc: 'Se registra la hora de la transferencia y quien entrego/recibio en el timeline del incidente.' }
					] as item}
						<div class="flex items-start gap-3 bg-war-dark rounded-lg p-3">
							<span class="flex-shrink-0 w-7 h-7 rounded-full bg-war-accent/20 flex items-center justify-center text-xs font-bold text-war-accent">{item.step}</span>
							<div>
								<p class="text-sm font-semibold">{item.title}</p>
								<p class="text-xs text-war-muted">{item.desc}</p>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 4} class="btn-primary">
					Tecnica de Respiracion →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 4: Breathing Technique -->
	{#if currentSection === 4}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Box Breathing: Tu Arma Secreta</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					La tecnica de <span class="text-war-text font-semibold">Box Breathing</span> (Respiracion de Caja) fue popularizada
					por los Navy SEALs y es usada por bomberos, pilotos, y cirujanos para mantener la calma en situaciones de alta presion.
				</p>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					Funciona porque activa el <span class="text-war-text font-semibold">sistema nervioso parasimpatico</span>,
					que reduce el cortisol (hormona del estres) y la frecuencia cardiaca. En 1-2 minutos puedes pasar de
					"modo panico" a "modo analisis".
				</p>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-xs text-war-accent font-semibold uppercase tracking-wider mb-3">El Patron 4-4-4-4</p>
					<div class="grid grid-cols-4 gap-2">
						<div class="text-center p-3 rounded-lg bg-war-info/10 border border-war-info/20">
							<p class="text-2xl mb-1">4s</p>
							<p class="text-xs text-war-info font-semibold">INHALA</p>
						</div>
						<div class="text-center p-3 rounded-lg bg-war-accent/10 border border-war-accent/20">
							<p class="text-2xl mb-1">4s</p>
							<p class="text-xs text-war-accent font-semibold">MANTEN</p>
						</div>
						<div class="text-center p-3 rounded-lg bg-war-success/10 border border-war-success/20">
							<p class="text-2xl mb-1">4s</p>
							<p class="text-xs text-war-success font-semibold">EXHALA</p>
						</div>
						<div class="text-center p-3 rounded-lg bg-war-accent/10 border border-war-accent/20">
							<p class="text-2xl mb-1">4s</p>
							<p class="text-xs text-war-accent font-semibold">MANTEN</p>
						</div>
					</div>
				</div>
			</div>

			<!-- Interactive Breathing Guide -->
			<div class="card text-center">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-4">Guia Interactiva de Respiracion</h3>

				{#if !breathingActive}
					<p class="text-sm text-war-muted mb-4">
						Pruebalo ahora. 4 ciclos, menos de 2 minutos.
						Cierra los ojos si puedes, y sigue las instrucciones en pantalla.
					</p>
					<button onclick={startBreathing} class="btn-primary">
						Comenzar Ejercicio de Respiracion
					</button>
					{#if breathingCycle >= 4}
						<div class="mt-4 p-3 rounded-lg bg-war-success/5 border border-war-success/20 fade-in">
							<p class="text-sm text-war-success font-semibold">Ejercicio completado</p>
							<p class="text-xs text-war-muted mt-1">Nota como te sientes ahora comparado con antes. Esta tecnica funciona incluso mejor bajo estres real.</p>
						</div>
					{/if}
				{:else}
					<div class="py-8">
						<!-- Breathing animation circle -->
						<div class="relative w-48 h-48 mx-auto mb-6">
							<div
								class="absolute inset-0 rounded-full border-4 transition-all duration-1000 ease-in-out {
									breathingPhase === 'inhale' ? 'border-war-info scale-110' :
									breathingPhase === 'hold1' ? 'border-war-accent scale-110' :
									breathingPhase === 'exhale' ? 'border-war-success scale-75' :
									'border-war-accent scale-75'
								}"
								style="transition: transform 4s ease-in-out, border-color 0.5s;"
							>
								<div class="absolute inset-0 flex items-center justify-center flex-col">
									<p class="text-3xl font-black {breathingColors[breathingPhase]}">
										{breathingLabels[breathingPhase]}
									</p>
									<p class="text-xs text-war-muted mt-2">
										Ciclo {breathingCycle + 1} de 4
									</p>
								</div>
							</div>
						</div>

						<button onclick={stopBreathing} class="btn-secondary text-xs">
							Detener
						</button>
					</div>
				{/if}
			</div>

			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-3">Cuando usarla durante un incidente</h3>
				<div class="space-y-2 text-sm text-war-muted">
					<div class="flex items-start gap-2">
						<span class="text-war-accent mt-0.5">→</span>
						<span>Justo despues de recibir la alerta, antes de anunciar tu rol como IC</span>
					</div>
					<div class="flex items-start gap-2">
						<span class="text-war-accent mt-0.5">→</span>
						<span>Cuando un ejecutivo te presiona y sientes la adrenalina subir</span>
					</div>
					<div class="flex items-start gap-2">
						<span class="text-war-accent mt-0.5">→</span>
						<span>Cuando el equipo discute y sientes que pierdes el control</span>
					</div>
					<div class="flex items-start gap-2">
						<span class="text-war-accent mt-0.5">→</span>
						<span>Antes de tomar una decision critica que no se puede revertir</span>
					</div>
				</div>
				<p class="text-xs text-war-muted mt-3 italic">
					Nota: Puedes hacerlo mientras estas en mute en la llamada. Nadie necesita saber que lo estas haciendo.
				</p>
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 5} class="btn-primary">
					Ir al Quiz Final →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 5: Quiz -->
	{#if currentSection === 5}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Quiz: Executive Swoop y Conflictos</h2>
				<p class="text-war-muted text-sm mb-4">
					4 preguntas sobre lo que aprendiste en este modulo.
					Tus respuestas de los role-play anteriores ({roleplayScore}/{maxRoleplayScore} pts) se suman a este quiz.
				</p>
			</div>

			<Quiz questions={quizQuestions} onComplete={onQuizComplete} />

			{#if quizDone}
				<div class="card border-war-accent/30 glow-accent fade-in">
					<div class="text-center">
						<div class="text-4xl mb-3">
							{roleplayScore + quizScore >= 8 ? '🛡️' : '📝'}
						</div>
						<h3 class="text-xl font-bold mb-2">Modulo Completado</h3>
						<p class="text-war-muted text-sm mb-3">
							Puntuacion total: <span class="text-war-accent font-bold text-lg">{roleplayScore + quizScore}</span> / {maxScore}
						</p>
						<div class="grid grid-cols-2 gap-4 mb-4">
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-muted mb-1">Role-play</p>
								<p class="font-bold text-war-accent">{roleplayScore}/{maxRoleplayScore}</p>
							</div>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-muted mb-1">Quiz</p>
								<p class="font-bold text-war-accent">{quizScore}/{maxQuizScore}</p>
							</div>
						</div>
					</div>
				</div>
			{/if}
		</div>
	{/if}

	<SourcesSection sources={mod.sources} />
	<ModuleNav currentModule={6} />
</div>

<VocabularyFloat moduleId={6} />

{#if showBadge && earnedBadge}
	<BadgeNotification badge={{ ...earnedBadge, unlockedAt: new Date().toISOString() }} onClose={() => showBadge = false} />
{/if}
