<script lang="ts">
	import { base } from '$app/paths';
	import { courseStore, allBadges } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';
	import Quiz from '$lib/components/Quiz.svelte';
	import VocabularyFloat from '$lib/components/VocabularyFloat.svelte';
	import SourcesSection from '$lib/components/SourcesSection.svelte';
	import ModuleNav from '$lib/components/ModuleNav.svelte';
	import BadgeNotification from '$lib/components/BadgeNotification.svelte';

	const moduleData = modules.find(m => m.id === 3)!;

	let activeSection = $state(0);
	let showSimulation = $state(false);
	let showQuiz = $state(false);
	let simulationScore = $state(0);
	let simulationCompleted = $state(false);
	let quizCompleted = $state(false);
	let quizScore = $state(0);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);

	// Simulation state
	let currentScenario = $state(0);
	let scenarioAnswered = $state(false);
	let scenarioSelected = $state<number | null>(null);
	let scenarioResults = $state<boolean[]>([]);

	const sections = [
		'El Formato CAN',
		'Protocolo de Asignacion de Tareas',
		'Consenso y Cadencia de Updates',
	];

	courseStore.startModule(3);

	// Communication scenarios for the simulation
	const scenarios = [
		{
			title: 'Escenario 1: Asignacion de Tarea',
			context: 'Eres el IC. El dashboard muestra que la base de datos tiene conexiones al maximo. Necesitas que alguien lo investigue.',
			options: [
				{
					text: '¿Alguien puede revisar la base de datos? Parece que hay algo raro.',
					correct: false,
					explanation: 'NUNCA uses "alguien puede". Es vago, nadie se siente responsable, y pierdes tiempo valioso mientras todos asumen que "otro lo hara". Este es uno de los antipatrones mas comunes y peligrosos en incident management.'
				},
				{
					text: 'Maria, necesito que revises el pool de conexiones a la base de datos principal. Tienes 3 minutos para darme un diagnostico inicial. ¿Entendido?',
					correct: true,
					explanation: 'Perfecto. Sigue el protocolo de PagerDuty: (1) Nombre especifico: Maria. (2) Tarea clara: revisar pool de conexiones. (3) Time-box: 3 minutos. (4) Confirmacion: ¿Entendido? Los 4 elementos son esenciales.'
				},
				{
					text: 'Equipo de base de datos, revisen las conexiones cuando puedan.',
					correct: false,
					explanation: 'Tres errores: (1) "Equipo de" no es un nombre especifico. (2) "Cuando puedan" no es un time-box. (3) No pide confirmacion. En un incidente, esto significa que nadie se siente personalmente responsable y la tarea se pierde.'
				}
			]
		},
		{
			title: 'Escenario 2: Busqueda de Consenso',
			context: 'Eres el IC. Despues de 15 minutos de investigacion, crees que la mejor accion es hacer rollback del ultimo deploy. Necesitas confirmacion del equipo.',
			options: [
				{
					text: '¿Estan todos de acuerdo con hacer rollback?',
					correct: false,
					explanation: 'Preguntar "¿estan todos de acuerdo?" invita al silencio y a la conformidad pasiva. Las personas que tienen dudas probablemente NO hablaran porque no quieren ser "la persona que frena todo". Esto es sesgo de conformidad grupal.'
				},
				{
					text: 'Propongo hacer rollback del ultimo deploy, el de las 14:30 del servicio de pagos. ¿Hay objeciones fuertes a esta accion?',
					correct: true,
					explanation: 'Excelente. El formato de PagerDuty: proponer una accion CONCRETA y preguntar por OBJECIONES. Esto invierte la carga: en vez de pedir aprobacion (donde el silencio es ambiguo), pides objeciones (donde el silencio es consentimiento). Ademas, especificaste CUAL deploy, eliminando ambiguedad.'
				},
				{
					text: 'Voy a hacer rollback. Si alguien tiene algo que decir, que hable ahora.',
					correct: false,
					explanation: 'El tono es demasiado agresivo e intimidante. Aunque la intencion es similar al formato correcto, la manera en que se comunica importa. "Que hable ahora" tiene un tono de amenaza que suprime el disenso constructivo.'
				}
			]
		},
		{
			title: 'Escenario 3: Reporte CAN',
			context: 'Eres el IC. El VP de Producto te pide un update rapido del incidente. El servicio de checkout esta caido, llevan 20 minutos, y el equipo esta investigando una posible corrupcion en la cache de Redis.',
			options: [
				{
					text: 'Estamos trabajando en ello, parece que es algo de Redis. Te aviso cuando sepamos mas.',
					correct: false,
					explanation: 'Demasiado vago. "Algo de Redis" no es un diagnostico claro. "Te aviso cuando sepamos mas" no da un tiempo esperado. El stakeholder se queda sin informacion accionable y probablemente vuelva a preguntar en 5 minutos, distrayendo al equipo.'
				},
				{
					text: 'CONDICION: El servicio de checkout esta completamente caido desde hace 20 minutos. Afecta a todos los usuarios que intentan completar compras. ACCIONES: Estamos investigando una posible corrupcion de cache en Redis. Carlos esta analizando los logs del cluster. NECESIDADES: Necesitamos 10 minutos mas para confirmar la hipotesis. El proximo update sera a las 15:45.',
					correct: true,
					explanation: 'Formato CAN perfecto. CONDICION: que esta pasando y el impacto. ACCIONES: que se esta haciendo y quien lo esta haciendo. NECESIDADES: que necesitas (tiempo, recursos) y cuando sera el proximo update. El stakeholder tiene TODA la informacion necesaria en un mensaje estructurado.'
				},
				{
					text: 'Es un SEV-1, Redis se corrompio, Carlos lo esta viendo. 10 minutos.',
					correct: false,
					explanation: 'Demasiado escueto y asume conocimiento tecnico del VP. "Redis se corrompio" podria generar panico innecesario. "10 minutos" para que exactamente? ¿Para resolver? ¿Para un update? La ambiguedad crea expectativas incorrectas.'
				}
			]
		},
		{
			title: 'Escenario 4: Update Programado',
			context: 'Eres el Communications Lead. El incidente es SEV-1 y el ultimo update fue hace 14 minutos. Aun no hay novedades. El equipo sigue investigando.',
			options: [
				{
					text: 'No envias update porque no hay nada nuevo que reportar. Esperaras a que haya novedades reales.',
					correct: false,
					explanation: 'ERROR CRITICO. En un SEV-1, los updates son cada 15 minutos sin excepcion. El silencio genera panico. Stakeholders, clientes y management interpretan el silencio como "nadie esta trabajando en esto" o "es tan malo que no quieren contarnos". SIEMPRE enviar update en el tiempo programado.'
				},
				{
					text: 'Envias un update: "Actualizacion 15:45 - Seguimos investigando el incidente. El equipo tecnico esta analizando el servicio de cache. No hay cambios en el impacto. Proximo update: 16:00."',
					correct: true,
					explanation: 'Perfecto. Aunque no hay novedades, el update cumple su funcion: (1) Confirma que el equipo sigue activo. (2) Indica que esta pasando. (3) No hay cambio en el impacto. (4) Da hora exacta del proximo update. La previsibilidad calma la ansiedad mejor que cualquier promesa.'
				},
				{
					text: 'Envias: "Sin novedades." Y esperas.',
					correct: false,
					explanation: 'Aunque al menos enviaste algo, "sin novedades" es demasiado minimalista. No indica que se esta haciendo, no confirma el estado actual del impacto, y no dice cuando sera el proximo update. Los stakeholders necesitan mas contexto para sentirse informados.'
				}
			]
		}
	];

	function selectScenarioOption(index: number) {
		if (scenarioAnswered) return;
		scenarioSelected = index;
		scenarioAnswered = true;
		const isCorrect = scenarios[currentScenario].options[index].correct;
		scenarioResults = [...scenarioResults, isCorrect];
		if (isCorrect) simulationScore++;
	}

	function nextScenario() {
		if (currentScenario < scenarios.length - 1) {
			currentScenario++;
			scenarioAnswered = false;
			scenarioSelected = null;
		} else {
			simulationCompleted = true;
		}
	}

	// Quiz questions
	const questions = [
		{
			question: '¿Que significan las siglas CAN en el contexto de comunicacion durante incidentes?',
			options: [
				{ text: 'Control, Analisis, Notificacion', correct: false, explanation: 'Aunque suena razonable, el formato CAN significa Condition (Condicion), Actions (Acciones), Needs (Necesidades). Es un formato estructurado para dar updates claros y completos.' },
				{ text: 'Condition, Actions, Needs (Condicion, Acciones, Necesidades)', correct: true, explanation: 'Correcto. El formato CAN estructura los updates en tres partes: CONDICION (que esta pasando y el impacto), ACCIONES (que se esta haciendo para resolverlo), y NECESIDADES (que se necesita del receptor). Es el formato estandar usado por NIMS, PagerDuty y la mayoria de frameworks de incident management.' },
				{ text: 'Communicate, Act, Notify (Comunicar, Actuar, Notificar)', correct: false, explanation: 'No es correcto. CAN es un formato de REPORTE, no un proceso de accion. Es la estructura para entregar informacion de manera clara durante un incidente.' },
				{ text: 'Current status, Action items, Next steps (Estado actual, Items de accion, Proximos pasos)', correct: false, explanation: 'Aunque el concepto es similar, las siglas correctas son Condition, Actions, Needs. La diferencia es sutil pero importante: "Needs" indica que pides algo del receptor, no solo informas.' }
			],
			source: 'PagerDuty - IC Training',
			sourceUrl: 'https://response.pagerduty.com/training/incident_commander/'
		},
		{
			question: '¿Cuales son los 3 elementos esenciales del protocolo de asignacion de tareas segun PagerDuty?',
			options: [
				{ text: 'Describir la tarea, asignarla al equipo, pedir update al final', correct: false, explanation: 'Falta precision. "Al equipo" no es lo suficientemente especifico (¿quien del equipo?). "Al final" no es un time-box (¿cuando es "al final"?). Y no incluye confirmacion de entendimiento.' },
				{ text: 'Asignar a una persona por NOMBRE, dar un time-box especifico en minutos, confirmar entendimiento', correct: true, explanation: 'Exacto. Los 3 elementos: (1) NOMBRE especifico, nunca "alguien" o "el equipo de". (2) TIME-BOX en minutos concretos: "te doy 5 minutos" o "check-in en 3 minutos". (3) CONFIRMACION: "¿Entendido?" y esperar la respuesta. Sin estos 3 elementos, las tareas se pierden.' },
				{ text: 'Priorizar la tarea, documentarla en Jira, asignarla en el sprint', correct: false, explanation: 'Esto es gestion de proyecto normal, no gestion de incidentes. En un incidente, no hay sprints ni Jira (al menos no para la respuesta inmediata). Todo se comunica verbalmente y se documenta en el timeline por el Scribe.' },
				{ text: 'Comunicar urgencia, delegar al mas senior, esperar resultados', correct: false, explanation: 'Tres errores: (1) La urgencia ya esta implicita - es un incidente. (2) "Al mas senior" no es un nombre especifico. (3) "Esperar resultados" sin time-box es una receta para perder el control del tiempo.' }
			],
			source: 'PagerDuty - IC Training',
			sourceUrl: 'https://response.pagerduty.com/training/incident_commander/'
		},
		{
			question: '¿Por que se pregunta "¿Hay objeciones fuertes?" en lugar de "¿Estan todos de acuerdo?"?',
			options: [
				{ text: 'Porque suena mas profesional', correct: false, explanation: 'No es cuestion de sonido o profesionalismo. Es psicologia de grupos. La forma en que haces la pregunta cambia fundamentalmente las respuestas que obtienes.' },
				{ text: 'Porque invierte la carga: el silencio se convierte en consentimiento, y las personas con dudas reales se sienten mas empoderadas para hablar', correct: true, explanation: 'Exacto. Cuando preguntas "¿estan de acuerdo?", el silencio es AMBIGUO (¿estan de acuerdo o simplemente no quieren ser el que frene?). Cuando preguntas "¿hay objeciones fuertes?", el silencio es CONSENTIMIENTO explicito. Ademas, "objeciones fuertes" le da permiso a la gente para objetar sin sentir que estan bloqueando. Es un truco psicologico fundamental en incident management.' },
				{ text: 'Porque el IC no necesita la aprobacion de nadie', correct: false, explanation: 'Aunque el IC tiene autoridad final, buscar input del equipo NO es debilidad. Es inteligencia. El IC puede no saber que hay un riesgo que alguien mas si ve. Preguntar por objeciones es una red de seguridad, no una muestra de inseguridad.' },
				{ text: 'Porque es mas rapido y ahorra tiempo', correct: false, explanation: 'Ambas preguntas toman el mismo tiempo. La diferencia no es velocidad, es la CALIDAD de la respuesta que obtienes. "¿Objeciones fuertes?" extrae mejor informacion del grupo.' }
			],
			source: 'incident.io - Communication Best Practices',
			sourceUrl: 'https://incident.io/blog/incident-communication-best-practices'
		},
		{
			question: '¿Cual es la cadencia correcta de updates para un incidente SEV-1?',
			options: [
				{ text: 'Cada vez que haya novedades relevantes', correct: false, explanation: 'No. La cadencia debe ser FIJA y PREDECIBLE, no basada en novedades. Si esperas novedades, podrian pasar 45 minutos sin update. El silencio en un SEV-1 es inaceptable.' },
				{ text: 'Cada 15 minutos, sin excepcion, incluso si no hay novedades', correct: true, explanation: 'Correcto. SEV-1 = cada 15 minutos. SEV-2 = cada 30 minutos. Sin excepcion. SIEMPRE en el tiempo programado, incluso si el update es "seguimos investigando, sin cambios, proximo update en 15 minutos". La previsibilidad es la mejor herramienta contra el panico de los stakeholders.' },
				{ text: 'Cada 5 minutos para mantener a todos informados', correct: false, explanation: 'Cada 5 minutos es demasiado frecuente. El Communications Lead se la pasaria escribiendo updates en vez de coordinar. Y los stakeholders se saturan de informacion, dejando de leer los updates. Hay que encontrar el balance.' },
				{ text: 'Cuando lo pida el management', correct: false, explanation: 'La cadencia NO la dicta el management. La dicta el nivel de severidad y el protocolo establecido. Si management quiere updates mas frecuentes, el CL les explica la cadencia y se compromete a cumplirla. El protocolo protege al equipo de interrupciones constantes.' }
			],
			source: 'Atlassian - Communication Templates',
			sourceUrl: 'https://www.atlassian.com/incident-management/incident-communication/templates'
		},
		{
			question: '¿Que hace el Communications Lead cuando aun NO tiene informacion nueva pero se acerca el tiempo del proximo update?',
			options: [
				{ text: 'Espera un poco mas hasta tener algo concreto', correct: false, explanation: 'No. El compromiso con la cadencia es absoluto. Si prometiste update a las 15:45, a las 15:45 sale el update. Retrasar destruye la confianza.' },
				{ text: 'Pide al IC que le de algo para reportar', correct: false, explanation: 'El CL no debe presionar al IC para obtener informacion. Si no hay novedades, esa ES la novedad. El IC tiene suficiente presion sin que el CL le este pidiendo contenido.' },
				{ text: 'Envia el update con el estado actual, confirma que el equipo sigue trabajando, y da la hora exacta del siguiente update', correct: true, explanation: 'Perfecto. Un update sin novedades sigue siendo un update VALIOSO. Dice: "seguimos aqui, seguimos trabajando, la situacion no ha empeorado, y el proximo update sera a X hora". La previsibilidad y consistencia calman la ansiedad mejor que cualquier promesa de resolucion.' },
				{ text: 'Envia un emoji de reloj para indicar que aun estan trabajando', correct: false, explanation: 'Un emoji no es comunicacion profesional durante un incidente. Los updates deben ser claros, estructurados y utiles. Los stakeholders necesitan informacion, no emojis.' }
			],
			source: 'PagerDuty - IC Training',
			sourceUrl: 'https://response.pagerduty.com/training/incident_commander/'
		}
	];

	function handleQuizComplete(score: number, total: number) {
		quizScore = score;
		quizCompleted = true;
		const totalScore = simulationScore + score;
		const maxScore = scenarios.length + total; // 4 sim + 5 quiz = 9
		courseStore.completeModule(3, totalScore, maxScore);

		// Unlock communicator badge
		const badge = allBadges.find(b => b.id === 'communicator')!;
		courseStore.unlockBadge(badge);
		earnedBadge = badge;
	}
