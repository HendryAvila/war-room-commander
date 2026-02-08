<script lang="ts">
	import { base } from '$app/paths';
	import BranchingScenario from '$lib/components/BranchingScenario.svelte';
	import type { ScenarioNode } from '$lib/components/BranchingScenario.svelte';
	import ModuleNav from '$lib/components/ModuleNav.svelte';
	import VocabularyFloat from '$lib/components/VocabularyFloat.svelte';
	import SourcesSection from '$lib/components/SourcesSection.svelte';
	import BadgeNotification from '$lib/components/BadgeNotification.svelte';
	import { courseStore, allBadges } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';

	const mod = modules.find(m => m.id === 8)!;

	let examStarted = $state(false);
	let examScore = $state(0);
	let examDone = $state(false);
	let showBadge = $state(false);
	let showBadge2 = $state(false);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);
	let earnedBadge2 = $state<typeof allBadges[number] | null>(null);

	// Track scores per criteria
	let criteriaScores = $state({
		calm: 0,         // Criteria 1: calm under pressure (max 3)
		authority: 0,    // Criteria 2: say no to superior (max 3)
		delegate: 0,     // Criteria 3: let go of keyboard (max 3)
		communication: 0, // Criteria 4: clear communication (max 3)
		datadriven: 0    // Criteria 5: data-driven decisions (max 6)
	});

	courseStore.startModule(8);

	function onExamComplete(score: number, maxScore: number) {
		examScore = score;
		examDone = true;

		courseStore.completeModule(8, score, 18);

		// Always unlock half-way badge (they made it to module 8)
		const halfwayBadge = allBadges.find(b => b.id === 'half-way')!;
		courseStore.unlockBadge(halfwayBadge);
		earnedBadge2 = halfwayBadge;
		showBadge2 = true;

		// Unlock commander badge if >= 70%
		if (score >= 13) { // 70% of 18 = 12.6, round up to 13
			const commanderBadge = allBadges.find(b => b.id === 'commander')!;
			courseStore.unlockBadge(commanderBadge);
			earnedBadge = commanderBadge;
			setTimeout(() => { showBadge = true; }, 5500);
		}
	}

	const examNodes: Record<string, ScenarioNode> = {
		// ========================================
		// DECISION 1: Initial Response (Tests: Calm + Delegate)
		// ========================================
		start: {
			id: 'start',
			narrative: `[BLACK FRIDAY - 09:47 UTC - ALERTA SEV-5]

Es Black Friday. El dia mas grande del ano para la plataforma de e-commerce. Llevan semanas preparandose.

De repente: ALERTA CRITICA. El checkout esta fallando con una tasa de error del 40% y subiendo. Los dashboards de Grafana se iluminan en rojo. PagerDuty suena en tu telefono, laptop, y reloj inteligente simultaneamente.

Te asignan como Incident Commander. El canal #sev5-blackfriday acaba de crearse. Hay 12 personas ahi. El primer mensaje es de un ingeniero: "CHECKOUT ESTA CAIDO, ALGUIEN HAGA ALGO."

Tu corazon se acelera. Tu equipo te mira. Es Black Friday. Cada segundo son miles de dolares.

Que haces PRIMERO?`,
			choices: [
				{
					text: 'Tomar 15 segundos para respirar (Box Breathing), y luego anunciar tu rol con calma: "Soy [nombre], IC de este incidente. Nadie haga cambios sin mi aprobacion. Necesito status de cada equipo en 2 minutos."',
					nextId: 'communication',
					points: 3,
					feedback: 'Excelente. Respiraste antes de actuar (calma bajo presion), anunciaste tu rol (liderazgo), y estableciste control ("nadie haga cambios sin aprobacion"). Ese pause de 15 segundos te dio claridad cuando el instinto era entrar en panico.'
				},
				{
					text: 'Abrir inmediatamente los logs del servicio de checkout para investigar. Ya sabras que pasa cuando veas los errores.',
					nextId: 'communication',
					points: -1,
					feedback: 'Entraste en modo "manos al teclado" inmediatamente. Como IC, tu rol es COORDINAR, no investigar. Mientras tu revisas logs, 12 personas estan sin direccion en un SEV-5 de Black Friday. Esto es el anti-patron "freelancing".'
				},
				{
					text: 'Escribir inmediatamente en el canal: "YO ME ENCARGO. TODOS ESPEREN." y empezar a dar ordenes rapidas.',
					nextId: 'communication',
					points: 0,
					feedback: 'Tomaste el control, lo cual es positivo. Pero "YO ME ENCARGO" en mayusculas y sin pausar proyecta tension, no calma. El IC debe ser la persona MAS calmada del canal. Ademas, "TODOS ESPEREN" desperdicia los primeros minutos criticos.'
				}
			]
		},

		// ========================================
		// DECISION 2: Communication (Tests: Clear Communication)
		// ========================================
		communication: {
			id: 'communication',
			narrative: `Los status checks llegan:

- Backend: "El servicio de checkout devuelve 500s en el 43% de requests. Subiendo."
- Base de Datos: "Veo latencia alta en las queries de inventario. 2 segundos promedio cuando normalmente es 50ms."
- Frontend: "Los usuarios ven pantalla de error. No hay mensaje descriptivo, solo un error generico."
- Infraestructura: "Los pods del checkout estan consumiendo 92% de memoria. Se estan reiniciando solos por OOM."

Necesitas comunicar la situacion y asignar tareas. Como estructuras tu comunicacion?`,
			choices: [
				{
					text: '"Situacion: checkout con 43% de error rate, causa aun no identificada. Sospecha: latencia de DB de inventario causando cascada. Acciones: Ana, investiga las queries lentas de inventario, 5 minutos, confirma. Pedro, revisa por que los pods estan en OOM, 5 minutos, confirma. Proximo update en 5 minutos."',
					nextId: 'executive',
					points: 3,
					feedback: 'Comunicacion perfecta en formato CAN (Condition-Actions-Needs). Situacion clara, hipotesis explicita, tareas con NOMBRE + ACCION + TIME-BOX + CONFIRMACION. El equipo sabe exactamente que hacer y cuando reportar.'
				},
				{
					text: '"Ok, hay varios problemas. Alguien revise la DB, alguien los pods, y alguien el frontend. Reportenme cuando sepan algo."',
					nextId: 'executive',
					points: -1,
					feedback: 'Tres anti-patrones en una sola frase: (1) "Alguien" - sin nombre especifico, (2) Sin time-box, (3) "Cuando sepan algo" es indefinido. En un SEV-5 de Black Friday, esta comunicacion garantiza caos.'
				},
				{
					text: '"Escuchen, la DB esta lenta y los pods se estan cayendo. Voy a crear un doc compartido para que cada uno vaya poniendo lo que encuentre. Revisamos en 10 minutos."',
					nextId: 'executive',
					points: 0,
					feedback: 'Un doc compartido NO es la herramienta correcta durante un incidente activo. 10 minutos es mucho tiempo en un SEV-5. Y no asignaste tareas especificas a personas especificas. La intencion de organizar es buena, pero la ejecucion no es efectiva.'
				}
			]
		},

		// ========================================
		// DECISION 3: Executive Pressure (Tests: Authority)
		// ========================================
		executive: {
			id: 'executive',
			narrative: `Mientras el equipo investiga, el CEO entra al canal. Escribe:

"Esto es INACEPTABLE. Es Black Friday y estamos perdiendo millones. Quiero que hagan rollback del ultimo deploy INMEDIATAMENTE. No me importa lo que digan las metricas, hagan rollback AHORA."

El CEO esta furioso. Todo el equipo vio el mensaje. Ana te manda un DM: "Que hacemos? El CEO dice rollback pero yo todavia no se si es el deploy."

El ultimo deploy fue hace 6 horas (mucho antes del problema). Tu instinto te dice que no es el deploy, pero no tienes confirmacion aun.`,
			choices: [
				{
					text: '"CEO, entiendo la urgencia y la presion. Desea usted tomar el comando de este incidente? Si la respuesta es no, le pido que nos permita continuar con el proceso de investigacion. Estamos a 3 minutos de tener la causa raiz confirmada. Le dare un update inmediatamente."',
					nextId: 'prioritize',
					points: 3,
					feedback: 'Maestria absoluta. Le hablaste al CEO con respeto pero firmeza. Le ofreciste el comando (que NO va a tomar), estableciste un timeline concreto (3 minutos), y no cediste a la presion sin datos. Esto es EXACTAMENTE lo que PagerDuty recomienda.'
				},
				{
					text: 'Ordenar el rollback inmediatamente. Es el CEO, no puedes decirle que no en Black Friday.',
					nextId: 'prioritize',
					points: -1,
					feedback: 'Cediste a la presion. El deploy fue hace 6 horas - estadisticamente improbable que sea la causa. Si haces rollback y el problema continua, perdiste 15-20 minutos, la confianza del equipo, y posiblemente empeoraste las cosas. El IC toma decisiones basadas en datos, no en jerarquia.'
				},
				{
					text: '"Con todo respeto CEO, le sugiero que nos deje trabajar. Estamos en eso."',
					nextId: 'prioritize',
					points: 0,
					feedback: 'Estableciste un limite, pero sin ofrecer el comando ni dar un timeline. "Estamos en eso" no le da al CEO la seguridad que necesita. Ademas, "le sugiero que nos deje trabajar" puede sonar confrontacional sin ser constructivo.'
				}
			]
		},

		// ========================================
		// DECISION 4: Multiple Issues (Tests: Data-driven)
		// ========================================
		prioritize: {
			id: 'prioritize',
			narrative: `Ana reporta: "IC, encontre el problema de la DB. Las queries de inventario estan lentas porque hay un table lock en la tabla de stock. Alguien ejecuto un proceso batch de actualizacion de precios que normalmente se corre a las 3 AM, pero se programo por error a las 9:45 AM."

Pedro agrega: "Confirmo. El OOM de los pods es consecuencia de la latencia de DB. Los requests se acumulan en memoria esperando respuesta de la DB."

Pero en ese momento, Sofia (infraestructura) reporta otro problema: "IC, tambien estoy viendo que el CDN esta devolviendo HTML vencido. Los assets del frontend no se actualizaron. Esto no esta relacionado con la DB."

Tienes DOS problemas: (1) DB lock por batch process, y (2) CDN cache desactualizado. Necesitas priorizar.`,
			choices: [
				{
					text: '"Priorizamos por impacto en el usuario. El DB lock causa el 43% de errores del checkout - eso es Prioridad 1. El CDN afecta la experiencia visual pero no bloquea transacciones - Prioridad 2. Ana, enfocate en el DB lock. Sofia, documenta el problema del CDN y lo atacamos despues de estabilizar checkout."',
					nextId: 'resolution',
					points: 3,
					feedback: 'Decision basada en datos: priorizaste por impacto al usuario con metricas concretas (43% de errores). Separaste lo critico (bloquea transacciones) de lo importante-pero-no-urgente (visual). Delegaste sin perder foco. Asi se priorizan multiples problemas.'
				},
				{
					text: '"Vamos a atacar ambos problemas al mismo tiempo. Ana, tu la DB. Sofia, tu el CDN. Reportenme en 5 minutos."',
					nextId: 'resolution',
					points: 0,
					feedback: 'Atacar ambos suena eficiente, pero como IC estas dividiendo tu atencion de coordinacion. En un SEV-5, es mejor estabilizar el problema critico primero. Si el fix de la DB necesita coordinacion, no puedes estar tambien coordinando el fix del CDN.'
				},
				{
					text: '"Sofia, tu eres la que mas sabe de CDN, empecemos por eso porque es mas rapido de arreglar."',
					nextId: 'resolution',
					points: -1,
					feedback: 'Priorizaste por facilidad, no por impacto. El CDN no esta causando el 43% de errores en checkout. En Black Friday, arreglar algo "facil" que no resuelve el problema critico es perder tiempo cuando cada minuto cuesta miles de dolares.'
				}
			]
		},

		// ========================================
		// DECISION 5: Resolution (Tests: Data-driven + Delegate)
		// ========================================
		resolution: {
			id: 'resolution',
			narrative: `Ana identifica la solucion: "IC, necesitamos matar el proceso batch que tiene el table lock. Pero hay un riesgo: si lo matamos a medias, podrian quedar precios inconsistentes en unas 200 SKUs."

Pedro sugiere: "Otra opcion es esperar a que el batch termine. Segun el progreso actual, le quedan unos 8 minutos."

Tienes dos opciones:
A) Matar el batch ahora (arregla checkout inmediatamente, pero riesgo de datos inconsistentes en 200 SKUs)
B) Esperar 8 minutos a que termine (checkout sigue caido 8 min mas, pero sin riesgo de datos)

El error rate esta ahora en 58%. Revenue estimado perdido: $3,200 por minuto.`,
			choices: [
				{
					text: '"Los datos dicen: $3,200/min x 8 min = $25,600 de perdida adicional vs. 200 SKUs con precios inconsistentes que podemos corregir despues. Propongo matar el batch y crear un task inmediato para corregir los SKUs afectados. Ana, preparate para ejecutar. Polling: alguien ve un problema con este approach?"',
					nextId: 'postincident',
					points: 3,
					feedback: 'Decision basada en datos con analisis de costo-beneficio explicito. Propusiste una accion, identificaste el riesgo, propusiste mitigacion (corregir SKUs despues), asignaste ejecutor, y hiciste polling. Este es el modelo completo de decision del IC.'
				},
				{
					text: '"Esperemos los 8 minutos. No quiero arriesgarme a corromper datos."',
					nextId: 'postincident',
					points: 0,
					feedback: 'La aversion al riesgo puede ser prudente en condiciones normales, pero en un SEV-5 de Black Friday, 8 minutos mas de checkout caido son $25,600 adicionales. La inconsistencia de 200 SKUs es un problema menor y corregible. El IC debe balancear riesgos, no evitarlos.'
				},
				{
					text: '"Ana, mata el batch. Hazlo ya."',
					nextId: 'postincident',
					points: -1,
					feedback: 'Decision correcta, ejecucion terrible. No explicaste el razonamiento, no hiciste polling, no identificaste la mitigacion para los SKUs. "Hazlo ya" sin contexto puede generar errores de ejecucion. Y si Ana veía un riesgo que tu no, no le diste la oportunidad de mencionarlo.'
				}
			]
		},

		// ========================================
		// DECISION 6: Post-incident (Tests: Communication + Knowledge)
		// ========================================
		postincident: {
			id: 'postincident',
			narrative: `Ana mato el batch. En 2 minutos, la latencia de la DB volvio a niveles normales. Los pods dejaron de hacer OOM. El error rate bajo a 0.1% (nivel normal).

El incidente duro 34 minutos en total. Afecto aproximadamente 45,000 usuarios y se estima una perdida de $108,000 en revenue.

El CEO escribe: "Gracias equipo. Necesito entender como evitamos que esto pase de nuevo."

Que haces como IC para cerrar el incidente?`,
			choices: [
				{
					text: '"Confirmo: servicio estabilizado a las 10:21 UTC. Error rate en 0.1%. Proximos pasos: (1) Post-mortem blameless programado para manana antes de las 48 horas. (2) Action item inmediato: mover el batch de precios a una ventana de mantenimiento nocturna con lock de proteccion - dueno: Ana, deadline: hoy. (3) Enviare un resumen ejecutivo en 30 minutos. Equipo, excelente trabajo bajo presion."',
					nextId: 'end_excellent',
					points: 3,
					feedback: 'Cierre maestro: confirmaste la estabilizacion con hora y metricas, programaste post-mortem dentro de 48 horas (mejor practica), creaste un action item inmediato con dueno y deadline, te comprometiste a comunicar a stakeholders, y reconociste al equipo. Todo lo que debe hacer un IC al cerrar.'
				},
				{
					text: '"Ok, ya se arreglo. Vamos a hacer un post-mortem cuando tengamos tiempo. Alguien que escriba un doc."',
					nextId: 'end_good',
					points: 0,
					feedback: '"Cuando tengamos tiempo" significa nunca. "Alguien" significa nadie. No confirmaste metricas, no programaste el post-mortem con fecha, y no creaste action items inmediatos. El cierre de un incidente es tan importante como la respuesta.'
				},
				{
					text: '"Quiero entender quien programo ese batch a la hora incorrecta. Necesito nombres."',
					nextId: 'end_bad',
					points: -1,
					feedback: 'Acabas de destruir la cultura blameless. "Necesito nombres" es exactamente lo contrario de lo que Google, PagerDuty, y todos los frameworks recomiendan. La pregunta no es QUIEN lo hizo, sino POR QUE el sistema permitio que se programara en ese horario sin validacion.'
				}
			]
		},

		// ========================================
		// OUTCOMES
		// ========================================
		end_excellent: {
			id: 'end_excellent',
			narrative: '',
			outcome: {
				title: 'Evaluacion Final Completada',
				description: 'Demostraste dominio de las 5 competencias clave de un Incident Commander. Tu manejo del incidente SEV-5 de Black Friday fue ejemplar.',
				score: 18,
				maxScore: 18,
				grade: 'excellent',
				lessons: [
					'Mantuviste la calma: respiraste antes de actuar, proyectaste control al equipo',
					'Ejerciste autoridad: manejaste al CEO con la tecnica correcta de PagerDuty',
					'Delegaste sin ejecutar: nunca tocaste el teclado, coordinaste todo el tiempo',
					'Comunicacion clara: formato CAN, tareas con nombre/accion/time-box/confirmacion',
					'Decisiones basadas en datos: priorizaste por impacto, hiciste analisis costo-beneficio, polling'
				]
			}
		},
		end_good: {
			id: 'end_good',
			narrative: '',
			outcome: {
				title: 'Evaluacion Final Completada',
				description: 'Resolviste el incidente, pero hay areas importantes de mejora en comunicacion y cierre de incidentes.',
				score: 12,
				maxScore: 18,
				grade: 'good',
				lessons: [
					'El cierre del incidente es tan critico como la respuesta inicial',
					'El post-mortem debe programarse con fecha (dentro de 48h), no "cuando haya tiempo"',
					'Los action items necesitan DUENO, PRIORIDAD, y DEADLINE desde el primer momento',
					'La comunicacion post-incidente a stakeholders es responsabilidad del IC',
					'Reconocer el trabajo del equipo es parte del cierre profesional de un incidente'
				]
			}
		},
		end_bad: {
			id: 'end_bad',
			narrative: '',
			outcome: {
				title: 'Evaluacion Final Completada',
				description: 'El incidente se resolvio tecnicamente, pero tu manejo revelo areas criticas de mejora, especialmente en cultura blameless y comunicacion.',
				score: 6,
				maxScore: 18,
				grade: 'critical',
				lessons: [
					'CRITICO: Buscar culpables destruye la cultura de seguridad psicologica',
					'El IC debe enfocarse en SISTEMAS, no en personas',
					'La respuesta a "quien lo hizo" es siempre "el sistema lo permitio"',
					'Te recomendamos revisar el Modulo 7 (Post-Mortem y Cultura Blameless)',
					'Un buen IC sabe que los errores humanos son sintomas de problemas sistematicos'
				]
			}
		}
	};
