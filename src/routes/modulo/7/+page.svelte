<script lang="ts">
	import { base } from '$app/paths';
	import Quiz from '$lib/components/Quiz.svelte';
	import DragDrop from '$lib/components/DragDrop.svelte';
	import ModuleNav from '$lib/components/ModuleNav.svelte';
	import VocabularyFloat from '$lib/components/VocabularyFloat.svelte';
	import SourcesSection from '$lib/components/SourcesSection.svelte';
	import BadgeNotification from '$lib/components/BadgeNotification.svelte';
	import { courseStore, allBadges } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';

	const mod = modules.find(m => m.id === 7)!;

	let currentSection = $state(0);
	let fiveWhysStep = $state(0);
	let exerciseMultipleChoice = $state<number | null>(null);
	let exerciseDone = $state(false);
	let dragDropScore = $state(0);
	let dragDropDone = $state(false);
	let quizScore = $state(0);
	let quizDone = $state(false);
	let showBadge = $state(false);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);

	const exerciseScore = $derived(exerciseMultipleChoice === 2 ? 2 : 0);
	const totalScore = $derived(exerciseScore + dragDropScore + quizScore);
	const maxScore = 2 + 3 + 4;

	courseStore.startModule(7);

	// Five Whys data
	const fiveWhys = [
		{ question: 'Por que fallo el checkout?', answer: 'Porque el servicio de pagos estaba caido.' },
		{ question: 'Por que estaba caido el servicio de pagos?', answer: 'Porque las conexiones a la base de datos estaban agotadas.' },
		{ question: 'Por que se agotaron las conexiones?', answer: 'Porque la configuracion del connection pool era demasiado pequena para el volumen de trafico actual.' },
		{ question: 'Por que no se detecto antes que la configuracion era insuficiente?', answer: 'Porque no habia monitoreo sobre el uso del connection pool.' },
		{ question: 'Por que no habia monitoreo del connection pool?', answer: 'Porque no estaba incluido en el checklist estandar de monitoreo para servicios criticos.' }
	];

	// Exercise: identify what went wrong
	const exerciseIncident = {
		summary: 'El pasado martes a las 14:00 UTC, el servicio de busqueda de productos dejo de responder durante 47 minutos. 23,000 usuarios fueron afectados. El equipo on-call tardo 12 minutos en darse cuenta (la alerta estaba silenciada). Una vez identificado, el IC asigno la investigacion pero no establecio time-boxes. Dos ingenieros trabajaron en la misma cosa sin saberlo. Al final, la causa fue un index corrupto en Elasticsearch despues de una migracion automatizada que no fue validada.',
		options: [
			'El problema fue que Elasticsearch es una tecnologia inestable y deberian migrar a otra solucion.',
			'El problema principal fue que el IC no coordino bien, pero la alerta silenciada no es un tema de post-mortem.',
			'Los problemas fueron multiples: (1) alerta silenciada sin proceso de verificacion, (2) falta de time-boxing en las tareas, (3) trabajo duplicado por falta de coordinacion, (4) migracion automatizada sin validacion post-migracion.',
			'El unico problema fue la migracion automatizada. Todo lo demas es secundario.'
		]
	};

	// DragDrop: match action items to owner/priority
	const dragItems = [
		{ id: 'monitoring-team', label: 'Equipo de Monitoreo' },
		{ id: 'search-team', label: 'Equipo de Busqueda' },
		{ id: 'ic-practice', label: 'Lider de Incidentes' }
	];

	const dragZones = [
		{
			id: 'action-1',
			label: 'Implementar validacion post-migracion automatizada para Elasticsearch',
			description: 'Prioridad: Alta. Deadline: 2 semanas.',
			correctItemId: 'search-team'
		},
		{
			id: 'action-2',
			label: 'Revisar y actualizar las reglas de silenciamiento de alertas',
			description: 'Prioridad: Critica. Deadline: 1 semana.',
			correctItemId: 'monitoring-team'
		},
		{
			id: 'action-3',
			label: 'Agregar time-boxing obligatorio al runbook de incidentes',
			description: 'Prioridad: Media. Deadline: 3 semanas.',
			correctItemId: 'ic-practice'
		}
	];

	function selectExercise(index: number) {
		if (exerciseDone) return;
		exerciseMultipleChoice = index;
		exerciseDone = true;
	}

	function onDragDropComplete(correct: number, total: number) {
		dragDropScore = correct;
		dragDropDone = true;
	}

	function onQuizComplete(score: number, total: number) {
		quizScore = score;
		quizDone = true;
		const final = exerciseScore + dragDropScore + quizScore;
		courseStore.completeModule(7, final, maxScore);

		const badge = allBadges.find(b => b.id === 'blameless')!;
		courseStore.unlockBadge(badge);
		earnedBadge = badge;
		showBadge = true;
	}

	const quizQuestions = [
		{
			question: 'Cual es el principio FUNDAMENTAL de un post-mortem blameless?',
			options: [
				{ text: 'No mencionar nombres de personas en el documento', correct: false, explanation: 'Incorrecto. Blameless no significa anonimo. Se mencionan nombres para contexto, pero no para culpar. Se asume que todos actuaron con buenas intenciones y la informacion que tenian.' },
				{ text: 'Asumir que todos los involucrados tenian buenas intenciones y actuaron correctamente con la informacion disponible', correct: true, explanation: 'Correcto. Google lo define asi: "We assume people involved had good intentions and did the right thing with the information they had." El enfoque es en SISTEMAS, no en personas.' },
				{ text: 'No hacer post-mortems de incidentes menores para no generar estres', correct: false, explanation: 'Incorrecto. Google recomienda post-mortems incluso para near-misses. Cada incidente es una oportunidad de aprendizaje.' },
				{ text: 'Dejar que solo los managers escriban el post-mortem para evitar conflictos', correct: false, explanation: 'Incorrecto. El post-mortem debe ser escrito por los involucrados directos, con revision de pares. Los managers pueden facilitar pero no deben ser los unicos autores.' }
			],
			source: 'Google SRE - Postmortem Culture',
			sourceUrl: 'https://sre.google/sre-book/postmortem-culture/'
		},
		{
			question: 'En la tecnica de los Five Whys, cuando sabes que llegaste a la causa raiz?',
			options: [
				{ text: 'Cuando alguien dice "no se"', correct: false, explanation: 'Incorrecto. "No se" indica que necesitas mas investigacion, no que encontraste la raiz.' },
				{ text: 'Cuando la respuesta apunta a un proceso, sistema, o practica que se puede mejorar, no a una persona', correct: true, explanation: 'Correcto. La causa raiz debe ser algo SISTEMATICO que se puede cambiar. Si tu respuesta es "porque Juan cometio un error", sigue preguntando: por que el sistema permitio ese error?' },
				{ text: 'Exactamente en el quinto "por que", ni mas ni menos', correct: false, explanation: 'Incorrecto. El numero 5 es una guia, no una regla rigida. Puede ser 3, puede ser 7. Lo importante es llegar a una causa sistematica.' },
				{ text: 'Cuando la respuesta involucra a un vendor externo o servicio de terceros', correct: false, explanation: 'Incorrecto. Incluso si un vendor fallo, la pregunta es: por que no teniamos un plan de contingencia? Por que dependiamos de un single point of failure?' }
			],
			source: 'Google SRE Workbook - Postmortem Culture',
			sourceUrl: 'https://sre.google/workbook/postmortem-culture/'
		},
		{
			question: 'Segun Google SRE, un action item de post-mortem DEBE tener:',
			options: [
				{ text: 'Solo una descripcion detallada del problema', correct: false, explanation: 'Incorrecto. Sin dueno ni deadline, un action item es una buena intencion que nadie ejecuta.' },
				{ text: 'Dueno (persona especifica), prioridad, y deadline', correct: true, explanation: 'Correcto. Google SRE es enfatico: cada action item necesita un OWNER (no un equipo, una PERSONA), una prioridad clara, y un deadline. Sin estos tres elementos, el action item se pierde.' },
				{ text: 'Aprobacion del CTO antes de implementarse', correct: false, explanation: 'Incorrecto. Los action items deben poder ejecutarse por los equipos involucrados. Si necesitan aprobacion ejecutiva para cada mejora, el proceso se paraliza.' },
				{ text: 'Un estimado de costo y ROI', correct: false, explanation: 'Incorrecto. Aunque el contexto economico puede ser util, no es un requisito. Lo critico es: quien, que, y cuando.' }
			],
			source: 'Google SRE - Example Postmortem',
			sourceUrl: 'https://sre.google/sre-book/example-postmortem/'
		},
		{
			question: 'Cual de estas practicas de Google fomenta la cultura de post-mortem?',
			options: [
				{ text: 'Penalizar a los equipos con mas incidentes', correct: false, explanation: 'Incorrecto. Penalizar crea una cultura de OCULTAR incidentes en vez de reportarlos. Lo opuesto de blameless.' },
				{ text: '"Postmortem of the Month" newsletter, reading clubs, y Wheel of Misfortune (simulacion)', correct: true, explanation: 'Correcto. Google usa: newsletters mensuales que destacan post-mortems interesantes, clubs de lectura donde equipos analizan post-mortems de otros, y Wheel of Misfortune donde simulan incidentes pasados para entrenamiento.' },
				{ text: 'Hacer que los ingenieros junior escriban todos los post-mortems como entrenamiento', correct: false, explanation: 'Incorrecto. Los post-mortems deben ser escritos por quienes estuvieron involucrados, independientemente de su seniority.' },
				{ text: 'Limitar el acceso a los post-mortems solo al equipo afectado', correct: false, explanation: 'Incorrecto. Google comparte post-mortems AMPLIAMENTE. Uno de los principios es que toda la organizacion aprenda de cada incidente, no solo el equipo afectado.' }
			],
			source: 'Google SRE Workbook - Postmortem Culture',
			sourceUrl: 'https://sre.google/workbook/postmortem-culture/'
		}
	];