</script>

<div class="max-w-4xl mx-auto px-4 py-8">
	<!-- Header -->
	<div class="mb-8 fade-in">
		<a href="{base}/" class="text-sm text-war-muted hover:text-war-accent transition-colors mb-4 inline-block">
			← Volver al inicio
		</a>
		<div class="flex items-center gap-3 mb-2">
			<span class="text-4xl">{moduleData.icon}</span>
			<div>
				<span class="badge bg-war-accent/20 text-war-accent border border-war-accent/30 mb-1">
					Modulo 3 - {moduleData.type}
				</span>
				<h1 class="text-3xl font-bold text-war-text">{moduleData.title}</h1>
				<p class="text-war-muted">{moduleData.subtitle}</p>
			</div>
		</div>
	</div>

	<!-- Table of Contents -->
	<div class="card mb-8 fade-in">
		<h2 class="text-sm font-semibold text-war-accent uppercase tracking-wider mb-3">Contenido del Modulo</h2>
		<div class="space-y-2">
			{#each sections as section, i}
				<button
					onclick={() => { activeSection = i; showSimulation = false; showQuiz = false; }}
					class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
						!showSimulation && !showQuiz && activeSection === i ? 'bg-war-accent/10 text-war-accent' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
					}"
				>
					<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
						!showSimulation && !showQuiz && activeSection === i ? 'border-war-accent text-war-accent' : 'border-war-border text-war-muted'
					}">
						{i + 1}
					</span>
					<span class="text-sm">{section}</span>
				</button>
			{/each}
			<button
				onclick={() => { showSimulation = true; showQuiz = false; }}
				class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
					showSimulation ? 'bg-war-accent/10 text-war-accent' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
				}"
			>
				<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
					showSimulation ? 'border-war-accent text-war-accent' : 'border-war-border text-war-muted'
				}">
					🎮
				</span>
				<span class="text-sm">Simulacion: Escenarios de Comunicacion</span>
			</button>
			<button
				onclick={() => { showQuiz = true; showSimulation = false; }}
				class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
					showQuiz ? 'bg-war-accent/10 text-war-accent' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
				}"
			>
				<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
					showQuiz ? 'border-war-accent text-war-accent' : 'border-war-border text-war-muted'
				}">
					?
				</span>
				<span class="text-sm">Quiz de Evaluacion</span>
			</button>
		</div>
	</div>

	<!-- Content -->
	{#if !showSimulation && !showQuiz}
		{#if activeSection === 0}
			<!-- CAN Report Format -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">El Formato CAN: Comunicacion Estructurada</h2>
					<p class="text-war-muted leading-relaxed mb-4">
						En medio de un incidente, el estres es alto y la claridad es baja. La gente tiende a comunicar de manera desordenada: mezcla el problema con la solucion, omite informacion critica, o da demasiado detalle tecnico a stakeholders no tecnicos.
					</p>
					<p class="text-war-muted leading-relaxed">
						El formato <span class="text-war-accent font-bold">CAN (Condition - Actions - Needs)</span> resuelve esto. Es un formato de reporte estructurado que asegura que CADA comunicacion incluya toda la informacion necesaria.
					</p>
				</div>

				<!-- C - Condition -->
				<div class="card border-l-4 border-l-war-danger">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl font-bold text-war-danger">C</span>
						<h3 class="text-lg font-bold text-war-danger">Condition (Condicion)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						¿Que esta pasando? ¿Cual es el impacto? Describe la situacion actual de manera clara y factual.
					</p>
					<div class="bg-war-dark rounded-lg p-4">
						<p class="text-xs text-war-accent font-semibold mb-2">Ejemplo:</p>
						<p class="text-sm text-war-text italic">"El servicio de checkout esta completamente caido desde hace 25 minutos. Todos los usuarios que intentan completar una compra reciben un error 503. Impacto estimado: ~$2,000/minuto en transacciones perdidas."</p>
					</div>
				</div>

				<!-- A - Actions -->
				<div class="card border-l-4 border-l-war-warning">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl font-bold text-war-warning">A</span>
						<h3 class="text-lg font-bold text-war-warning">Actions (Acciones)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						¿Que se esta haciendo para resolverlo? ¿Quien esta trabajando en que? Se concreto y nombra personas.
					</p>
					<div class="bg-war-dark rounded-lg p-4">
						<p class="text-xs text-war-accent font-semibold mb-2">Ejemplo:</p>
						<p class="text-sm text-war-text italic">"Carlos esta analizando los logs del API Gateway. Maria esta revisando el pool de conexiones a Redis. Estamos evaluando hacer rollback del deploy de las 14:30 como medida de mitigacion inmediata."</p>
					</div>
				</div>

				<!-- N - Needs -->
				<div class="card border-l-4 border-l-war-success">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl font-bold text-war-success">N</span>
						<h3 class="text-lg font-bold text-war-success">Needs (Necesidades)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						¿Que necesitas del receptor? Puede ser tiempo, recursos, aprobacion, o simplemente informarles cuando sera la proxima actualizacion.
					</p>
					<div class="bg-war-dark rounded-lg p-4">
						<p class="text-xs text-war-accent font-semibold mb-2">Ejemplo:</p>
						<p class="text-sm text-war-text italic">"Necesitamos 10 minutos mas para confirmar la hipotesis del Redis. Si se confirma, necesitaremos aprobacion para reiniciar el cluster (downtime estimado: 2 minutos). Proximo update: 15:45."</p>
					</div>
				</div>

				<div class="card bg-war-accent/5 border-war-accent/20">
					<p class="text-sm font-semibold text-war-accent mb-2">¿Por que CAN funciona?</p>
					<p class="text-sm text-war-muted leading-relaxed">
						Porque obliga a estructurar el pensamiento. En vez de un "estamos en eso" vago, fuerzas a tu cerebro a responder tres preguntas especificas. El receptor obtiene un panorama completo en segundos. No tiene que preguntar "¿pero que estan haciendo?" ni "¿cuando me cuentan de nuevo?". Todo esta ahi.
					</p>
				</div>

				<button onclick={() => activeSection = 1} class="btn-primary w-full justify-center">
					Siguiente: Protocolo de Asignacion →
				</button>
			</div>
		{:else if activeSection === 1}
			<!-- Task Assignment Protocol -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">Protocolo de Asignacion de Tareas</h2>
					<p class="text-war-muted leading-relaxed">
						El protocolo de asignacion de tareas de PagerDuty tiene 3 pasos no negociables. Si falta CUALQUIERA de los tres, la tarea se convierte en un deseo, no en una asignacion.
					</p>
				</div>

				<!-- Step 1 -->
				<div class="card border-l-4 border-l-war-accent">
					<div class="flex items-center gap-3 mb-3">
						<span class="flex-shrink-0 w-10 h-10 rounded-full bg-war-accent/20 border border-war-accent/30 flex items-center justify-center text-lg font-bold text-war-accent">1</span>
						<h3 class="text-lg font-bold text-war-accent">Asignar a una persona por NOMBRE</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						NUNCA "alguien puede...", NUNCA "el equipo de...", NUNCA "¿quien puede...?". Siempre el <span class="text-war-text font-bold">nombre de la persona</span>. Sin nombre no hay responsabilidad.
					</p>
					<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
						<div class="bg-war-danger/10 border border-war-danger/30 rounded-lg p-3">
							<p class="text-xs font-semibold text-war-danger mb-1">MAL:</p>
							<p class="text-sm text-war-muted italic">"¿Alguien puede revisar los logs del servicio de auth?"</p>
						</div>
						<div class="bg-war-success/10 border border-war-success/30 rounded-lg p-3">
							<p class="text-xs font-semibold text-war-success mb-1">BIEN:</p>
							<p class="text-sm text-war-muted italic">"Juan, revisa los logs del servicio de auth."</p>
						</div>
					</div>
				</div>

				<!-- Step 2 -->
				<div class="card border-l-4 border-l-war-warning">
					<div class="flex items-center gap-3 mb-3">
						<span class="flex-shrink-0 w-10 h-10 rounded-full bg-war-warning/20 border border-war-warning/30 flex items-center justify-center text-lg font-bold text-war-warning">2</span>
						<h3 class="text-lg font-bold text-war-warning">Dar un Time-Box especifico</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						Siempre en <span class="text-war-text font-bold">minutos concretos</span>. "Te doy 5 minutos." "Check-in en 3 minutos." NUNCA "cuando puedas" ni "lo antes posible". El time-box evita rabbit holes y mantiene el ritmo del incidente.
					</p>
					<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
						<div class="bg-war-danger/10 border border-war-danger/30 rounded-lg p-3">
							<p class="text-xs font-semibold text-war-danger mb-1">MAL:</p>
							<p class="text-sm text-war-muted italic">"Juan, revisa los logs cuando puedas y me avisas."</p>
						</div>
						<div class="bg-war-success/10 border border-war-success/30 rounded-lg p-3">
							<p class="text-xs font-semibold text-war-success mb-1">BIEN:</p>
							<p class="text-sm text-war-muted italic">"Juan, revisa los logs del servicio de auth. Te doy 5 minutos."</p>
						</div>
					</div>
				</div>

				<!-- Step 3 -->
				<div class="card border-l-4 border-l-war-success">
					<div class="flex items-center gap-3 mb-3">
						<span class="flex-shrink-0 w-10 h-10 rounded-full bg-war-success/20 border border-war-success/30 flex items-center justify-center text-lg font-bold text-war-success">3</span>
						<h3 class="text-lg font-bold text-war-success">Confirmar Entendimiento</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						Siempre termina con <span class="text-war-text font-bold">"¿Entendido?"</span> y ESPERA la respuesta. No es una formalidad, es un mecanismo de verificacion. Si la persona no confirma, NO puedes asumir que entendio.
					</p>
					<div class="bg-war-success/10 border border-war-success/30 rounded-lg p-3">
						<p class="text-xs font-semibold text-war-success mb-1">EJEMPLO COMPLETO:</p>
						<p class="text-sm text-war-text italic">"Juan, investiga la latencia alta en el API Gateway. Revisa los logs de los ultimos 30 minutos y dame un diagnostico inicial. Te doy 5 minutos. ¿Entendido?"</p>
					</div>
				</div>

				<div class="card bg-war-info/5 border-war-info/20">
					<p class="text-sm font-semibold text-war-info mb-2">¿Y si no confirma?</p>
					<p class="text-sm text-war-muted leading-relaxed">
						Si la persona no responde "entendido" o "copiado", insiste: "Juan, ¿me recibiste? Necesito confirmacion." Si no hay respuesta despues de 30 segundos, reasigna la tarea a otra persona. No puedes permitirte asumir en medio de un incidente.
					</p>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 0} class="btn-secondary flex-1 justify-center">← Anterior</button>
					<button onclick={() => activeSection = 2} class="btn-primary flex-1 justify-center">Consenso y Cadencia →</button>
				</div>
			</div>
		{:else if activeSection === 2}
			<!-- Consensus & Update Cadence -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">Consenso y Cadencia de Updates</h2>
					<p class="text-war-muted leading-relaxed">
						Dos aspectos criticos de la comunicacion durante incidentes: como buscar acuerdo del equipo rapidamente, y como mantener informados a los stakeholders de manera predecible.
					</p>
				</div>

				<!-- Polling for Consensus -->
				<div class="card border-l-4 border-l-war-accent">
					<h3 class="text-lg font-bold text-war-accent mb-3">Polling para Consenso</h3>
					<p class="text-war-muted leading-relaxed mb-4">
						Cuando necesitas tomar una decision con input del equipo, la forma en que haces la pregunta determina la calidad de la respuesta.
					</p>

					<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
						<div class="bg-war-danger/10 border border-war-danger/30 rounded-lg p-4">
							<p class="text-xs font-semibold text-war-danger mb-2">EVITAR:</p>
							<p class="text-sm text-war-muted italic mb-2">"¿Estan todos de acuerdo con hacer rollback?"</p>
							<p class="text-xs text-war-muted">El silencio es AMBIGUO. ¿Estan de acuerdo? ¿No quieren ser los que frenen? ¿Se desconectaron? Invita a la conformidad pasiva.</p>
						</div>
						<div class="bg-war-success/10 border border-war-success/30 rounded-lg p-4">
							<p class="text-xs font-semibold text-war-success mb-2">USAR:</p>
							<p class="text-sm text-war-muted italic mb-2">"Propongo hacer rollback del deploy de las 14:30. ¿Hay objeciones fuertes?"</p>
							<p class="text-xs text-war-muted">El silencio es CONSENTIMIENTO. Solo hablan los que realmente tienen una objecion. Es mas rapido y mas claro.</p>
						</div>
					</div>

					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-xs text-war-accent font-semibold mb-1">Psicologia detras del metodo:</p>
						<p class="text-xs text-war-muted">Preguntar por objeciones en vez de acuerdo reduce el efecto de "groupthink". La palabra "fuertes" es clave: da permiso para dejar pasar dudas menores pero obliga a hablar si hay un riesgo real. Es una tecnica del ICS adoptada por PagerDuty e incident.io.</p>
					</div>
				</div>

				<!-- Update Cadence -->
				<div class="card border-l-4 border-l-war-info">
					<h3 class="text-lg font-bold text-war-info mb-3">Cadencia de Updates</h3>
					<p class="text-war-muted leading-relaxed mb-4">
						Los updates deben ser <span class="text-war-text font-bold">predecibles y puntuales</span>. La cadencia depende de la severidad:
					</p>

					<div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
						<div class="bg-war-danger/10 border border-war-danger/30 rounded-lg p-4 text-center">
							<span class="badge badge-sev1 mb-2">SEV-1</span>
							<p class="text-2xl font-bold text-war-danger">15 min</p>
							<p class="text-xs text-war-muted">Updates cada 15 minutos</p>
						</div>
						<div class="bg-war-warning/10 border border-war-warning/30 rounded-lg p-4 text-center">
							<span class="badge badge-sev2 mb-2">SEV-2</span>
							<p class="text-2xl font-bold text-war-warning">30 min</p>
							<p class="text-xs text-war-muted">Updates cada 30 minutos</p>
						</div>
					</div>

					<div class="bg-war-danger/10 border border-war-danger/30 rounded-lg p-3">
						<p class="text-xs font-semibold text-war-danger mb-1">REGLA NO NEGOCIABLE:</p>
						<p class="text-xs text-war-muted">SIEMPRE envia el update en el tiempo programado. "No hay novedades" ES un update valido. El silencio NUNCA es aceptable. El silencio genera panico, el panico genera presion del management, la presion genera errores. Rompe el ciclo con comunicacion predecible.</p>
					</div>
				</div>

				<button onclick={() => { showSimulation = true; }} class="btn-primary w-full justify-center">
					Ir a la Simulacion →
				</button>
			</div>
		{/if}
	{:else if showSimulation}
		<!-- Communication Simulation -->
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-xl font-bold mb-2 text-war-text">Simulacion: Escenarios de Comunicacion</h2>
				<p class="text-war-muted text-sm">4 situaciones reales. Elige la forma CORRECTA de comunicar en cada escenario.</p>
				<div class="flex items-center gap-4 mt-3">
					<span class="text-sm text-war-muted">Progreso: {currentScenario + (simulationCompleted ? 1 : 0)}/{scenarios.length}</span>
					<span class="text-sm text-war-accent font-semibold">{simulationScore} correctas</span>
				</div>
			</div>

			{#if !simulationCompleted}
				<div class="card fade-in">
					<div class="flex items-center justify-between mb-4">
						<span class="badge bg-war-info/20 text-war-info border border-war-info/30">
							{scenarios[currentScenario].title}
						</span>
						<span class="text-sm text-war-muted">{currentScenario + 1} de {scenarios.length}</span>
					</div>

					<div class="bg-war-dark rounded-lg p-4 mb-6">
						<p class="text-sm text-war-accent font-semibold mb-1">Situacion:</p>
						<p class="text-sm text-war-text leading-relaxed">{scenarios[currentScenario].context}</p>
					</div>

					<p class="text-sm text-war-accent font-semibold uppercase tracking-wider mb-3">¿Que dices?</p>

					<div class="space-y-3">
						{#each scenarios[currentScenario].options as option, i}
							<button
								onclick={() => selectScenarioOption(i)}
								disabled={scenarioAnswered}
								class="w-full text-left p-4 rounded-lg border transition-all duration-200 {
									scenarioAnswered && option.correct
										? 'border-war-success bg-war-success/10 text-war-success'
										: scenarioAnswered && scenarioSelected === i && !option.correct
											? 'border-war-danger bg-war-danger/10 text-war-danger'
											: scenarioAnswered
												? 'border-war-border/50 text-war-muted/60 cursor-not-allowed'
												: 'border-war-border hover:border-war-accent/50 hover:bg-war-accent/5 cursor-pointer'
								}"
							>
								<div class="flex items-start gap-3">
									<span class="flex-shrink-0 w-7 h-7 rounded-full border flex items-center justify-center text-xs font-bold {
										scenarioAnswered && option.correct ? 'border-war-success text-war-success' :
										scenarioAnswered && scenarioSelected === i && !option.correct ? 'border-war-danger text-war-danger' :
										'border-war-border text-war-muted'
									}">
										{String.fromCharCode(65 + i)}
									</span>
									<span class="text-sm pt-0.5">{option.text}</span>
								</div>
							</button>
						{/each}
					</div>

					{#if scenarioAnswered && scenarioSelected !== null}
						<div class="mt-4 p-4 rounded-lg border {scenarios[currentScenario].options[scenarioSelected].correct ? 'border-war-success/30 bg-war-success/5' : 'border-war-danger/30 bg-war-danger/5'} fade-in">
							<p class="text-sm font-semibold mb-1 {scenarios[currentScenario].options[scenarioSelected].correct ? 'text-war-success' : 'text-war-danger'}">
								{scenarios[currentScenario].options[scenarioSelected].correct ? 'Comunicacion efectiva.' : 'No es la mejor opcion.'}
							</p>
							<p class="text-sm text-war-muted">{scenarios[currentScenario].options[scenarioSelected].explanation}</p>
						</div>

						<button onclick={nextScenario} class="btn-primary mt-4 w-full justify-center">
							{currentScenario < scenarios.length - 1 ? 'Siguiente Escenario →' : 'Ver Resultados'}
						</button>
					{/if}
				</div>
			{:else}
				<div class="card text-center fade-in">
					<div class="text-5xl mb-4">{simulationScore >= 3 ? '📡' : '📖'}</div>
					<h3 class="text-xl font-bold mb-2">
						{simulationScore >= 3 ? 'Buena comunicacion.' : 'Necesitas practicar mas.'}
					</h3>
					<p class="text-war-muted mb-4">
						Acertaste <span class="text-war-accent font-bold">{simulationScore}</span> de <span class="font-bold">{scenarios.length}</span> escenarios de comunicacion.
					</p>
					<div class="w-full bg-war-dark rounded-full h-3 mb-4">
						<div
							class="h-full rounded-full transition-all duration-1000 {simulationScore >= 3 ? 'bg-war-success' : 'bg-war-warning'}"
							style="width: {(simulationScore / scenarios.length) * 100}%"
						></div>
					</div>
					<button onclick={() => { showSimulation = false; showQuiz = true; }} class="btn-primary w-full justify-center">
						Continuar al Quiz →
					</button>
				</div>
			{/if}
		</div>
	{:else if showQuiz}
		<!-- Quiz -->
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-xl font-bold mb-2 text-war-text">Quiz: Comunicacion Bajo Presion</h2>
				<p class="text-war-muted text-sm">5 preguntas sobre protocolos de comunicacion, formato CAN y cadencia de updates.</p>
			</div>
			<Quiz {questions} onComplete={handleQuizComplete} />
		</div>
	{/if}

	<!-- Sources -->
	<SourcesSection sources={moduleData.sources} />

	<!-- Navigation -->
	<ModuleNav currentModule={3} />
</div>

<!-- Vocabulary Float -->
<VocabularyFloat moduleId={3} />

<!-- Badge Notification -->
{#if earnedBadge}
	<BadgeNotification badge={earnedBadge} onClose={() => earnedBadge = null} />
{/if}
