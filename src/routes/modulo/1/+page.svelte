<script lang="ts">
	import { base } from '$app/paths';
	import { courseStore, allBadges } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';
	import Quiz from '$lib/components/Quiz.svelte';
	import VocabularyFloat from '$lib/components/VocabularyFloat.svelte';
	import SourcesSection from '$lib/components/SourcesSection.svelte';
	import ModuleNav from '$lib/components/ModuleNav.svelte';
	import BadgeNotification from '$lib/components/BadgeNotification.svelte';

	const moduleData = modules.find(m => m.id === 1)!;

	let activeSection = $state(0);
	let showQuiz = $state(false);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);

	const sections = [
		'El Desastre que Cambio Todo',
		'Las 5 Areas Funcionales del ICS',
		'Principios que Trascienden al Fuego',
		'De los Bosques al Data Center'
	];

	courseStore.startModule(1);

	const questions = [
		{
			question: '¿Cuál fue el problema principal que motivó la creación del ICS en los años 70?',
			options: [
				{ text: 'Los bomberos no tenían suficiente equipo', correct: false, explanation: 'El problema no era de equipo, sino de coordinación entre múltiples agencias que respondían al mismo incidente.' },
				{ text: 'Múltiples agencias no podían coordinarse entre sí durante emergencias', correct: true, explanation: 'Exacto. En los incendios de California de 1970, bomberos, policía y servicios de emergencia usaban diferentes terminologías, estructuras de mando y protocolos. La falta de coordinación costó vidas y recursos.' },
				{ text: 'No existían radios de comunicación', correct: false, explanation: 'Las comunicaciones por radio existían. El problema era que cada agencia usaba sus propios códigos y terminología, haciendo imposible la coordinación efectiva.' },
				{ text: 'El gobierno federal no tenía presupuesto para emergencias', correct: false, explanation: 'El presupuesto no era el problema central. Era la falta de una estructura unificada de comando y coordinación entre agencias.' }
			],
			source: 'FEMA - NIMS Components',
			sourceUrl: 'https://www.fema.gov/emergency-managers/nims/components'
		},
		{
			question: '¿Qué significa el principio de "Unity of Command" (Unidad de Mando)?',
			options: [
				{ text: 'Solo puede haber un comandante en toda la organización', correct: false, explanation: 'Unity of Command no significa un solo líder total. Significa que cada INDIVIDUO reporta a UN solo supervisor, evitando confusión sobre quién da las órdenes.' },
				{ text: 'Cada persona reporta a un único supervisor', correct: true, explanation: 'Correcto. Cada individuo reporta a UN solo supervisor. Esto elimina la confusión de recibir órdenes contradictorias de múltiples jefes. En una War Room de IT, si un ingeniero recibe instrucciones del IC y del CTO al mismo tiempo, hay caos.' },
				{ text: 'Todos los equipos deben usar el mismo software', correct: false, explanation: 'Eso sería más cercano a "Common Terminology" o estandarización de herramientas, no Unity of Command.' },
				{ text: 'El comandante debe estar físicamente presente', correct: false, explanation: 'Unity of Command no requiere presencia física. Se trata de la cadena de reporte: una persona, un supervisor.' }
			],
			source: 'FEMA - NIMS Components',
			sourceUrl: 'https://www.fema.gov/emergency-managers/nims/components'
		},
		{
			question: '¿Cuál es el rango óptimo de "Span of Control" (Alcance de Control) según el ICS?',
			options: [
				{ text: '1-3 reportes directos', correct: false, explanation: 'Ese rango es demasiado pequeño. Aunque 3 es el mínimo aceptable, el rango completo es de 3 a 7.' },
				{ text: '3-7 reportes directos, con 5 como óptimo', correct: true, explanation: 'Correcto. El ICS establece un ratio de supervisión de 3 a 7 personas, con 5 como el número óptimo. Esto asegura que el supervisor pueda gestionar efectivamente a su equipo sin perder control. Más de 7 y las cosas se salen de control, literal.' },
				{ text: '10-15 reportes directos', correct: false, explanation: 'Demasiados. Con 10+ reportes directos, un supervisor no puede mantener conciencia situacional efectiva. Es una receta para el caos.' },
				{ text: 'No hay límite, depende de la experiencia del líder', correct: false, explanation: 'El ICS es muy específico sobre esto: 3-7 con 5 óptimo. No importa qué tan experimentado seas, la capacidad cognitiva humana tiene límites.' }
			],
			source: 'FEMA - NIMS Components',
			sourceUrl: 'https://www.fema.gov/emergency-managers/nims/components'
		},
		{
			question: '¿Quién adaptó por primera vez el sistema ICS para incidentes tecnológicos en Google?',
			options: [
				{ text: 'El equipo de SRE de Google lo creó desde cero', correct: false, explanation: 'No fue creado desde cero. Fue ADAPTADO del ICS existente. La genialidad fue reconocer que los principios de respuesta a emergencias físicas aplican perfectamente a emergencias tecnológicas.' },
				{ text: 'Brent Chapman, un ex-piloto de rescate, creó el framework IMAG', correct: true, explanation: 'Correcto. Brent Chapman, quien tenía experiencia como piloto de rescate, reconoció que los principios del ICS podían transformar la respuesta a incidentes en Google. Creó IMAG (Incident Management At Google), que se convirtió en la base de lo que hoy es estándar en la industria.' },
				{ text: 'PagerDuty fue la primera empresa en usar ICS para IT', correct: false, explanation: 'PagerDuty hizo un trabajo increíble al ABRIR y documentar su framework de respuesta a incidentes, pero Google (a través de Brent Chapman) fue pionera en la adaptación.' },
				{ text: 'FEMA creó una versión digital del ICS para empresas tech', correct: false, explanation: 'FEMA mantiene el ICS original para emergencias nacionales. La adaptación a IT fue iniciativa del sector privado, liderada por Google.' }
			],
			source: 'Brent Chapman - SREcon18 Talk',
			sourceUrl: 'https://www.usenix.org/conference/srecon18americas/presentation/chapman'
		},
		{
			question: '¿Qué principio del ICS permite escalar o reducir la estructura de respuesta según la magnitud del incidente?',
			options: [
				{ text: 'Unity of Command', correct: false, explanation: 'Unity of Command se refiere a que cada persona reporta a un solo supervisor. No tiene que ver con escalabilidad.' },
				{ text: 'Span of Control', correct: false, explanation: 'Span of Control establece el número de reportes directos (3-7). Aunque está relacionado, no es el principio de escalabilidad.' },
				{ text: 'Organización Modular', correct: true, explanation: 'Correcto. La Organización Modular permite que la estructura crezca o se reduzca según la necesidad. Un incidente pequeño puede necesitar solo un IC. Uno grande puede requerir IC, Operations Lead, Communications Lead, múltiples SMEs, y más. Es como LEGO: agregas o quitas piezas según el tamaño del problema.' },
				{ text: 'Common Terminology', correct: false, explanation: 'Common Terminology asegura que todos hablen el mismo idioma. Fundamental, pero no es el principio de escalabilidad.' }
			],
			source: 'Google SRE Book - Managing Incidents',
			sourceUrl: 'https://sre.google/sre-book/managing-incidents/'
		}
	];

	function handleQuizComplete(score: number, total: number) {
		courseStore.completeModule(1, score, total);
		const badge = allBadges.find(b => b.id === 'first-step')!;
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
					Modulo 1 - {moduleData.type}
				</span>
				<h1 class="text-3xl font-bold text-war-text">{moduleData.title}</h1>
				<p class="text-war-muted">{moduleData.subtitle}</p>
			</div>
		</div>
	</div>

	<!-- Table of contents -->
	<div class="card mb-8 fade-in">
		<h2 class="text-sm font-semibold text-war-accent uppercase tracking-wider mb-3">Contenido del Modulo</h2>
		<div class="space-y-2">
			{#each sections as section, i}
				<button
					onclick={() => { activeSection = i; showQuiz = false; }}
					class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
						activeSection === i ? 'bg-war-accent/10 text-war-accent' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
					}"
				>
					<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
						activeSection === i ? 'border-war-accent text-war-accent' : 'border-war-border text-war-muted'
					}">
						{i + 1}
					</span>
					<span class="text-sm">{section}</span>
				</button>
			{/each}
			<button
				onclick={() => showQuiz = true}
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

	<!-- Section Content -->
	{#if !showQuiz}
		{#if activeSection === 0}
			<!-- Section 1: El Desastre que Cambio Todo -->
			<div class="space-y-6 fade-in">
				<div class="card border-l-4 border-l-war-danger">
					<h2 class="text-xl font-bold mb-4 text-war-text">California, 1970: El Fuego que Revelo el Caos</h2>
					<p class="text-war-muted leading-relaxed mb-4">
						En la decada de 1970, una serie de incendios forestales devastadores arrasaron el sur de California. En tan solo 13 dias, 16 personas murieron, mas de 700 estructuras fueron destruidas y se quemaron mas de 500,000 acres de terreno. Pero lo mas tragico no fue el fuego en si, fue la respuesta.
					</p>
					<p class="text-war-muted leading-relaxed mb-4">
						Bomberos de distintos condados, policias estatales, servicios de emergencia federales y voluntarios llegaron al mismo incendio pero operaban como si estuvieran en planetas diferentes. Cada agencia tenia su propia cadena de mando, su propia terminologia y sus propios protocolos de comunicacion.
					</p>
					<div class="bg-war-danger/10 border border-war-danger/30 rounded-lg p-4 mb-4">
						<p class="text-sm font-semibold text-war-danger mb-2">El problema critico:</p>
						<ul class="space-y-2 text-sm text-war-muted">
							<li class="flex items-start gap-2">
								<span class="text-war-danger mt-1">x</span>
								<span>Un jefe de bomberos de un condado daba una orden, y el equipo del condado vecino la ignoraba porque no era "su jefe"</span>
							</li>
							<li class="flex items-start gap-2">
								<span class="text-war-danger mt-1">x</span>
								<span>Cada agencia usaba codigos de radio diferentes: "10-4" para unos no significaba nada para otros</span>
							</li>
							<li class="flex items-start gap-2">
								<span class="text-war-danger mt-1">x</span>
								<span>No habia una persona responsable de coordinar TODO el esfuerzo conjunto</span>
							</li>
							<li class="flex items-start gap-2">
								<span class="text-war-danger mt-1">x</span>
								<span>Los recursos se duplicaban en un area mientras otras zonas criticas quedaban sin atencion</span>
							</li>
						</ul>
					</div>
					<p class="text-war-muted leading-relaxed">
						El resultado: el Congreso de Estados Unidos ordeno la creacion de un sistema que permitiera a CUALQUIER agencia trabajar con CUALQUIER otra de manera coordinada. Asi nacio el <span class="text-war-accent font-bold">Incident Command System (ICS)</span>, que luego evoluciono al <span class="text-war-accent font-bold">National Incident Management System (NIMS)</span> administrado por FEMA.
					</p>
				</div>

				<div class="card bg-war-accent/5 border-war-accent/20">
					<p class="text-sm text-war-accent font-semibold mb-2">Reflexion para IT:</p>
					<p class="text-sm text-war-muted leading-relaxed">
						¿Te suena familiar? Un incidente SEV-1 a las 3 AM. El equipo de backend, el de infraestructura y el de base de datos estan en el mismo call. Cada uno investiga por su cuenta, se pisan unos a otros, nadie sabe quien esta haciendo que, y el CTO entra preguntando "¿por que no se ha resuelto?". Los mismos problemas de California, 50 anos despues, solo que en vez de fuego son servidores caidos.
					</p>
				</div>

				<button onclick={() => activeSection = 1} class="btn-primary w-full justify-center">
					Siguiente: Las 5 Areas Funcionales del ICS →
				</button>
			</div>
		{:else if activeSection === 1}
			<!-- Section 2: The 5 ICS Functional Areas -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">Las 5 Areas Funcionales del ICS</h2>
					<p class="text-war-muted leading-relaxed mb-6">
						El ICS se estructura en 5 areas funcionales. Cada una tiene un proposito especifico y un responsable claro. La belleza del sistema es que puede escalar: en un incidente pequeno, una sola persona puede cubrir todas las funciones. En uno masivo, cada area puede tener equipos completos.
					</p>
				</div>

				<!-- Command -->
				<div class="card border-l-4 border-l-war-accent">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">⭐</span>
						<h3 class="text-lg font-bold text-war-accent">1. Comando (Command)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						El cerebro del operativo. El Incident Commander (IC) dirige toda la respuesta. Establece objetivos, toma decisiones estrategicas y es el punto unico de autoridad. <span class="font-semibold text-war-text">No ejecuta, coordina.</span>
					</p>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-xs text-war-accent font-semibold mb-1">En IT:</p>
						<p class="text-xs text-war-muted">El Incident Commander de una War Room. No toca el teclado, no hace deploys, no revisa logs. Su trabajo es orquestar a los demas.</p>
					</div>
				</div>

				<!-- Operations -->
				<div class="card border-l-4 border-l-war-warning">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">🔧</span>
						<h3 class="text-lg font-bold text-war-warning">2. Operaciones (Operations)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						Los que ejecutan. En un incendio, son los bomberos en el terreno apagando el fuego. Reciben ordenes del Comando y las ejecutan. Son la unica seccion que modifica directamente la situacion.
					</p>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-xs text-war-warning font-semibold mb-1">En IT:</p>
						<p class="text-xs text-war-muted">Los ingenieros que ejecutan los comandos, hacen rollbacks, reinician servicios, modifican configuraciones. Solo actuan bajo direccion del IC.</p>
					</div>
				</div>

				<!-- Planning -->
				<div class="card border-l-4 border-l-war-info">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">📋</span>
						<h3 class="text-lg font-bold text-war-info">3. Planificacion (Planning)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						El equipo que mira hacia adelante. Recolecta informacion, la analiza, documenta la situacion y prepara planes para las proximas fases del incidente. Son los ojos que ven mas alla del problema inmediato.
					</p>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-xs text-war-info font-semibold mb-1">En IT:</p>
						<p class="text-xs text-war-muted">El Scribe que documenta todo y los analistas que monitorean dashboards para anticipar problemas secundarios.</p>
					</div>
				</div>

				<!-- Logistics -->
				<div class="card border-l-4 border-l-war-success">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">📦</span>
						<h3 class="text-lg font-bold text-war-success">4. Logistica (Logistics)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						Los que aseguran que el equipo tenga lo que necesita. En un incendio: agua, comida, equipos de reemplazo, comunicaciones. Sin logistica, la operacion se detiene.
					</p>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-xs text-war-success font-semibold mb-1">En IT:</p>
						<p class="text-xs text-war-muted">Asegurar accesos a sistemas, crear salas de conference call, conseguir licencias temporales, coordinar acceso a cuentas de produccion.</p>
					</div>
				</div>

				<!-- Finance -->
				<div class="card border-l-4 border-l-war-muted">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">💰</span>
						<h3 class="text-lg font-bold text-war-muted">5. Finanzas/Administracion (Finance/Admin)</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-3">
						Rastrean los costos del incidente, gestionan contratos de emergencia y documentan todo para propositos legales y de seguro. En incidentes grandes, esto es critico.
					</p>
					<div class="bg-war-dark rounded-lg p-3">
						<p class="text-xs text-war-accent font-semibold mb-1">En IT:</p>
						<p class="text-xs text-war-muted">Calcular el impacto financiero del downtime, aprobar gastos de emergencia (escalar infraestructura, contratar servicios de soporte premium), documentar SLA breaches.</p>
					</div>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 0} class="btn-secondary flex-1 justify-center">
						← Anterior
					</button>
					<button onclick={() => activeSection = 2} class="btn-primary flex-1 justify-center">
						Siguiente →
					</button>
				</div>
			</div>
		{:else if activeSection === 2}
			<!-- Section 3: Core Principles -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">Principios que Trascienden al Fuego</h2>
					<p class="text-war-muted leading-relaxed mb-2">
						El ICS funciona porque se basa en principios universales de coordinacion humana bajo presion. Estos principios son los mismos que hacen funcionar las War Rooms en Google, Amazon, Netflix y cualquier empresa que maneje incidentes de manera efectiva.
					</p>
				</div>

				<!-- Unity of Command -->
				<div class="card card-interactive">
					<div class="flex items-start gap-4">
						<div class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-accent/10 border border-war-accent/30 flex items-center justify-center text-xl">
							👤
						</div>
						<div>
							<h3 class="text-lg font-bold text-war-accent mb-2">Unidad de Mando (Unity of Command)</h3>
							<p class="text-war-muted leading-relaxed mb-3">
								Cada persona reporta a <span class="text-war-text font-bold">UN solo supervisor</span>. Suena simple, pero en medio de un incidente SEV-1, es comun que un ingeniero reciba instrucciones del IC, del VP de Ingenieria y del CTO al mismo tiempo. Resultado: confusion, acciones contradictorias y tiempo perdido.
							</p>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-danger font-semibold">Antipatron comun en IT:</p>
								<p class="text-xs text-war-muted mt-1">El CTO entra al call y dice "rollback ahora". El IC habia decidido esperar mas datos. El ingeniero no sabe a quien hacerle caso. Caos.</p>
							</div>
						</div>
					</div>
				</div>

				<!-- Span of Control -->
				<div class="card card-interactive">
					<div class="flex items-start gap-4">
						<div class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-warning/10 border border-war-warning/30 flex items-center justify-center text-xl">
							📊
						</div>
						<div>
							<h3 class="text-lg font-bold text-war-warning mb-2">Alcance de Control (Span of Control)</h3>
							<p class="text-war-muted leading-relaxed mb-3">
								Un supervisor puede gestionar efectivamente entre <span class="text-war-text font-bold">3 y 7 personas</span>, con <span class="text-war-text font-bold">5 como el numero optimo</span>. Mas alla de 7, la capacidad de coordinacion se degrada rapidamente.
							</p>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-warning font-semibold">En la practica:</p>
								<p class="text-xs text-war-muted mt-1">Si tu War Room tiene 15 personas y un solo IC, es una receta para el desastre. Necesitas dividir en equipos con lideres que reporten al IC. Es matematica, no opinion.</p>
							</div>
						</div>
					</div>
				</div>

				<!-- Modular Organization -->
				<div class="card card-interactive">
					<div class="flex items-start gap-4">
						<div class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-success/10 border border-war-success/30 flex items-center justify-center text-xl">
							🧩
						</div>
						<div>
							<h3 class="text-lg font-bold text-war-success mb-2">Organizacion Modular</h3>
							<p class="text-war-muted leading-relaxed mb-3">
								La estructura de respuesta se <span class="text-war-text font-bold">expande o contrae</span> segun la magnitud del incidente. Un SEV-4 puede necesitar solo un IC y un ingeniero. Un SEV-1 puede requerir un equipo completo con todos los roles. Como piezas de LEGO: agregas lo que necesitas, quitas lo que sobra.
							</p>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-success font-semibold">Principio clave:</p>
								<p class="text-xs text-war-muted mt-1">El IC MANTIENE todos los roles que no ha delegado. Si no hay Communications Lead asignado, el IC ES el Communications Lead. Esto es critico entenderlo.</p>
							</div>
						</div>
					</div>
				</div>

				<!-- Common Terminology -->
				<div class="card card-interactive">
					<div class="flex items-start gap-4">
						<div class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-info/10 border border-war-info/30 flex items-center justify-center text-xl">
							💬
						</div>
						<div>
							<h3 class="text-lg font-bold text-war-info mb-2">Terminologia Comun (Common Terminology)</h3>
							<p class="text-war-muted leading-relaxed mb-3">
								Todos los involucrados usan el <span class="text-war-text font-bold">mismo lenguaje</span>. Cuando dices "SEV-1", todos entienden lo mismo. Cuando dices "IC", no hay ambiguedad. Esto elimina malentendidos que en situaciones de estres son mortales (literal, en el caso de bomberos).
							</p>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-info font-semibold">Ejemplo real:</p>
								<p class="text-xs text-war-muted mt-1">"El servicio esta lento" significa cosas diferentes para un frontend developer, un DBA y un SRE. "Latencia p99 en el API Gateway por encima de 2 segundos desde hace 15 minutos" es informacion que TODOS entienden igual.</p>
							</div>
						</div>
					</div>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 1} class="btn-secondary flex-1 justify-center">
						← Anterior
					</button>
					<button onclick={() => activeSection = 3} class="btn-primary flex-1 justify-center">
						Siguiente →
					</button>
				</div>
			</div>
		{:else if activeSection === 3}
			<!-- Section 4: How IT adopted ICS -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">De los Bosques al Data Center</h2>
					<p class="text-war-muted leading-relaxed">
						La transicion de ICS al mundo tecnologico no fue accidental. Fue impulsada por personas que vivieron en ambos mundos y reconocieron que los problemas de coordinacion bajo presion son universales.
					</p>
				</div>

				<div class="card border-l-4 border-l-war-accent">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">🚁</span>
						<h3 class="text-lg font-bold text-war-accent">Brent Chapman y el Nacimiento de IMAG</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-4">
						Brent Chapman no era un ingeniero de software tipico. Antes de trabajar en Google, fue <span class="text-war-text font-bold">piloto de rescate</span>. Conocia el ICS de primera mano, lo habia vivido en emergencias reales donde la coordinacion deficiente costaba vidas.
					</p>
					<p class="text-war-muted leading-relaxed mb-4">
						Cuando llego a Google y vio como se manejaban los incidentes tecnologicos, reconocio los mismos patrones de caos que habia visto en emergencias fisicas: gente haciendo cosas sin coordinacion, nadie con autoridad clara, comunicacion desorganizada. Asi creo <span class="text-war-accent font-bold">IMAG (Incident Management At Google)</span>.
					</p>
					<p class="text-war-muted leading-relaxed">
						IMAG tomo los principios del ICS y los adapto al contexto tecnologico. Los roles cambiaron de nombre, las herramientas eran diferentes, pero la estructura era la misma: mando unificado, control de alcance, organizacion modular, terminologia comun.
					</p>
				</div>

				<div class="card border-l-4 border-l-war-success">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">📖</span>
						<h3 class="text-lg font-bold text-war-success">PagerDuty Abre las Puertas</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-4">
						PagerDuty hizo algo revolucionario: <span class="text-war-text font-bold">abrio su framework completo de respuesta a incidentes</span> al publico. Documentaron todo: roles, protocolos de comunicacion, checklists, entrenamiento. Lo hicieron open-source en <a href="https://response.pagerduty.com" target="_blank" rel="noopener" class="text-war-accent underline hover:text-war-text">response.pagerduty.com</a>.
					</p>
					<p class="text-war-muted leading-relaxed">
						Esto democratizo el conocimiento. Ya no necesitabas ser Google para tener un framework de incident management de clase mundial. Cualquier startup, cualquier equipo podia adoptarlo y adaptarlo.
					</p>
				</div>

				<div class="card border-l-4 border-l-war-info">
					<div class="flex items-center gap-3 mb-3">
						<span class="text-2xl">🌍</span>
						<h3 class="text-lg font-bold text-war-info">El Estandar de la Industria Hoy</h3>
					</div>
					<p class="text-war-muted leading-relaxed mb-4">
						Hoy, practicamente toda empresa de tecnologia seria usa algun derivado del ICS para manejar incidentes:
					</p>
					<ul class="space-y-2 text-war-muted">
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-1">→</span>
							<span><span class="font-semibold text-war-text">Google:</span> IMAG, documentado extensamente en el SRE Book</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-1">→</span>
							<span><span class="font-semibold text-war-text">PagerDuty:</span> Framework abierto con documentacion completa</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-1">→</span>
							<span><span class="font-semibold text-war-text">Netflix:</span> Dispatch, su framework de gestion de incidentes</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-1">→</span>
							<span><span class="font-semibold text-war-text">Atlassian:</span> Guias de Incident Management integradas con sus productos</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-1">→</span>
							<span><span class="font-semibold text-war-text">Meta, Microsoft, Amazon:</span> Todos con frameworks inspirados en ICS</span>
						</li>
					</ul>
				</div>

				<div class="card bg-war-accent/5 border-war-accent/20">
					<p class="text-sm font-semibold text-war-accent mb-2">La leccion fundamental:</p>
					<p class="text-sm text-war-muted leading-relaxed">
						Un sistema creado para coordinar bomberos en incendios forestales resulto ser la mejor base para coordinar ingenieros durante incidentes tecnologicos. ¿Por que? Porque el problema nunca fue tecnico, siempre fue <span class="text-war-text font-bold">humano</span>: coordinacion, comunicacion y toma de decisiones bajo presion.
					</p>
				</div>

				<button onclick={() => showQuiz = true} class="btn-primary w-full justify-center">
					Ir al Quiz de Evaluacion →
				</button>
			</div>
		{/if}
	{:else}
		<!-- Quiz Section -->
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-xl font-bold mb-2 text-war-text">Quiz: Origenes del ICS</h2>
				<p class="text-war-muted text-sm">Demuestra que entendiste los conceptos fundamentales. 5 preguntas basadas en las fuentes oficiales de FEMA, Google SRE y PagerDuty.</p>
			</div>
			<Quiz {questions} onComplete={handleQuizComplete} />
		</div>
	{/if}

	<!-- Sources -->
	<SourcesSection sources={moduleData.sources} />

	<!-- Navigation -->
	<ModuleNav currentModule={1} />
</div>

<!-- Vocabulary Float -->
<VocabularyFloat moduleId={1} />

<!-- Badge Notification -->
{#if earnedBadge}
	<BadgeNotification badge={earnedBadge} onClose={() => earnedBadge = null} />
{/if}