</script>

<svelte:head>
	<title>Modulo 7: {mod.title} — War Room Commander</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 py-8">
	<!-- Header -->
	<div class="mb-8 fade-in">
		<div class="flex items-center gap-3 mb-4">
			<span class="text-3xl">{mod.icon}</span>
			<div>
				<div class="flex items-center gap-2">
					<span class="badge bg-war-accent/20 text-war-accent border border-war-accent/30">Modulo 7</span>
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
		{#each ['Cultura Blameless', 'Five Whys', 'Estructura', 'Ejercicio', 'Practicas Google', 'Quiz'] as section, i}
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

	<!-- SECTION 0: Blameless Culture -->
	{#if currentSection === 0}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Cultura Blameless: El Fundamento</h2>

				<div class="bg-war-info/5 border border-war-info/20 rounded-lg p-4 mb-4">
					<blockquote class="text-sm text-war-muted italic border-l-2 border-war-info/30 pl-3">
						"We assume that everyone involved in an incident had good intentions and did the right thing
						with the information they had at the time."
					</blockquote>
					<p class="text-xs text-war-info mt-2 font-semibold">— Google SRE Handbook, Postmortem Culture</p>
				</div>

				<p class="text-war-muted text-sm leading-relaxed mb-4">
					La cultura <span class="text-war-text font-semibold">blameless</span> (sin culpa) es el principio #1 de Google
					para post-mortems. No significa que no hay responsabilidad. Significa que el enfoque esta en
					<span class="text-war-success font-semibold">SISTEMAS</span>, no en personas.
				</p>

				<div class="space-y-4">
					<div class="bg-war-dark rounded-lg p-4">
						<p class="text-sm font-bold text-war-danger mb-2">Con culpa (anti-patron):</p>
						<p class="text-sm text-war-muted italic">"Juan desplego codigo sin probar y causo el incidente. Accion: hablar con Juan sobre sus practicas."</p>
						<p class="text-xs text-war-danger mt-2">Resultado: Juan nunca mas reporta errores. El equipo tiene miedo de hacer deploys.</p>
					</div>

					<div class="bg-war-dark rounded-lg p-4">
						<p class="text-sm font-bold text-war-success mb-2">Blameless (mejor practica):</p>
						<p class="text-sm text-war-muted italic">"Un deploy paso a produccion sin las pruebas de integracion necesarias. Accion: agregar gate de CI/CD que bloquee deploys sin pruebas de integracion pasando."</p>
						<p class="text-xs text-war-success mt-2">Resultado: Ningun deploy puede pasar sin pruebas. El sistema previene el error, sin importar quien hace el deploy.</p>
					</div>
				</div>
			</div>

			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-3">Por que funciona Blameless?</h3>
				<div class="grid md:grid-cols-2 gap-3">
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Las personas reportan mas</p>
						<p class="text-xs text-war-muted">Sin miedo a castigo, los ingenieros reportan near-misses y errores menores que de otra forma se ocultarian.</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Mejoras sistematicas</p>
						<p class="text-xs text-war-muted">En vez de "entrenar a Juan", creas barreras automaticas que previenen el error para TODOS.</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Aprendizaje organizacional</p>
						<p class="text-xs text-war-muted">Cuando los post-mortems no tienen castigo, se comparten libremente y toda la organizacion aprende.</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold mb-1">Menos incidentes repetidos</p>
						<p class="text-xs text-war-muted">Arreglar el sistema previene que CUALQUIER persona cometa el mismo error. Arreglar a la persona solo previene que ESA persona lo haga.</p>
					</div>
				</div>
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 1} class="btn-primary">
					Aprender Five Whys →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 1: Five Whys -->
	{#if currentSection === 1}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">La Tecnica de los Five Whys</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					Creada por Sakichi Toyoda (fundador de Toyota), la tecnica de los <span class="text-war-text font-semibold">Five Whys</span>
					es un metodo iterativo para encontrar la causa raiz de un problema. Se pregunta "por que" sucesivamente
					hasta llegar a una causa SISTEMATICA que se pueda corregir.
				</p>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					El numero 5 es una guia, no una regla. A veces son 3, a veces son 7. La clave: la causa raiz
					debe apuntar a un <span class="text-war-text font-semibold">proceso, sistema, o practica</span> que se puede mejorar,
					NUNCA a una persona.
				</p>
			</div>

			<!-- Interactive Five Whys -->
			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-4">Ejemplo Interactivo</h3>
				<p class="text-xs text-war-muted mb-4">Haz clic en cada paso para revelar la cadena de causalidad:</p>

				<div class="space-y-3">
					{#each fiveWhys as item, i}
						{#if i <= fiveWhysStep}
							<div class="fade-in">
								<button
									onclick={() => { if (i === fiveWhysStep && fiveWhysStep < fiveWhys.length - 1) fiveWhysStep++; }}
									class="w-full text-left"
								>
									<div class="bg-war-dark rounded-lg p-4 border {i === fiveWhysStep && i < fiveWhys.length - 1 ? 'border-war-accent/30 cursor-pointer' : 'border-war-border/30'}">
										<div class="flex items-start gap-3">
											<div class="flex-shrink-0 w-8 h-8 rounded-full bg-war-accent/20 flex items-center justify-center">
												<span class="text-xs font-bold text-war-accent">#{i + 1}</span>
											</div>
											<div class="flex-grow">
												<p class="text-sm font-semibold text-war-warning mb-1">{item.question}</p>
												<p class="text-sm text-war-muted">{item.answer}</p>
											</div>
										</div>
									</div>
								</button>

								{#if i < fiveWhys.length - 1 && i < fiveWhysStep}
									<div class="flex justify-center py-1">
										<span class="text-war-accent text-lg">↓</span>
									</div>
								{/if}
							</div>
						{/if}
					{/each}

					{#if fiveWhysStep === 0}
						<button onclick={() => fiveWhysStep++} class="btn-primary w-full justify-center">
							Siguiente: Por que? →
						</button>
					{/if}

					{#if fiveWhysStep === fiveWhys.length - 1}
						<div class="bg-war-success/5 border border-war-success/20 rounded-lg p-4 fade-in mt-4">
							<p class="text-sm font-bold text-war-success mb-2">CAUSA RAIZ IDENTIFICADA</p>
							<p class="text-sm text-war-muted mb-2">
								El checklist estandar de monitoreo para servicios criticos estaba incompleto.
								No incluia metricas del connection pool.
							</p>
							<p class="text-xs text-war-muted">
								<span class="font-semibold">Action Item:</span> Actualizar el checklist de monitoreo para incluir:
								uso de connection pool, queue depth, y conexiones idle. Dueno: SRE Lead.
								Prioridad: Critica. Deadline: 1 semana.
							</p>
						</div>
					{/if}
				</div>
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 2} class="btn-primary">
					Ver Estructura del Post-Mortem →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 2: Post-mortem Document Structure -->
	{#if currentSection === 2}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Estructura del Post-Mortem (Template Google SRE)</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					Google publico su template de post-mortem en el SRE Book. Es el estandar de facto de la industria.
					Cada seccion tiene un proposito especifico.
				</p>
			</div>

			<div class="space-y-3">
				{#each [
					{
						num: '1',
						title: 'Titulo, Fecha, Autores, Status',
						desc: 'Identificacion basica. El status puede ser: Borrador, En Revision, Aprobado, Completo (todos los action items cerrados).',
						example: 'Titulo: "Caida del servicio de pagos por connection pool exhausto" | Status: En Revision'
					},
					{
						num: '2',
						title: 'Summary (Resumen)',
						desc: '1-2 oraciones que describan QUE paso. Debe ser entendible por alguien que no estuvo en el incidente.',
						example: '"El servicio de pagos estuvo inaccesible por 47 minutos debido a un connection pool exhausto, afectando al 100% de las transacciones de checkout."'
					},
					{
						num: '3',
						title: 'Impact (Impacto)',
						desc: 'Numeros concretos: usuarios afectados, revenue perdido, duracion, datos perdidos, SLA afectado.',
						example: 'Duracion: 47 min | Usuarios: 23,000 | Revenue estimado perdido: $12,500 | SLA violation: Si (99.9% → 99.7%)'
					},
					{
						num: '4',
						title: 'Timeline',
						desc: 'Minuto a minuto. QUE paso, CUANDO, y QUIEN hizo que. Usa UTC. Incluye: deteccion, escalacion, investigacion, mitigacion, resolucion.',
						example: '14:00 - Alerta disparada | 14:12 - IC asignado | 14:15 - Status check completado | 14:22 - Causa raiz identificada | 14:35 - Fix aplicado | 14:47 - Servicio normalizado'
					},
					{
						num: '5',
						title: 'Root Causes (Causas Raiz)',
						desc: 'Resultado del Five Whys u otro analisis de causa raiz. Debe apuntar a SISTEMAS, no personas.',
						example: 'Causa raiz: El checklist de monitoreo de servicios criticos no incluia metricas de connection pool usage.'
					},
					{
						num: '6',
						title: 'Resolution (Resolucion)',
						desc: 'QUE se hizo exactamente para resolver el incidente. Paso a paso.',
						example: '1) Se incremento el connection pool de 500 a 1000 | 2) Se reiniciaron los pods con rolling restart | 3) Se verifico que las metricas volvieran a niveles normales'
					},
					{
						num: '7',
						title: 'Action Items',
						desc: 'CADA action item debe tener: DUENO (persona, no equipo), PRIORIDAD (Critica/Alta/Media), DEADLINE (fecha especifica). Sin estos 3, no es un action item.',
						example: 'Action: Agregar alerta para connection pool > 80% | Dueno: Maria (SRE) | Prioridad: Critica | Deadline: 2024-03-15'
					},
					{
						num: '8',
						title: 'Lessons Learned (Lecciones)',
						desc: 'Que salio bien, que salio mal, y donde tuvimos suerte. Las tres categorias son importantes.',
						example: 'Bien: IC se asigno rapido. Mal: No habia monitoreo del pool. Suerte: No era Black Friday.'
					}
				] as section}
					<div class="card">
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-8 h-8 rounded-full bg-war-accent/20 flex items-center justify-center text-xs font-bold text-war-accent">{section.num}</span>
							<div class="flex-grow">
								<h3 class="text-sm font-bold mb-1">{section.title}</h3>
								<p class="text-xs text-war-muted mb-2">{section.desc}</p>
								<div class="bg-war-dark rounded-lg p-2 border border-war-border/30">
									<p class="text-xs text-war-accent font-mono">{section.example}</p>
								</div>
							</div>
						</div>
					</div>
				{/each}
			</div>

			<div class="text-center">
				<button onclick={() => currentSection = 3} class="btn-primary">
					Hacer el Ejercicio →
				</button>
			</div>
		</div>
	{/if}

	<!-- SECTION 3: Interactive Exercise -->
	{#if currentSection === 3}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Ejercicio Practico: Analiza un Incidente</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					Lee el siguiente resumen de incidente y completa las actividades.
				</p>

				<div class="bg-war-dark rounded-lg p-4 border border-war-border">
					<p class="text-xs text-war-danger font-semibold uppercase tracking-wider mb-2">Resumen del Incidente</p>
					<p class="text-sm text-war-muted leading-relaxed">{exerciseIncident.summary}</p>
				</div>
			</div>

			<!-- Step 1: Identify what went wrong -->
			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-3">Paso 1: Identifica que salio mal</h3>
				<p class="text-xs text-war-muted mb-3">Cual de las siguientes descripciones captura TODOS los problemas del incidente?</p>

				<div class="space-y-2">
					{#each exerciseIncident.options as option, i}
						<button
							onclick={() => selectExercise(i)}
							disabled={exerciseDone}
							class="w-full text-left p-3 rounded-lg border text-sm transition-all {
								exerciseDone && i === 2
									? 'border-war-success/50 bg-war-success/10 text-war-success'
									: exerciseDone && exerciseMultipleChoice === i && i !== 2
										? 'border-war-danger/50 bg-war-danger/10 text-war-danger'
										: exerciseDone
											? 'border-war-border/30 text-war-muted/50 cursor-not-allowed'
											: 'border-war-border hover:border-war-accent/50 cursor-pointer'
							}"
						>
							<div class="flex items-start gap-2">
								<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
									exerciseDone && i === 2 ? 'border-war-success text-war-success' :
									exerciseDone && exerciseMultipleChoice === i ? 'border-war-danger text-war-danger' :
									'border-war-border text-war-muted'
								}">{String.fromCharCode(65 + i)}</span>
								<span>{option}</span>
							</div>
						</button>
					{/each}
				</div>

				{#if exerciseDone}
					<div class="mt-3 p-3 rounded-lg border fade-in {exerciseMultipleChoice === 2 ? 'border-war-success/30 bg-war-success/5' : 'border-war-danger/30 bg-war-danger/5'}">
						{#if exerciseMultipleChoice === 2}
							<p class="text-sm text-war-muted">Correcto. Un buen post-mortem identifica TODOS los problemas, no solo la causa tecnica. La alerta silenciada, la falta de time-boxing, el trabajo duplicado, y la migracion sin validacion son todos problemas sistematicos que necesitan action items.</p>
						{:else if exerciseMultipleChoice === 0}
							<p class="text-sm text-war-muted">Incorrecto. Culpar a la tecnologia no es blameless NI util. El problema no es Elasticsearch; es la falta de validacion post-migracion. Con cualquier tecnologia tendrias el mismo problema.</p>
						{:else if exerciseMultipleChoice === 1}
							<p class="text-sm text-war-muted">Incorrecto. La alerta silenciada es ABSOLUTAMENTE un tema de post-mortem. Los 12 minutos de delay en deteccion pudieron haber sido 0 con alertas configuradas correctamente. El post-mortem debe cubrir TODO, no solo la respuesta del IC.</p>
						{:else}
							<p class="text-sm text-war-muted">Incorrecto. Enfocarse solo en la causa tecnica ignora los problemas de proceso que amplificaron el impacto. La alerta silenciada y la falta de coordinacion aumentaron significativamente el MTTR.</p>
						{/if}
					</div>
				{/if}
			</div>

			<!-- Step 2: Drag and Drop action items -->
			<div class="card">
				<h3 class="text-sm font-bold text-war-accent uppercase tracking-wider mb-3">Paso 2: Asigna los Action Items</h3>
				<p class="text-xs text-war-muted mb-3">Arrastra cada equipo/persona responsable al action item correcto:</p>
			</div>

			<DragDrop
				items={dragItems}
				zones={dragZones}
				onComplete={onDragDropComplete}
				instruction="Arrastra el responsable correcto a cada action item"
			/>

			{#if dragDropDone}
				<div class="text-center fade-in">
					<button onclick={() => currentSection = 4} class="btn-primary">
						Practicas de Google →
					</button>
				</div>
			{/if}
		</div>
	{/if}

	<!-- SECTION 4: Google's Postmortem Culture Practices -->
	{#if currentSection === 4}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Practicas de Google para Fomentar Cultura Post-Mortem</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					Google no solo escribe post-mortems; ha construido toda una cultura alrededor de aprender de los errores.
					Estas son las practicas que documentan en el SRE Workbook:
				</p>
			</div>

			<div class="grid md:grid-cols-2 gap-4">
				<div class="card">
					<div class="text-2xl mb-2">📰</div>
					<h3 class="text-sm font-bold mb-2">Postmortem of the Month</h3>
					<p class="text-xs text-war-muted leading-relaxed">
						Una newsletter mensual que destaca los post-mortems mas interesantes o instructivos de toda la empresa.
						Cualquier equipo puede nominar su post-mortem. El objetivo es que TODA la organizacion aprenda
						de los incidentes de CUALQUIER equipo.
					</p>
				</div>

				<div class="card">
					<div class="text-2xl mb-2">📖</div>
					<h3 class="text-sm font-bold mb-2">Reading Clubs</h3>
					<p class="text-xs text-war-muted leading-relaxed">
						Equipos se reunen periodicamente a leer y discutir post-mortems de OTROS equipos.
						La clave es que lees incidentes de sistemas que no conoces, lo que te da perspectiva
						y te expone a patrones de fallo que nunca habias considerado.
					</p>
				</div>

				<div class="card">
					<div class="text-2xl mb-2">🎡</div>
					<h3 class="text-sm font-bold mb-2">Wheel of Misfortune</h3>
					<p class="text-xs text-war-muted leading-relaxed">
						Un ejercicio de simulacion donde se toma un post-mortem real y se recrea el incidente
						con un equipo diferente. Es como un "juego de rol" donde un facilitador inyecta los eventos
						del incidente y el equipo debe responder en tiempo real. Excelente para entrenamiento de ICs.
					</p>
				</div>

				<div class="card">
					<div class="text-2xl mb-2">🏆</div>
					<h3 class="text-sm font-bold mb-2">Peer Bonuses por Post-Mortems</h3>
					<p class="text-xs text-war-muted leading-relaxed">
						Google otorga peer bonuses (bonificaciones entre pares) a personas que escriben
						post-mortems especialmente utiles o instructivos. Esto refuerza positivamente
						la cultura de documentar y compartir.
					</p>
				</div>
			</div>

			<div class="card">
				<h3 class="text-sm font-bold text-war-info uppercase tracking-wider mb-3">Otros marcos de referencia</h3>
				<div class="space-y-3">
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold">Amazon - Correction of Error (COE)</p>
						<p class="text-xs text-war-muted">Similar al post-mortem de Google, pero con enfasis en "What is the customer impact?" como primera pregunta. Amazon requiere Five Whys y action items con owners.</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold">Atlassian - Blameless Postmortems</p>
						<p class="text-xs text-war-muted">Atlassian publica templates gratuitos y enfatiza que los post-mortems deben hacerse dentro de 48 horas del incidente, mientras la memoria esta fresca.</p>
					</div>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-sm font-semibold">Netflix - Dispatch</p>
						<p class="text-xs text-war-muted">Netflix automatiza parte del post-mortem a traves de su herramienta Dispatch, que captura timeline, participantes, y acciones automaticamente durante el incidente.</p>
					</div>
				</div>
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
				<h2 class="text-lg font-bold mb-3 text-war-accent">Quiz: Post-Mortem y Cultura Blameless</h2>
				<p class="text-war-muted text-sm mb-4">
					4 preguntas sobre post-mortems, Five Whys, y cultura blameless.
					Tus puntos del ejercicio ({exerciseScore + dragDropScore}/5) se suman a este quiz.
				</p>
			</div>

			<Quiz questions={quizQuestions} onComplete={onQuizComplete} />

			{#if quizDone}
				<div class="card border-war-accent/30 glow-accent fade-in">
					<div class="text-center">
						<div class="text-4xl mb-3">
							{totalScore >= 7 ? '🤝' : '📝'}
						</div>
						<h3 class="text-xl font-bold mb-2">Modulo Completado</h3>
						<p class="text-war-muted text-sm mb-3">
							Puntuacion total: <span class="text-war-accent font-bold text-lg">{totalScore}</span> / {maxScore}
						</p>
						<div class="grid grid-cols-3 gap-3 mb-4">
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-muted mb-1">Analisis</p>
								<p class="font-bold text-war-accent">{exerciseScore}/2</p>
							</div>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-muted mb-1">Action Items</p>
								<p class="font-bold text-war-accent">{dragDropScore}/3</p>
							</div>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-muted mb-1">Quiz</p>
								<p class="font-bold text-war-accent">{quizScore}/4</p>
							</div>
						</div>
					</div>
				</div>
			{/if}
		</div>
	{/if}

	<SourcesSection sources={mod.sources} />
	<ModuleNav currentModule={7} />
</div>

<VocabularyFloat moduleId={7} />

{#if showBadge && earnedBadge}
	<BadgeNotification badge={{ ...earnedBadge, unlockedAt: new Date().toISOString() }} onClose={() => showBadge = false} />
{/if}