</script>

<svelte:head>
	<title>Modulo 8: {mod.title} — War Room Commander</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 py-8">
	<!-- Header -->
	<div class="mb-8 fade-in">
		<div class="flex items-center gap-3 mb-4">
			<span class="text-3xl">{mod.icon}</span>
			<div>
				<div class="flex items-center gap-2">
					<span class="badge-sev5">SEV-5</span>
					<span class="badge bg-war-accent/20 text-war-accent border border-war-accent/30">Evaluacion Final</span>
					<span class="badge bg-war-dark text-war-muted border border-war-border">{mod.duration}</span>
				</div>
				<h1 class="text-2xl font-black mt-1">{mod.title}</h1>
				<p class="text-war-muted text-sm">{mod.subtitle}</p>
			</div>
		</div>
	</div>

	{#if !examStarted}
		<div class="space-y-6 fade-in">
			<div class="card border-war-danger/30 glow-danger">
				<div class="text-center mb-6">
					<div class="text-5xl mb-3">🎖️</div>
					<h2 class="text-xl font-bold mb-2">Evaluacion Final: Black Friday</h2>
					<p class="text-war-muted text-sm">Un incidente SEV-5 completo. De la alerta al post-mortem.</p>
				</div>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-xs text-war-danger font-semibold uppercase tracking-wider mb-3">Seras evaluado en 5 competencias</p>
					<div class="space-y-3">
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-6 h-6 rounded-full bg-war-accent/20 flex items-center justify-center text-xs font-bold text-war-accent">1</span>
							<div>
								<p class="text-sm font-semibold">Puede mantener la calma y guiar al equipo?</p>
								<p class="text-xs text-war-muted">Regulacion emocional bajo presion extrema</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-6 h-6 rounded-full bg-war-accent/20 flex items-center justify-center text-xs font-bold text-war-accent">2</span>
							<div>
								<p class="text-sm font-semibold">Tiene fortaleza para decir "no" a un superior?</p>
								<p class="text-xs text-war-muted">Manejo del Executive Swoop con firmeza</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-6 h-6 rounded-full bg-war-accent/20 flex items-center justify-center text-xs font-bold text-war-accent">3</span>
							<div>
								<p class="text-sm font-semibold">Es capaz de soltar el teclado y confiar?</p>
								<p class="text-xs text-war-muted">Delegacion efectiva sin freelancing</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-6 h-6 rounded-full bg-war-accent/20 flex items-center justify-center text-xs font-bold text-war-accent">4</span>
							<div>
								<p class="text-sm font-semibold">Domina la comunicacion clara?</p>
								<p class="text-xs text-war-muted">Formato CAN, tareas con nombre/accion/time-box</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-6 h-6 rounded-full bg-war-accent/20 flex items-center justify-center text-xs font-bold text-war-accent">5</span>
							<div>
								<p class="text-sm font-semibold">Es capaz de sugerir acciones basadas en datos?</p>
								<p class="text-xs text-war-muted">Priorizacion por impacto, analisis costo-beneficio</p>
							</div>
						</div>
					</div>
				</div>

				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<div class="grid grid-cols-3 gap-4 text-center">
						<div>
							<p class="text-lg font-bold text-war-accent">6</p>
							<p class="text-xs text-war-muted">Decisiones</p>
						</div>
						<div>
							<p class="text-lg font-bold text-war-accent">18</p>
							<p class="text-xs text-war-muted">Puntos max.</p>
						</div>
						<div>
							<p class="text-lg font-bold text-war-accent">70%</p>
							<p class="text-xs text-war-muted">Para aprobar</p>
						</div>
					</div>
				</div>

				<div class="text-center">
					<button onclick={() => examStarted = true} class="btn-primary text-base">
						Comenzar Evaluacion Final
					</button>
					<p class="text-xs text-war-muted mt-2">No se puede reiniciar una vez comenzada.</p>
				</div>
			</div>
		</div>
	{:else}
		<BranchingScenario
			nodes={examNodes}
			startId="start"
			title="SEV-5: Black Friday - Caida Masiva del Checkout"
			onComplete={onExamComplete}
		/>

		{#if examDone}
			<div class="space-y-6 mt-6 fade-in">
				<!-- Score Breakdown by Criteria -->
				<div class="card">
					<h3 class="text-lg font-bold mb-4 text-war-accent">Desglose por Competencia</h3>
					<p class="text-xs text-war-muted mb-4">
						Cada decision del escenario evaluaba una o mas competencias. Tu puntuacion refleja las decisiones acumuladas.
					</p>

					<div class="space-y-3">
						{#each [
							{ name: 'Calma bajo presion', desc: 'Respirar antes de actuar, proyectar control', icon: '🧊', decision: 'Decision 1: Respuesta inicial', maxPoints: 3 },
							{ name: 'Autoridad firme', desc: 'Decir "no" al CEO con respeto', icon: '🛡️', decision: 'Decision 3: Presion ejecutiva', maxPoints: 3 },
							{ name: 'Delegar, no ejecutar', desc: 'No tocar el teclado, coordinar', icon: '🎯', decision: 'Decision 1 + 5: No freelancear', maxPoints: 3 },
							{ name: 'Comunicacion clara', desc: 'Formato CAN, tareas con nombre/time-box', icon: '📡', decision: 'Decision 2 + 6: Comunicacion y cierre', maxPoints: 3 },
							{ name: 'Decisiones basadas en datos', desc: 'Priorizar por impacto, analisis costo-beneficio', icon: '📊', decision: 'Decision 4 + 5: Priorizacion y resolucion', maxPoints: 6 }
						] as criteria}
							<div class="bg-war-dark rounded-lg p-4">
								<div class="flex items-start gap-3">
									<span class="text-xl">{criteria.icon}</span>
									<div class="flex-grow">
										<div class="flex items-center justify-between mb-1">
											<p class="text-sm font-bold">{criteria.name}</p>
										</div>
										<p class="text-xs text-war-muted mb-1">{criteria.desc}</p>
										<p class="text-xs text-war-muted/60">{criteria.decision}</p>
									</div>
								</div>
							</div>
						{/each}
					</div>
				</div>

				<!-- Overall Result -->
				<div class="card border-war-accent/30 glow-accent">
					<div class="text-center">
						<div class="text-5xl mb-3">
							{examScore >= 16 ? '🏆' : examScore >= 13 ? '🎖️' : examScore >= 8 ? '📝' : '⚠️'}
						</div>
						<h3 class="text-xl font-bold mb-2">
							{examScore >= 16 ? 'Excepcional' : examScore >= 13 ? 'Aprobado' : examScore >= 8 ? 'Necesita Refuerzo' : 'No Aprobado'}
						</h3>
						<p class="text-3xl font-black text-war-accent mb-2">{examScore} / 18</p>
						<p class="text-sm text-war-muted mb-4">
							{examScore >= 16
								? 'Demostraste dominio excepcional de las 5 competencias. Estas listo para comandar War Rooms de alta severidad.'
								: examScore >= 13
									? 'Aprobaste la evaluacion. Tienes las competencias base para ser IC, con areas de mejora identificadas.'
									: examScore >= 8
										? 'Tu desempeno muestra potencial, pero necesitas reforzar varias competencias antes de asumir incidentes de alta severidad.'
									: 'Te recomendamos repasar los modulos 1-7 y volver a intentar la evaluacion. Las bases necesitan mas trabajo.'
							}
						</p>

						{#if examScore >= 13}
							<div class="bg-war-success/5 border border-war-success/20 rounded-lg p-4 mb-4">
								<p class="text-sm text-war-success font-bold">CERTIFICADO: War Room Commander</p>
								<p class="text-xs text-war-muted mt-1">Has demostrado las competencias necesarias para liderar incidentes.</p>
							</div>
						{/if}

						<a href="{base}/resultados" class="btn-primary text-base">
							Ver Resultados Finales del Curso →
						</a>
					</div>
				</div>
			</div>
		{/if}
	{/if}

	<SourcesSection sources={mod.sources} />
	<ModuleNav currentModule={8} />
</div>

<VocabularyFloat moduleId={8} />

{#if showBadge2 && earnedBadge2}
	<BadgeNotification badge={{ ...earnedBadge2, unlockedAt: new Date().toISOString() }} onClose={() => showBadge2 = false} />
{/if}

{#if showBadge && earnedBadge}
	<BadgeNotification badge={{ ...earnedBadge, unlockedAt: new Date().toISOString() }} onClose={() => showBadge = false} />
{/if}
