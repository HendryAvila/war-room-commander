<script lang="ts">
	import { base } from '$app/paths';
	import { courseStore, allBadges } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';
	import Quiz from '$lib/components/Quiz.svelte';
	import DragDrop from '$lib/components/DragDrop.svelte';
	import VocabularyFloat from '$lib/components/VocabularyFloat.svelte';
	import SourcesSection from '$lib/components/SourcesSection.svelte';
	import ModuleNav from '$lib/components/ModuleNav.svelte';
	import BadgeNotification from '$lib/components/BadgeNotification.svelte';

	const moduleData = modules.find(m => m.id === 2)!;

	let activeSection = $state(0);
	let showDragDrop = $state(false);
	let showQuiz = $state(false);
	let dragDropScore = $state(0);
	let quizScore = $state(0);
	let dragDropCompleted = $state(false);
	let quizCompleted = $state(false);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);

	const sections = [
		'Los 6 Roles de la War Room',
		'Incident Commander (IC)',
		'Operations Lead (OL)',
		'Communications Lead (CL)',
		'Scribe',
		'SME y Deputy'
	];

	courseStore.startModule(2);

	// Drag & Drop data
	const dragItems = [
		{ id: 'ic', label: 'Incident Commander' },
		{ id: 'ol', label: 'Operations Lead' },
		{ id: 'cl', label: 'Communications Lead' },
		{ id: 'scribe', label: 'Scribe' },
		{ id: 'sme', label: 'Subject Matter Expert' },
		{ id: 'deputy', label: 'Deputy' }
	];

	const dragZones = [
		{
			id: 'zone-coordinator',
			label: 'Coordina la respuesta completa. No toca el teclado. Tiene autoridad maxima durante el incidente, sin importar el rango organizacional.',
			correctItemId: 'ic',
			description: '¿Quien lidera sin ejecutar?'
		},
		{
			id: 'zone-executor',
			label: 'Unico equipo que modifica sistemas en produccion. Ejecuta las acciones bajo la direccion del IC.',
			correctItemId: 'ol',
			description: '¿Quien tiene las manos en el teclado?'
		},
		{
			id: 'zone-comms',
			label: 'Gestiona TODA la comunicacion: status pages, updates a stakeholders, notificaciones a clientes. Es la voz oficial del incidente.',
			correctItemId: 'cl',
			description: '¿Quien habla con el mundo exterior?'
		},
		{
			id: 'zone-docs',
			label: 'Documenta TODO en tiempo real: acciones, decisiones, timestamps. Su registro es oro para el post-mortem.',
			correctItemId: 'scribe',
			description: '¿Quien es la memoria del incidente?'
		},
		{
			id: 'zone-expert',
			label: 'Experto en un dominio especifico (base de datos, red, frontend). Diagnostica y propone soluciones bajo la direccion del Operations Lead.',
			correctItemId: 'sme',
			description: '¿Quien tiene el conocimiento tecnico profundo?'
		},
		{
			id: 'zone-backup',
			label: 'Respaldo del IC. Monitorea lo que el IC podria pasar por alto. Debe tener la misma capacitacion y autoridad potencial.',
			correctItemId: 'deputy',
			description: '¿Quien vigila al vigilante?'
		}
	];

	const questions = [
		{
			question: '¿Por que el Incident Commander NO debe tocar el teclado durante un incidente?',
			options: [
				{ text: 'Porque no tiene conocimiento tecnico suficiente', correct: false, explanation: 'El IC puede ser perfectamente tecnico. La razon no es falta de conocimiento, sino de ENFOQUE. Si el IC esta haciendo troubleshooting, ¿quien coordina?' },
				{ text: 'Porque perderia la vision general del incidente al enfocarse en un problema especifico', correct: true, explanation: 'Exacto. El IC necesita mantener la vision panoramica: ¿que equipos estan trabajando en que? ¿Hay bloqueos? ¿Se necesitan mas recursos? ¿Los updates estan saliendo a tiempo? Si se mete a debuggear, pierde esta vision y la respuesta se descoordina. Como dice Google SRE: "If the IC is debugging, nobody is commanding."' },
				{ text: 'Porque es una regla arbitraria del framework', correct: false, explanation: 'No es arbitraria. Esta respaldada por decadas de experiencia en manejo de emergencias. Un comandante de bomberos que agarra la manguera deja de coordinar al equipo.' },
				{ text: 'Porque siempre hay alguien mas calificado para ejecutar', correct: false, explanation: 'No necesariamente. El IC podria ser el mas calificado tecnicamente, pero su rol durante el incidente es COORDINAR, no ejecutar. Las habilidades de coordinacion bajo presion son diferentes a las tecnicas.' }
			],
			source: 'Google SRE - Managing Incidents',
			sourceUrl: 'https://sre.google/sre-book/managing-incidents/'
		},
		{
			question: 'En una War Room con un IC y 4 ingenieros, pero SIN Communications Lead asignado, ¿quien maneja las comunicaciones?',
			options: [
				{ text: 'Nadie, las comunicaciones se omiten hasta que alguien las tome', correct: false, explanation: 'Jamas. Las comunicaciones durante un incidente NO son opcionales. Los stakeholders necesitan saber que esta pasando. Sin comunicacion, el panico se multiplica.' },
				{ text: 'Cualquier ingeniero que tenga tiempo', correct: false, explanation: 'Las comunicaciones NO pueden ser "lo que alguien haga cuando tenga tiempo". Requieren mensajes consistentes, coordinados y con el tono correcto. No se improvisan.' },
				{ text: 'El Incident Commander, porque retiene todos los roles no delegados', correct: true, explanation: 'Correcto. Segun Google SRE y PagerDuty: "El IC MANTIENE todos los roles que no ha delegado explicitamente." Si no hay CL, el IC es el CL. Si no hay Scribe, el IC es el Scribe. Esta es la razon por la cual escalar y delegar roles es tan importante a medida que el incidente crece.' },
				{ text: 'El VP o manager del equipo mas afectado', correct: false, explanation: 'El VP o manager NO tiene rol en la War Room a menos que el IC se lo asigne explicitamente. La jerarquia organizacional NO aplica durante un incidente. El IC tiene autoridad total.' }
			],
			source: 'PagerDuty - Different Roles',
			sourceUrl: 'https://response.pagerduty.com/before/different_roles/'
		},
		{
			question: '¿Cual es la diferencia clave entre el Operations Lead y el Subject Matter Expert (SME)?',
			options: [
				{ text: 'El OL tiene mas experiencia que el SME', correct: false, explanation: 'No es cuestion de experiencia. Un SME puede tener 20 anos de experiencia en bases de datos, mas que el OL. La diferencia es de ROL, no de senioridad.' },
				{ text: 'El OL coordina las acciones tecnicas; el SME aporta conocimiento de dominio y diagnostica', correct: true, explanation: 'Correcto. El OL es como el sargento que dirige las operaciones tecnicas: decide QUE se ejecuta y en que orden, bajo la estrategia del IC. El SME es el especialista que dice "creo que el problema esta en el connection pool porque veo estos sintomas". El OL decide si actuar sobre ese diagnostico y asigna la ejecucion.' },
				{ text: 'El SME puede modificar sistemas y el OL no', correct: false, explanation: 'Es al reves. El Operations Lead y su equipo son quienes modifican sistemas. El SME diagnostica y recomienda, pero las modificaciones pasan por el OL.' },
				{ text: 'Son lo mismo con nombres diferentes', correct: false, explanation: 'Definitivamente no. Tienen responsabilidades muy distintas. Confundir roles es exactamente el tipo de caos que el ICS intenta prevenir.' }
			],
			source: 'Atlassian - Incident Commander Role',
			sourceUrl: 'https://www.atlassian.com/incident-management/incident-response/incident-commander'
		},
		{
			question: '¿Por que el Deputy debe tener la misma capacitacion que el IC?',
			options: [
				{ text: 'Para poder reemplazar al IC si este se agota, se desconecta o si el incidente se extiende', correct: true, explanation: 'Correcto. Los incidentes pueden durar horas, incluso dias. El IC es humano y se agota. El Deputy debe poder tomar el mando EN CUALQUIER MOMENTO sin perder el ritmo. Ademas, el Deputy monitorea lo que el IC podria estar pasando por alto: un equipo bloqueado, un update que no se envio, un recurso que se necesita. Es el "segundo par de ojos" critico.' },
				{ text: 'Es un requisito burocratico sin importancia practica', correct: false, explanation: 'Nada en el framework de incident management es burocratico. Cada rol existe porque su ausencia se ha demostrado catastrofica en incidentes reales.' },
				{ text: 'Para que pueda cuestionar las decisiones del IC publicamente', correct: false, explanation: 'El Deputy NO cuestiona al IC publicamente. Si tiene preocupaciones, las comunica AL IC en privado. La Unidad de Mando debe respetarse frente al equipo. El Deputy complementa, no compite.' },
				{ text: 'Solo por si el IC no se presenta al inicio del incidente', correct: false, explanation: 'No es solo por la ausencia inicial. El relevo durante un incidente largo es la razon principal. Tambien cubre: IC necesita un break, IC se distrae con un problema especifico, IC necesita salir del call temporalmente.' }
			],
			source: 'PagerDuty - Different Roles',
			sourceUrl: 'https://response.pagerduty.com/before/different_roles/'
		}
	];

	function handleDragDropComplete(correct: number, total: number) {
		dragDropScore = correct;
		dragDropCompleted = true;
		checkModuleCompletion();
	}

	function handleQuizComplete(score: number, total: number) {
		quizScore = score;
		quizCompleted = true;
		checkModuleCompletion();
	}

	function checkModuleCompletion() {
		if (dragDropCompleted && quizCompleted) {
			const totalScore = dragDropScore + quizScore;
			const maxScore = 10; // 6 drag-drop + 4 quiz
			courseStore.completeModule(2, totalScore, maxScore);
		} else if (dragDropCompleted && !showQuiz) {
			// partial: just drag drop done
		} else if (quizCompleted) {
			const totalScore = dragDropScore + quizScore;
			const maxScore = 10;
			courseStore.completeModule(2, totalScore, maxScore);
		}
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
					Modulo 2 - {moduleData.type}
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
					onclick={() => { activeSection = i; showDragDrop = false; showQuiz = false; }}
					class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
						!showDragDrop && !showQuiz && activeSection === i ? 'bg-war-accent/10 text-war-accent' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
					}"
				>
					<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
						!showDragDrop && !showQuiz && activeSection === i ? 'border-war-accent text-war-accent' : 'border-war-border text-war-muted'
					}">
						{i + 1}
					</span>
					<span class="text-sm">{section}</span>
				</button>
			{/each}
			<button
				onclick={() => { showDragDrop = true; showQuiz = false; }}
				class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
					showDragDrop ? 'bg-war-accent/10 text-war-accent' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
				}"
			>
				<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
					showDragDrop ? 'border-war-accent text-war-accent' : 'border-war-border text-war-muted'
				}">
					🎯
				</span>
				<span class="text-sm">Ejercicio: Arrastra y Suelta</span>
			</button>
			<button
				onclick={() => { showQuiz = true; showDragDrop = false; }}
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

	<!-- Content Sections -->
	{#if !showDragDrop && !showQuiz}
		{#if activeSection === 0}
			<!-- Section 1: Overview -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">Los 6 Roles que Hacen Funcionar una War Room</h2>
					<p class="text-war-muted leading-relaxed mb-4">
						Una War Room efectiva no es un grupo de personas gritando soluciones. Es un equipo con <span class="text-war-text font-bold">roles claramente definidos</span>, donde cada persona sabe exactamente que hacer y, igual de importante, que NO hacer.
					</p>
					<p class="text-war-muted leading-relaxed mb-6">
						Estos 6 roles estan definidos por los frameworks de Google SRE, PagerDuty y Atlassian. No son teoria academica: son el resultado de miles de incidentes reales en las empresas de tecnologia mas grandes del mundo.
					</p>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div class="card card-interactive border-l-4 border-l-war-accent">
						<div class="flex items-center gap-2 mb-2">
							<span class="text-xl">⭐</span>
							<h3 class="font-bold text-war-accent">Incident Commander</h3>
						</div>
						<p class="text-sm text-war-muted">Coordina todo. No ejecuta nada.</p>
					</div>

					<div class="card card-interactive border-l-4 border-l-war-warning">
						<div class="flex items-center gap-2 mb-2">
							<span class="text-xl">🔧</span>
							<h3 class="font-bold text-war-warning">Operations Lead</h3>
						</div>
						<p class="text-sm text-war-muted">El unico que modifica sistemas.</p>
					</div>

					<div class="card card-interactive border-l-4 border-l-war-info">
						<div class="flex items-center gap-2 mb-2">
							<span class="text-xl">📡</span>
							<h3 class="font-bold text-war-info">Communications Lead</h3>
						</div>
						<p class="text-sm text-war-muted">La voz oficial del incidente.</p>
					</div>

					<div class="card card-interactive border-l-4 border-l-war-success">
						<div class="flex items-center gap-2 mb-2">
							<span class="text-xl">📝</span>
							<h3 class="font-bold text-war-success">Scribe</h3>
						</div>
						<p class="text-sm text-war-muted">La memoria del incidente.</p>
					</div>

					<div class="card card-interactive border-l-4 border-l-war-danger">
						<div class="flex items-center gap-2 mb-2">
							<span class="text-xl">🧠</span>
							<h3 class="font-bold text-war-danger">SME</h3>
						</div>
						<p class="text-sm text-war-muted">El conocimiento tecnico profundo.</p>
					</div>

					<div class="card card-interactive border-l-4 border-l-war-muted">
						<div class="flex items-center gap-2 mb-2">
							<span class="text-xl">🛡️</span>
							<h3 class="font-bold">Deputy</h3>
						</div>
						<p class="text-sm text-war-muted">El respaldo del IC.</p>
					</div>
				</div>

				<div class="card bg-war-accent/5 border-war-accent/20">
					<p class="text-sm font-semibold text-war-accent mb-2">Principio fundamental (Google SRE):</p>
					<p class="text-sm text-war-muted leading-relaxed italic">
						"El IC mantiene TODOS los roles que no ha delegado explicitamente. Si no has asignado un Communications Lead, TU eres el Communications Lead."
					</p>
				</div>

				<button onclick={() => activeSection = 1} class="btn-primary w-full justify-center">
					Explorar Cada Rol en Detalle →
				</button>
			</div>
		{:else if activeSection === 1}
			<!-- Incident Commander -->
			<div class="space-y-6 fade-in">
				<div class="card border-l-4 border-l-war-accent">
					<div class="flex items-center gap-3 mb-4">
						<span class="text-3xl">⭐</span>
						<div>
							<h2 class="text-xl font-bold text-war-accent">Incident Commander (IC)</h2>
							<p class="text-sm text-war-muted">El director de orquesta de la War Room</p>
						</div>
					</div>

					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-semibold text-war-success uppercase tracking-wider mb-2">Lo que SI hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Coordina a todos los equipos y mantiene la vision panoramica del incidente</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Toma decisiones estrategicas: ¿hacemos rollback? ¿escalamos mas personas? ¿cambiamos de enfoque?</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Asigna tareas con nombre especifico, tiempo limite y confirmacion</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Mantiene la cadencia de comunicacion: updates regulares segun severidad</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Tiene autoridad MAXIMA durante el incidente, sin importar el rango organizacional</span>
								</li>
							</ul>
						</div>

						<div>
							<h3 class="text-sm font-semibold text-war-danger uppercase tracking-wider mb-2">Lo que NO hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO toca el teclado. NO hace troubleshooting directamente</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO modifica sistemas en produccion</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO se sumerge en detalles tecnicos a costa de perder la vision general</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO cede ante presion de ejecutivos para saltar el proceso</span>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div class="card bg-war-danger/5 border-war-danger/20">
					<p class="text-sm font-semibold text-war-danger mb-2">Error clasico:</p>
					<p class="text-sm text-war-muted leading-relaxed">
						Un IC que es un excelente ingeniero ve un error en los logs y dice "ya se que es, dejame arreglarlo". Se mete a debuggear, se concentra en ESE problema, y mientras tanto: otro equipo esta bloqueado esperando direccion, los updates a stakeholders se atrasan 20 minutos, y llega un VP preguntando que pasa. La War Room se descontrola. <span class="text-war-text font-bold">Si el IC esta debuggeando, nadie esta comandando.</span>
					</p>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 0} class="btn-secondary flex-1 justify-center">← Anterior</button>
					<button onclick={() => activeSection = 2} class="btn-primary flex-1 justify-center">Operations Lead →</button>
				</div>
			</div>
		{:else if activeSection === 2}
			<!-- Operations Lead -->
			<div class="space-y-6 fade-in">
				<div class="card border-l-4 border-l-war-warning">
					<div class="flex items-center gap-3 mb-4">
						<span class="text-3xl">🔧</span>
						<div>
							<h2 class="text-xl font-bold text-war-warning">Operations Lead (OL)</h2>
							<p class="text-sm text-war-muted">Las manos que ejecutan bajo direccion</p>
						</div>
					</div>

					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-semibold text-war-success uppercase tracking-wider mb-2">Lo que SI hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Es el UNICO equipo autorizado para modificar sistemas en produccion durante el incidente</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Ejecuta acciones tecnicas: rollbacks, restarts, cambios de configuracion, escalar infraestructura</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Coordina a los SMEs que trabajan en el diagnostico</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Reporta al IC el estado de las acciones tecnicas y los resultados</span>
								</li>
							</ul>
						</div>

						<div>
							<h3 class="text-sm font-semibold text-war-danger uppercase tracking-wider mb-2">Lo que NO hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO decide la estrategia general. Eso es del IC</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO comunica directamente con stakeholders o clientes</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO actua por cuenta propia sin aprobacion del IC para acciones de alto impacto</span>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div class="card bg-war-warning/5 border-war-warning/20">
					<p class="text-sm font-semibold text-war-warning mb-2">La regla de oro del OL:</p>
					<p class="text-sm text-war-muted leading-relaxed">
						Antes de ejecutar cualquier accion de alto impacto (rollback de deploy, failover de base de datos, reinicio de servicio critico), el OL debe obtener confirmacion del IC. No es burocracia, es control. El IC puede saber que hay otra accion en paralelo que se veria afectada.
					</p>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 1} class="btn-secondary flex-1 justify-center">← Anterior</button>
					<button onclick={() => activeSection = 3} class="btn-primary flex-1 justify-center">Communications Lead →</button>
				</div>
			</div>
		{:else if activeSection === 3}
			<!-- Communications Lead -->
			<div class="space-y-6 fade-in">
				<div class="card border-l-4 border-l-war-info">
					<div class="flex items-center gap-3 mb-4">
						<span class="text-3xl">📡</span>
						<div>
							<h2 class="text-xl font-bold text-war-info">Communications Lead (CL)</h2>
							<p class="text-sm text-war-muted">La voz oficial del incidente</p>
						</div>
					</div>

					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-semibold text-war-success uppercase tracking-wider mb-2">Lo que SI hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Gestiona TODA la comunicacion externa: status pages, emails a clientes, posts en redes sociales</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Gestiona comunicacion interna: updates a management, otros equipos afectados, canal de Slack del incidente</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Mantiene la cadencia de updates segun la severidad (cada 15 min para SEV-1, cada 30 min para SEV-2)</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Filtra y protege al equipo tecnico de interrupciones de stakeholders</span>
								</li>
							</ul>
						</div>

						<div>
							<h3 class="text-sm font-semibold text-war-danger uppercase tracking-wider mb-2">Lo que NO hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO inventa informacion. Solo comunica lo que el IC y el equipo le proporcionan</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO da ETAs a menos que el IC lo autorice</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO participa en el troubleshooting tecnico</span>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div class="card bg-war-info/5 border-war-info/20">
					<p class="text-sm font-semibold text-war-info mb-2">La regla mas importante del CL:</p>
					<p class="text-sm text-war-muted leading-relaxed">
						SIEMPRE envia updates en el tiempo programado, incluso si no hay novedades. Un update que dice "seguimos investigando, proxima actualizacion en 15 minutos" es infinitamente mejor que el silencio. El silencio genera panico. El panico genera presion. La presion genera errores.
					</p>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 2} class="btn-secondary flex-1 justify-center">← Anterior</button>
					<button onclick={() => activeSection = 4} class="btn-primary flex-1 justify-center">Scribe →</button>
				</div>
			</div>
		{:else if activeSection === 4}
			<!-- Scribe -->
			<div class="space-y-6 fade-in">
				<div class="card border-l-4 border-l-war-success">
					<div class="flex items-center gap-3 mb-4">
						<span class="text-3xl">📝</span>
						<div>
							<h2 class="text-xl font-bold text-war-success">Scribe</h2>
							<p class="text-sm text-war-muted">La memoria en tiempo real del incidente</p>
						</div>
					</div>

					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-semibold text-war-success uppercase tracking-wider mb-2">Lo que SI hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Documenta CADA accion, decision y observacion con timestamp preciso</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Mantiene el timeline del incidente actualizado en tiempo real</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Registra quien hizo que y cuando: "14:23 - Maria ejecuto rollback del servicio de pagos"</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Su registro es la base fundamental del post-mortem. Sin el, reconstruir los hechos es casi imposible</span>
								</li>
							</ul>
						</div>

						<div>
							<h3 class="text-sm font-semibold text-war-danger uppercase tracking-wider mb-2">Lo que NO hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO opina sobre las decisiones tecnicas. Su rol es documentar, no juzgar</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO edita ni filtra la informacion. Registra los hechos tal como ocurren</span>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div class="card bg-war-success/5 border-war-success/20">
					<p class="text-sm font-semibold text-war-success mb-2">¿Por que el timeline es "oro"?</p>
					<p class="text-sm text-war-muted leading-relaxed">
						Despues de un incidente, la memoria humana es notoriamente poco confiable. La gente olvida detalles, confunde tiempos, y las narrativas se distorsionan. El timeline del Scribe es el registro objetivo de lo que realmente ocurrio. Sin el, el post-mortem se convierte en un "recuerdo yo que..." que no lleva a mejoras reales.
					</p>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 3} class="btn-secondary flex-1 justify-center">← Anterior</button>
					<button onclick={() => activeSection = 5} class="btn-primary flex-1 justify-center">SME y Deputy →</button>
				</div>
			</div>
		{:else if activeSection === 5}
			<!-- SME & Deputy -->
			<div class="space-y-6 fade-in">
				<!-- SME -->
				<div class="card border-l-4 border-l-war-danger">
					<div class="flex items-center gap-3 mb-4">
						<span class="text-3xl">🧠</span>
						<div>
							<h2 class="text-xl font-bold text-war-danger">Subject Matter Expert (SME)</h2>
							<p class="text-sm text-war-muted">El especialista de dominio</p>
						</div>
					</div>

					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-semibold text-war-success uppercase tracking-wider mb-2">Lo que SI hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Aporta conocimiento profundo de un area especifica: base de datos, red, aplicacion, infraestructura</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Diagnostica problemas dentro de su area de expertise</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Propone soluciones tecnicas basadas en su experiencia</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Ejecuta acciones tecnicas bajo la direccion del Operations Lead</span>
								</li>
							</ul>
						</div>

						<div>
							<h3 class="text-sm font-semibold text-war-danger uppercase tracking-wider mb-2">Lo que NO hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO actua por cuenta propia sin coordinacion con el OL o IC</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO se "pierde" investigando rabbit holes sin time-box</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO toma decisiones estrategicas. Ese es el rol del IC</span>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<!-- Deputy -->
				<div class="card border-l-4 border-l-war-muted">
					<div class="flex items-center gap-3 mb-4">
						<span class="text-3xl">🛡️</span>
						<div>
							<h2 class="text-xl font-bold">Deputy (Adjunto del IC)</h2>
							<p class="text-sm text-war-muted">El segundo par de ojos critico</p>
						</div>
					</div>

					<div class="space-y-4">
						<div>
							<h3 class="text-sm font-semibold text-war-success uppercase tracking-wider mb-2">Lo que SI hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Monitorea lo que el IC podria estar pasando por alto: equipos bloqueados, updates atrasados</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Esta listo para asumir el mando en CUALQUIER momento</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Lleva seguimiento del tiempo (¿cuanto llevamos? ¿cuando fue el ultimo update?)</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-success mt-0.5">✓</span>
									<span>Alerta al IC de manera PRIVADA si detecta un problema con la direccion</span>
								</li>
							</ul>
						</div>

						<div>
							<h3 class="text-sm font-semibold text-war-danger uppercase tracking-wider mb-2">Lo que NO hace:</h3>
							<ul class="space-y-2">
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO contradice al IC publicamente. Si tiene dudas, las comunica en privado</span>
								</li>
								<li class="flex items-start gap-2 text-sm text-war-muted">
									<span class="text-war-danger mt-0.5">✗</span>
									<span>NO da ordenes al equipo a menos que haya asumido oficialmente el mando</span>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<button onclick={() => { showDragDrop = true; }} class="btn-primary w-full justify-center">
					Ir al Ejercicio Interactivo →
				</button>
			</div>
		{/if}
	{:else if showDragDrop}
		<!-- Drag & Drop Exercise -->
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-xl font-bold mb-2 text-war-text">Ejercicio: Identifica los Roles</h2>
				<p class="text-war-muted text-sm">Arrastra cada rol a la descripcion que le corresponde. Demuestra que puedes identificar quien hace que en una War Room.</p>
			</div>

			<DragDrop
				items={dragItems}
				zones={dragZones}
				onComplete={handleDragDropComplete}
				instruction="Arrastra cada ROL a su descripcion correcta"
			/>

			{#if dragDropCompleted}
				<button onclick={() => { showDragDrop = false; showQuiz = true; }} class="btn-primary w-full justify-center">
					Continuar al Quiz →
				</button>
			{/if}
		</div>
	{:else if showQuiz}
		<!-- Quiz -->
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-xl font-bold mb-2 text-war-text">Quiz: Roles de la War Room</h2>
				<p class="text-war-muted text-sm">4 preguntas sobre las responsabilidades y limites de cada rol.</p>
			</div>
			<Quiz {questions} onComplete={handleQuizComplete} />
		</div>
	{/if}

	<!-- Sources -->
	<SourcesSection sources={moduleData.sources} />

	<!-- Navigation -->
	<ModuleNav currentModule={2} />
</div>

<!-- Vocabulary Float -->
<VocabularyFloat moduleId={2} />

<!-- Badge Notification -->
{#if earnedBadge}
	<BadgeNotification badge={earnedBadge} onClose={() => earnedBadge = null} />
{/if}
