<script lang="ts">
	import { base } from '$app/paths';
	import { courseStore, allBadges } from '$lib/stores/course';
	import { modules } from '$lib/data/modules';
	import BranchingScenario from '$lib/components/BranchingScenario.svelte';
	import Timer from '$lib/components/Timer.svelte';
	import Quiz from '$lib/components/Quiz.svelte';
	import VocabularyFloat from '$lib/components/VocabularyFloat.svelte';
	import SourcesSection from '$lib/components/SourcesSection.svelte';
	import ModuleNav from '$lib/components/ModuleNav.svelte';
	import BadgeNotification from '$lib/components/BadgeNotification.svelte';

	import type { ScenarioNode } from '$lib/components/BranchingScenario.svelte';

	const moduleData = modules.find(m => m.id === 4)!;

	let activeSection = $state(0);
	let showSimulation = $state(false);
	let simulationStarted = $state(false);
	let simulationCompleted = $state(false);
	let simulationScore = $state(0);
	let simulationMaxScore = $state(0);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);
	let timedOut = $state(false);

	const sections = [
		'El Loop de Decision del IC',
		'Investigacion Hypothesis-Driven',
		'Time-Boxing: El Arma Anti-Rabbit-Hole',
	];

	courseStore.startModule(4);

	// Branching Scenario: API Latency Spike on Checkout
	const scenarioNodes: Record<string, ScenarioNode> = {
		start: {
			id: 'start',
			narrative: `ALERTA CRITICA - 14:32

Tu telefono vibra. PagerDuty dispara una alerta SEV-1.

SERVICIO: Checkout Service
SINTOMA: Latencia p99 > 5 segundos (normal: 200ms)
IMPACTO: 40% de las transacciones de checkout estan fallando con timeout
DESDE: Hace 3 minutos
METRICAS:
- Tasa de error: 40% y subiendo
- Latencia p99: 5.2 segundos
- CPU del servicio: 35% (normal)
- Conexiones a DB: 89/100 (alto)
- Redis hit rate: 12% (normal: 95%)

Eres el Incident Commander. El Operations Lead y dos SMEs (uno de backend, uno de infraestructura) estan en el call.

¿Cual es tu primer movimiento como IC?`,
			choices: [
				{
					text: 'SIZE-UP: "Equipo, revisemos las metricas juntos. Veo latencia alta, errores crecientes y Redis hit rate en 12% contra un 95% normal. ¿Alguien tiene informacion adicional sobre cambios recientes?"',
					nextId: 'sizeup-good',
					points: 3,
					feedback: 'Excelente. Empezaste con un Size-Up correcto: evaluaste la situacion, compartiste lo que ves, y preguntaste por informacion adicional antes de actuar. Eso es exactamente lo que dicta el loop del IC.'
				},
				{
					text: 'Inmediatamente ordenar: "Hagan rollback del ultimo deploy, seguro eso lo causo."',
					nextId: 'sizeup-bad-rollback',
					points: 0,
					feedback: 'Error critico. Saltaste directamente a una accion sin hacer Size-Up. No sabes si hubo un deploy reciente. No evaluaste las metricas. No pediste input del equipo. Una decision impulsiva puede empeorar las cosas. Las metricas apuntan a Redis (hit rate 12%), no necesariamente a un deploy.'
				},
				{
					text: 'Empezar a revisar los logs del servicio tu mismo para entender que pasa.',
					nextId: 'sizeup-bad-keyboard',
					points: 0,
					feedback: 'Error fundamental. El IC NO toca el teclado. Si te pones a revisar logs, pierdes la vision panoramica. ¿Quien coordina mientras tu lees lineas de log? ¿Quien asigna tareas? ¿Quien mantiene la comunicacion? Si el IC esta debuggeando, nadie esta comandando.'
				}
			]
		},
		'sizeup-good': {
			id: 'sizeup-good',
			narrative: `El SME de backend reporta: "Hubo un deploy hace 45 minutos, pero no toco el servicio de checkout directamente. Sin embargo, modifico el servicio de inventario que consulta el checkout."

El SME de infraestructura dice: "El Redis hit rate en 12% es MUY sospechoso. Normalmente estamos en 95%. Algo esta invalidando o no escribiendo en la cache."

Tienes dos hipotesis emergentes:
1. El deploy del servicio de inventario cambio algo que esta invalidando la cache de Redis
2. Redis mismo tiene un problema (memoria, configuracion, red)

¿Como procedes con la ESTABILIZACION?`,
			choices: [
				{
					text: 'STABILIZE: "Formulemos hipotesis. Ana, investiga si el deploy del inventario cambio patrones de queries a Redis, tienes 5 minutos. Carlos, verifica la salud del cluster de Redis: memoria, conexiones, errores. 5 minutos. ¿Hay objeciones fuertes a este plan? Proximo check-in en 5 minutos."',
					nextId: 'stabilize-good',
					points: 3,
					feedback: 'Excelente ejecucion. Usaste investigacion hypothesis-driven, asignaste tareas por nombre con time-box, y pediste objeciones. El IC decision loop en accion perfecta.'
				},
				{
					text: 'STABILIZE: "Investiguen el Redis y el deploy. Avisadme cuando tengan algo."',
					nextId: 'stabilize-mediocre',
					points: 1,
					feedback: 'Direccion correcta pero ejecucion pobre. No asignaste a personas especificas por nombre. No diste time-box. No pediste confirmacion. "Avisadme cuando tengan algo" es una receta para rabbit holes sin control.'
				},
				{
					text: 'STABILIZE: "Mejor hacemos rollback del deploy de inventario directamente. Si fue el deploy, eso lo arregla."',
					nextId: 'stabilize-risky',
					points: 1,
					feedback: 'Arriesgado. Hacer rollback sin confirmar la hipotesis puede ser correcto pero tambien puede NO resolver el problema y darte una falsa sensacion de seguridad. Ademas, no investigaste la anomalia de Redis. Un buen IC investiga antes de actuar, a menos que el impacto sea catastrofico.'
				}
			]
		},
		'sizeup-bad-rollback': {
			id: 'sizeup-bad-rollback',
			narrative: `El Operations Lead ejecuta el rollback, pero despues de 3 minutos... las metricas NO mejoran. El problema persiste. La tasa de error sigue en 40%.

El SME de infraestructura dice: "No creo que fuera el deploy. Miren el Redis hit rate: 12%. Algo esta pasando con la cache."

Has perdido 3 minutos en una accion incorrecta y no tienes diagnostico. La situacion sigue igual.

¿Que haces ahora?`,
			choices: [
				{
					text: 'Parar, hacer un Size-Up correcto: "Ok, el rollback no funciono. Evaluemos: latencia sigue alta, Redis hit rate esta en 12%. Ana, investiga Redis. Carlos, revisa los cambios recientes. 5 minutos cada uno. ¿Entendido?"',
					nextId: 'stabilize-recovery',
					points: 2,
					feedback: 'Buena recuperacion. Reconociste que la primera accion fallo y volviste al paso correcto: Size-Up. Mejor tarde que nunca. Asignaste tareas con nombre y time-box.'
				},
				{
					text: 'Intentar otro rollback de un deploy anterior.',
					nextId: 'outcome-bad',
					points: 0,
					feedback: 'Insistir en la misma estrategia fallida es la definicion de no aprender. Si el primer rollback no funciono, hacer otro sin nueva informacion es desperdiciar tiempo. El loop del IC dice: VERIFY (¿funciono?), y si no, volver a SIZE-UP.'
				},
				{
					text: 'Reiniciar todos los servicios por si acaso.',
					nextId: 'outcome-bad',
					points: 0,
					feedback: 'Reiniciar todo sin entender el problema es la ultima opcion, no la segunda. Puede funcionar temporalmente pero si la causa raiz persiste, todo vuelve a fallar. Ademas, reiniciar servicios que estan funcionando puede causar mas downtime.'
				}
			]
		},
		'sizeup-bad-keyboard': {
			id: 'sizeup-bad-keyboard',
			narrative: `Llevas 5 minutos revisando logs. Encontraste un patron de errores "Cache miss" repetido, pero mientras estabas enfocado en los logs:

- El Operations Lead no sabe que hacer, nadie le ha dado direccion
- Un VP entro al canal preguntando "¿que esta pasando?" y nadie le respondio
- El Communications Lead no ha enviado ningun update porque no tiene informacion del IC
- Han pasado 8 minutos desde la alerta y no hay plan de accion

El SME de backend te interrumpe: "IC, necesitamos direccion. ¿Que hacemos?"

¿Como te recuperas?`,
			choices: [
				{
					text: 'Reconocer el error y volver a tu rol: "Tienen razon, me desvie. Voy a coordinar. Ana, toma los logs que encontre - hay cache misses masivos en Redis. Investiga la causa. 5 minutos. Carlos, envia un update a stakeholders con lo que sabemos hasta ahora. ¿Entendido?"',
					nextId: 'stabilize-recovery',
					points: 2,
					feedback: 'Buena recuperacion. Reconociste el error publicamente (esto genera confianza), delegaste lo que encontraste, y volviste a tu rol de coordinacion. Has perdido tiempo, pero lo importante es volver al loop correcto.'
				},
				{
					text: 'Seguir investigando porque ya estas cerca de encontrar algo.',
					nextId: 'outcome-bad',
					points: 0,
					feedback: 'El sunk cost fallacy en accion. "Ya casi lo tengo" es la trampa mas comun para un IC. Mientras tu "casi lo tienes", el equipo esta sin direccion, los stakeholders estan sin informacion, y el incidente se extiende innecesariamente.'
				},
				{
					text: 'Pedir al Operations Lead que tome el mando mientras tu terminas de investigar.',
					nextId: 'stabilize-recovery',
					points: 1,
					feedback: 'Al menos reconociste que alguien necesita coordinar. Pero transferir el mando formalmente en medio del caos es complicado y puede confundir mas al equipo. Mejor: para de investigar, vuelve a coordinar, y delega la investigacion.'
				}
			]
		},
		'stabilize-good': {
			id: 'stabilize-good',
			narrative: `5 minutos despues:

Ana reporta: "Confirmado. El deploy del servicio de inventario cambio el formato de las keys de Redis. El checkout esta buscando keys con el formato viejo, por eso el hit rate es 12%. Solo los datos cacheados ANTES del deploy sirven, todo lo nuevo se guarda con keys nuevas que el checkout no reconoce."

Carlos reporta: "Redis esta saludable. Memoria, conexiones, todo bien. El problema es de logica de aplicacion, no de infraestructura."

Tienes un diagnostico claro. Ahora necesitas decidir la accion de ESTABILIZACION.

¿Que decides?`,
			choices: [
				{
					text: 'UPDATE + STABILIZE: "CL, envia update: condicion persiste, identificamos causa, estamos actuando. Ana, ¿es mas rapido hacer rollback del servicio de inventario o parchear el checkout para leer ambos formatos de key? Dame tu recomendacion en 2 minutos."',
					nextId: 'update-good',
					points: 3,
					feedback: 'Magistral. Primero comunicacion (update), luego buscar la mejor solucion pidiendo input al SME con time-box. No asumiste la solucion, pediste la recomendacion de quien sabe mas. Eso es liderazgo inteligente.'
				},
				{
					text: 'Ordenar inmediatamente el rollback del deploy de inventario.',
					nextId: 'update-mediocre',
					points: 2,
					feedback: 'Aceptable. El rollback probablemente funcione, pero no consultaste al SME si era la opcion mas rapida. A veces hay un fix mas rapido (invalidar la cache, por ejemplo). Tambien olvidaste enviar update antes de actuar.'
				},
				{
					text: 'Pedir a Ana que escriba un hotfix para que el checkout lea ambos formatos.',
					nextId: 'update-mediocre',
					points: 1,
					feedback: 'Un hotfix en medio de un incidente activo es arriesgado. Codigo nuevo = riesgo nuevo. En general, el principio es: durante el incidente, ESTABILIZA (rollback, restart, failover). Despues del incidente, arregla correctamente. El hotfix puede introducir nuevos bugs bajo presion.'
				}
			]
		},
		'stabilize-mediocre': {
			id: 'stabilize-mediocre',
			narrative: `Sin tareas claras ni time-box, los ingenieros investigan a su ritmo. Despues de 8 minutos (en vez de 5):

Ana menciona: "Creo que puede ser algo con las keys de Redis, el deploy de inventario cambio el formato."
Carlos: "Yo estuve viendo la infraestructura, todo bien por ese lado."

Mientras tanto, el VP pregunto dos veces que esta pasando y nadie le respondio bien.

Tienes un diagnostico parcial. La latencia sigue alta. Llevas 11 minutos sin update formal.

¿Que haces?`,
			choices: [
				{
					text: 'Tomar control: "Ok, esto es lo que haremos. CL, envia update ahora. Ana, confirma tu hipotesis de Redis keys en 3 minutos. Si se confirma, hacemos rollback del servicio de inventario. ¿Objeciones fuertes?"',
					nextId: 'update-good',
					points: 2,
					feedback: 'Buena recuperacion. Tomaste control, asignaste comunicacion, diste time-box y plan contingente. Perdiste unos minutos por la falta de estructura inicial, pero el loop se recupera.'
				},
				{
					text: 'Seguir dejando que investiguen sin presion.',
					nextId: 'outcome-needs-work',
					points: 0,
					feedback: 'El tiempo es el recurso mas valioso en un incidente. Sin time-boxing, las investigaciones se expanden indefinidamente. Cada minuto adicional de downtime son transacciones perdidas y clientes frustrados. El IC debe mantener el ritmo.'
				},
				{
					text: 'Escalar a mas personas. Traer mas SMEs al call.',
					nextId: 'update-mediocre',
					points: 1,
					feedback: 'Mas personas no siempre es mejor. Ya tienes un diagnostico parcial. Agregar gente ahora significa ponerla al dia (tiempo), mas voces (confusion), y mas coordinacion necesaria. Escalar tiene sentido cuando no tienes las habilidades, no cuando no tienes estructura.'
				}
			]
		},
		'stabilize-risky': {
			id: 'stabilize-risky',
			narrative: `El Operations Lead ejecuta el rollback del deploy de inventario. Despues de 2 minutos...

Las metricas empiezan a mejorar. La latencia baja de 5.2s a 1.8s. La tasa de error baja de 40% a 15%. Pero NO vuelve a la normalidad. La cache de Redis sigue parcialmente invalida con keys del formato nuevo.

El SME de backend dice: "El rollback paro el sangrado pero quedan datos en cache con el formato nuevo. Necesitamos invalidar la cache de Redis o esperar a que expire naturalmente (TTL de 30 minutos)."

¿Que decides?`,
			choices: [
				{
					text: 'UPDATE + DECIDE: "CL, update: mejora parcial tras rollback, de 40% error a 15%. Ana, ¿cuanto impacto tiene invalidar la cache versus esperar 30 minutos al TTL? Dame pros y contras en 2 minutos. ¿Objeciones?"',
					nextId: 'update-good',
					points: 2,
					feedback: 'Buen approach. Comunicaste la mejora parcial, y antes de tomar otra accion, pediste analisis de riesgo al SME. Invalidar una cache puede causar un spike de carga a la DB, asi que la pregunta es valida.'
				},
				{
					text: 'Invalidar la cache inmediatamente para resolver todo de una vez.',
					nextId: 'update-mediocre',
					points: 1,
					feedback: 'Riesgoso. Invalidar toda la cache de golpe significa que TODAS las peticiones iran a la base de datos directamente. Si ya tienes 89/100 conexiones en uso, esto puede tumbar la DB. Un IC sabio pregunta antes de actuar en acciones de alto impacto.'
				},
				{
					text: 'Esperar los 30 minutos al TTL. El error bajo de 40% a 15%, es tolerable.',
					nextId: 'update-mediocre',
					points: 1,
					feedback: 'Conservador pero no ideal. 15% de error por 30 minutos mas son muchas transacciones perdidas. Un buen IC busca la resolucion mas rapida que sea SEGURA, no la que requiera menos esfuerzo. Al menos debiste evaluar opciones.'
				}
			]
		},
		'stabilize-recovery': {
			id: 'stabilize-recovery',
			narrative: `Despues de reagrupar, el equipo investiga correctamente. A los 5 minutos:

Ana identifica el problema: "Las keys de Redis cambiaron de formato con el deploy del inventario. El checkout busca formato viejo, no encuentra nada, y cada request va a la DB."

Tienes el diagnostico. ¿Cual es tu siguiente accion?`,
			choices: [
				{
					text: 'Comunicar y actuar: "CL, update inmediato. Causa identificada: incompatibilidad de cache keys post-deploy. Ana, ¿rollback de inventario o invalidar cache? Recomendacion en 2 minutos."',
					nextId: 'update-good',
					points: 2,
					feedback: 'Bien. Comunicaste, pediste recomendacion del experto, y mantuviste el ritmo con time-box. Perdiste tiempo al inicio pero te recuperaste.'
				},
				{
					text: 'Hacer rollback del servicio de inventario sin consultar.',
					nextId: 'update-mediocre',
					points: 1,
					feedback: 'El rollback es una opcion valida, pero no consultaste si era la mejor. Y olvidaste la comunicacion. Un IC efectivo SIEMPRE comunica antes o durante la accion.'
				},
				{
					text: 'Investigar mas para estar completamente seguro antes de actuar.',
					nextId: 'outcome-needs-work',
					points: 0,
					feedback: 'Paralisis por analisis. Ya tienes un diagnostico claro de una SME de confianza. "Una decision imperfecta es mejor que la indecision." Cada minuto extra de investigacion es un minuto mas de transacciones fallidas.'
				}
			]
		},
		'update-good': {
			id: 'update-good',
			narrative: `El equipo ejecuta la solucion coordinadamente. La cache se resuelve de manera controlada. En 3 minutos:

- Latencia p99: 180ms (normal)
- Tasa de error: 0.1% (normal)
- Redis hit rate: 91% y subiendo

El CL envia el update final a stakeholders. El Scribe tiene toda la linea de tiempo documentada.

VERIFY: Las metricas confirman la resolucion. Monitoreas por 10 minutos mas. Todo estable.

Como IC, declaras: "El incidente esta RESUELTO. Tiempo total de resolucion: aproximadamente 20 minutos. Post-mortem programado para mañana a las 10:00. Excelente trabajo, equipo."`,
			outcome: {
				title: 'Incidente Resuelto',
				description: 'Seguiste el loop del IC de manera efectiva. Size-Up, Stabilize, Update, Verify. Tu toma de decisiones fue estructurada y comunicaste consistentemente.',
				score: 0,
				maxScore: 9,
				grade: 'excellent' as const,
				lessons: [
					'El Size-Up correcto antes de actuar te ahorra tiempo a largo plazo.',
					'Asignar tareas con nombre, time-box y confirmacion mantiene el ritmo.',
					'Pedir objeciones antes de actuar es una red de seguridad, no debilidad.',
					'Los updates predecibles calman a los stakeholders y protegen al equipo.',
					'VERIFY siempre: confirma que la accion funciono antes de declarar resuelto.'
				]
			}
		},
		'update-mediocre': {
			id: 'update-mediocre',
			narrative: `La solucion se ejecuta pero de manera menos coordinada. Las metricas eventualmente vuelven a la normalidad, pero el proceso tomo mas tiempo del necesario.

- Tiempo total: ~30 minutos
- Algunos stakeholders se quejaron de falta de comunicacion
- El VP tuvo que preguntar 3 veces que estaba pasando

El incidente se resuelve, pero el proceso de respuesta tuvo areas de mejora significativas.`,
			outcome: {
				title: 'Incidente Resuelto con Fricciones',
				description: 'El incidente se resolvio, pero tu proceso de toma de decisiones tuvo gaps. Hubo momentos donde la comunicacion fallo y las decisiones se tomaron sin suficiente informacion o coordinacion.',
				score: 0,
				maxScore: 9,
				grade: 'good' as const,
				lessons: [
					'Siempre haz Size-Up antes de actuar, incluso cuando crees saber la respuesta.',
					'Los updates a stakeholders NO son opcionales. El silencio es tu enemigo.',
					'Consulta al SME antes de tomar acciones de alto impacto.',
					'El time-boxing previene que las investigaciones se extiendan sin control.',
					'El loop del IC (Size-Up → Stabilize → Update → Verify) es tu guia constante.'
				]
			}
		},
		'outcome-needs-work': {
			id: 'outcome-needs-work',
			narrative: `El incidente se extendio innecesariamente. Despues de 45 minutos, el equipo finalmente resolvio el problema, pero con mucha friccion.

El VP tuvo que intervenir directamente, los clientes se quejaron en redes sociales, y el equipo termino frustrado por la falta de direccion.`,
			outcome: {
				title: 'Resolucion Tardia',
				description: 'El incidente se resolvio, pero tomo significativamente mas tiempo del necesario. La falta de estructura en la toma de decisiones, la ausencia de time-boxing y la comunicacion deficiente extendieron el impacto.',
				score: 0,
				maxScore: 9,
				grade: 'needs-work' as const,
				lessons: [
					'El loop del IC existe por una razon: Size-Up → Stabilize → Update → Verify.',
					'Una decision imperfecta es SIEMPRE mejor que la indecision.',
					'El time-boxing es tu herramienta contra la paralisis por analisis.',
					'La comunicacion predecible previene la intervencion de ejecutivos.',
					'Practica el loop hasta que sea automatico. En un incidente real, no hay tiempo para pensarlo.'
				]
			}
		},
		'outcome-bad': {
			id: 'outcome-bad',
			narrative: `El incidente se descontrolo. Despues de mas de una hora:

- Se intentaron multiples acciones sin diagnostico claro
- Los stakeholders perdieron confianza en el equipo
- El VP tomo el control de la War Room (Executive Swoop)
- El equipo termino desmoralizado

Eventualmente, un SME senior que llego tarde identifico el problema de las keys de Redis y lo resolvio en 5 minutos.`,
			outcome: {
				title: 'Perdida de Control',
				description: 'El incidente escalo fuera de control por decisiones impulsivas sin Size-Up adecuado. Las acciones sin diagnostico empeoraron la situacion y la falta de comunicacion invito la intervencion de ejecutivos.',
				score: 0,
				maxScore: 9,
				grade: 'critical' as const,
				lessons: [
					'NUNCA actues sin primero evaluar la situacion (Size-Up).',
					'Si una accion no funciona, NO insistas. Vuelve a Size-Up.',
					'El IC NUNCA toca el teclado. Tu trabajo es coordinar.',
					'Las decisiones impulsivas bajo presion son el peor enemigo del IC.',
					'El loop del IC es tu ancla cuando todo parece caos: Size-Up → Stabilize → Update → Verify.',
					'Estudia este modulo de nuevo antes de avanzar.'
				]
			}
		}
	};

	function handleSimulationComplete(score: number, maxScore: number) {
		simulationScore = score;
		simulationMaxScore = maxScore;
		simulationCompleted = true;

		courseStore.completeModule(4, score, maxScore);

		// Unlock badge if score >= 70%
		const percentage = (score / maxScore) * 100;
		if (percentage >= 70) {
			const badge = allBadges.find(b => b.id === 'decision-maker')!;
			courseStore.unlockBadge(badge);
			earnedBadge = badge;
		}
	}

	function handleTimeUp() {
		timedOut = true;
	}

	function startSimulation() {
		simulationStarted = true;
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
					Modulo 4 - {moduleData.type}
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
					onclick={() => { activeSection = i; showSimulation = false; }}
					class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
						!showSimulation && activeSection === i ? 'bg-war-accent/10 text-war-accent' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
					}"
				>
					<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
						!showSimulation && activeSection === i ? 'border-war-accent text-war-accent' : 'border-war-border text-war-muted'
					}">
						{i + 1}
					</span>
					<span class="text-sm">{section}</span>
				</button>
			{/each}
			<button
				onclick={() => showSimulation = true}
				class="w-full text-left flex items-center gap-3 p-2 rounded-lg transition-all cursor-pointer {
					showSimulation ? 'bg-war-danger/10 text-war-danger' : 'text-war-muted hover:text-war-text hover:bg-war-dark/50'
				}"
			>
				<span class="flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold {
					showSimulation ? 'border-war-danger text-war-danger' : 'border-war-border text-war-muted'
				}">
					⚡
				</span>
				<span class="text-sm">Simulacion con Timer: Incidente en Vivo</span>
			</button>
		</div>
	</div>

	<!-- Content -->
	{#if !showSimulation}
		{#if activeSection === 0}
			<!-- The IC Decision Loop -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">El Loop de Decision del IC</h2>
					<p class="text-war-muted leading-relaxed mb-4">
						El Incident Commander no improvisa. Sigue un <span class="text-war-text font-bold">ciclo estructurado</span> que se repite durante todo el incidente. Este loop fue desarrollado por PagerDuty basandose en el ciclo de decision del ICS y es usado por la mayoria de frameworks modernos de incident management.
					</p>
					<p class="text-war-muted leading-relaxed">
						El loop tiene 4 fases. El IC las repite constantemente hasta que el incidente se resuelve.
					</p>
				</div>

				<!-- The 4 phases -->
				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div class="card border-l-4 border-l-war-info">
						<div class="flex items-center gap-3 mb-3">
							<span class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-info/10 border border-war-info/30 flex items-center justify-center text-xl font-bold text-war-info">1</span>
							<div>
								<h3 class="font-bold text-war-info">SIZE-UP</h3>
								<p class="text-xs text-war-muted">Evaluar la situacion</p>
							</div>
						</div>
						<p class="text-sm text-war-muted leading-relaxed mb-2">
							¿Que esta pasando? ¿Que esta afectado? ¿Cual es el impacto? ¿Que informacion tenemos y que nos falta?
						</p>
						<div class="bg-war-dark rounded-lg p-2">
							<p class="text-xs text-war-muted italic">"Veo latencia alta en checkout, 40% de errores, Redis hit rate en 12%. ¿Alguien tiene mas contexto?"</p>
						</div>
					</div>

					<div class="card border-l-4 border-l-war-warning">
						<div class="flex items-center gap-3 mb-3">
							<span class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-warning/10 border border-war-warning/30 flex items-center justify-center text-xl font-bold text-war-warning">2</span>
							<div>
								<h3 class="font-bold text-war-warning">STABILIZE</h3>
								<p class="text-xs text-war-muted">Identificar y ejecutar acciones</p>
							</div>
						</div>
						<p class="text-sm text-war-muted leading-relaxed mb-2">
							Identificar las acciones posibles, evaluar riesgos, y DECIDIR. La clave: <span class="text-war-text font-bold">"Una decision imperfecta es mejor que la indecision."</span>
						</p>
						<div class="bg-war-dark rounded-lg p-2">
							<p class="text-xs text-war-muted italic">"Propongo rollback del deploy. Riesgo bajo, probabilidad de resolucion alta. ¿Objeciones fuertes?"</p>
						</div>
					</div>

					<div class="card border-l-4 border-l-war-success">
						<div class="flex items-center gap-3 mb-3">
							<span class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-success/10 border border-war-success/30 flex items-center justify-center text-xl font-bold text-war-success">3</span>
							<div>
								<h3 class="font-bold text-war-success">UPDATE</h3>
								<p class="text-xs text-war-muted">Comunicar estado regularmente</p>
							</div>
						</div>
						<p class="text-sm text-war-muted leading-relaxed mb-2">
							Mientras esperas los resultados de las acciones, mantiene la cadencia de comunicacion. No te quedes en silencio. El update incluye: que se hizo, que se espera, cuando es el proximo update.
						</p>
						<div class="bg-war-dark rounded-lg p-2">
							<p class="text-xs text-war-muted italic">"Update 15:15 - Ejecutamos rollback. Esperando metricas. Proximo update en 5 min."</p>
						</div>
					</div>

					<div class="card border-l-4 border-l-war-accent">
						<div class="flex items-center gap-3 mb-3">
							<span class="flex-shrink-0 w-12 h-12 rounded-xl bg-war-accent/10 border border-war-accent/30 flex items-center justify-center text-xl font-bold text-war-accent">4</span>
							<div>
								<h3 class="font-bold text-war-accent">VERIFY</h3>
								<p class="text-xs text-war-muted">Confirmar que funciono</p>
							</div>
						</div>
						<p class="text-sm text-war-muted leading-relaxed mb-2">
							¿La accion resolvio el problema? Si SI: declarar resuelto y programar post-mortem. Si NO: volver a SIZE-UP con la nueva informacion.
						</p>
						<div class="bg-war-dark rounded-lg p-2">
							<p class="text-xs text-war-muted italic">"Metricas volvieron a la normalidad. Monitoreamos 10 min mas. Si se mantiene, declaramos resuelto."</p>
						</div>
					</div>
				</div>

				<div class="card bg-war-danger/5 border-war-danger/20">
					<div class="flex items-center gap-2 mb-2">
						<span class="text-lg">⚡</span>
						<p class="text-sm font-semibold text-war-danger">Principio critico:</p>
					</div>
					<p class="text-sm text-war-muted leading-relaxed">
						<span class="text-war-text font-bold">"Una decision imperfecta es SIEMPRE mejor que la indecision."</span> - PagerDuty IC Training. En un incidente activo, el costo de NO decidir (mas minutos de downtime) casi siempre supera al costo de una decision que no sea perfecta. Si la decision resulta incorrecta, el loop te lleva de vuelta a SIZE-UP con nueva informacion.
					</p>
				</div>

				<button onclick={() => activeSection = 1} class="btn-primary w-full justify-center">
					Siguiente: Investigacion Hypothesis-Driven →
				</button>
			</div>
		{:else if activeSection === 1}
			<!-- Hypothesis-Driven Investigation -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">Investigacion Hypothesis-Driven</h2>
					<p class="text-war-muted leading-relaxed mb-4">
						La investigacion durante un incidente NO es exploracion libre. Es una <span class="text-war-text font-bold">investigacion dirigida por hipotesis</span>. Cada accion de investigacion debe estar ligada a una hipotesis verificable.
					</p>
				</div>

				<div class="card border-l-4 border-l-war-accent">
					<h3 class="text-lg font-bold text-war-accent mb-3">El Formato de Hipotesis</h3>
					<p class="text-war-muted leading-relaxed mb-4">
						Una buena hipotesis de incidente sigue esta estructura:
					</p>
					<div class="bg-war-accent/10 border border-war-accent/30 rounded-lg p-4 mb-4">
						<p class="text-sm text-war-accent font-bold mb-2">Formato:</p>
						<p class="text-sm text-war-text italic">"Creo que [X] esta causando [Y] porque [EVIDENCIA]. Podemos verificar con [ACCION]."</p>
					</div>

					<div class="space-y-3">
						<div class="bg-war-dark rounded-lg p-3">
							<p class="text-xs text-war-success font-semibold mb-1">Ejemplo bueno:</p>
							<p class="text-xs text-war-muted italic">"Creo que el deploy de las 14:30 cambio los patrones de cache PORQUE el Redis hit rate cayo de 95% a 12% justo despues del deploy. Podemos verificar revisando el diff del deploy."</p>
						</div>
						<div class="bg-war-dark rounded-lg p-3">
							<p class="text-xs text-war-danger font-semibold mb-1">Ejemplo malo:</p>
							<p class="text-xs text-war-muted italic">"No se, voy a mirar los logs a ver que encuentro."</p>
						</div>
					</div>
				</div>

				<div class="card">
					<h3 class="text-lg font-bold text-war-text mb-3">¿Por que hipotesis y no exploracion libre?</h3>
					<div class="space-y-3">
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-8 h-8 rounded-full bg-war-accent/10 border border-war-accent/30 flex items-center justify-center text-sm font-bold text-war-accent">1</span>
							<div>
								<p class="text-sm font-semibold text-war-text">Foco</p>
								<p class="text-xs text-war-muted">Una hipotesis te da una DIRECCION. Sabes que estas buscando y donde. Sin hipotesis, abres logs y esperas que algo "salte", perdiendo minutos valiosos.</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-8 h-8 rounded-full bg-war-accent/10 border border-war-accent/30 flex items-center justify-center text-sm font-bold text-war-accent">2</span>
							<div>
								<p class="text-sm font-semibold text-war-text">Comunicabilidad</p>
								<p class="text-xs text-war-muted">Cuando el IC pregunta "¿que estas investigando?", una respuesta basada en hipotesis es clara: "Verificando si el deploy causo la caida del cache". "Mirando cosas" no es una respuesta util.</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-8 h-8 rounded-full bg-war-accent/10 border border-war-accent/30 flex items-center justify-center text-sm font-bold text-war-accent">3</span>
							<div>
								<p class="text-sm font-semibold text-war-text">Time-boxing natural</p>
								<p class="text-xs text-war-muted">Verificar una hipotesis tiene un final claro: se confirma o se descarta. "Explorar" no tiene final natural. Las hipotesis se prestan naturalmente al time-boxing.</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="flex-shrink-0 w-8 h-8 rounded-full bg-war-accent/10 border border-war-accent/30 flex items-center justify-center text-sm font-bold text-war-accent">4</span>
							<div>
								<p class="text-sm font-semibold text-war-text">Paralelizacion</p>
								<p class="text-xs text-war-muted">Dos SMEs pueden investigar dos hipotesis DISTINTAS en paralelo. Esto es imposible con "todos miren los logs". Las hipotesis permiten dividir el trabajo eficientemente.</p>
							</div>
						</div>
					</div>
				</div>

				<div class="flex gap-3">
					<button onclick={() => activeSection = 0} class="btn-secondary flex-1 justify-center">← Anterior</button>
					<button onclick={() => activeSection = 2} class="btn-primary flex-1 justify-center">Time-Boxing →</button>
				</div>
			</div>
		{:else if activeSection === 2}
			<!-- Time-Boxing -->
			<div class="space-y-6 fade-in">
				<div class="card">
					<h2 class="text-xl font-bold mb-4 text-war-text">Time-Boxing: El Arma Anti-Rabbit-Hole</h2>
					<p class="text-war-muted leading-relaxed mb-4">
						Un <span class="text-war-accent font-bold">rabbit hole</span> es cuando un ingeniero se sumerge en una investigacion que se extiende indefinidamente sin resultados utiles. "Espera, creo que casi lo tengo..." 20 minutos despues sigue igual. El time-boxing PREVIENE esto.
					</p>
				</div>

				<div class="card border-l-4 border-l-war-warning">
					<h3 class="text-lg font-bold text-war-warning mb-3">¿Como funciona el time-boxing?</h3>
					<div class="space-y-4">
						<div class="flex items-start gap-3">
							<span class="text-2xl">⏱️</span>
							<div>
								<p class="text-sm font-semibold text-war-text">Asigna un tiempo fijo a cada investigacion</p>
								<p class="text-xs text-war-muted">Tipicamente 3-5 minutos para una verificacion rapida, 10-15 para una investigacion mas profunda. NUNCA mas de 15 minutos sin check-in.</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="text-2xl">🔔</span>
							<div>
								<p class="text-sm font-semibold text-war-text">Al vencer el tiempo, el IC hace check-in</p>
								<p class="text-xs text-war-muted">"Ana, se cumplieron tus 5 minutos. ¿Que encontraste?" La persona DEBE reportar, incluso si es "no encontre nada concluyente".</p>
							</div>
						</div>
						<div class="flex items-start gap-3">
							<span class="text-2xl">🔄</span>
							<div>
								<p class="text-sm font-semibold text-war-text">Decidir: continuar, pivotar o escalar</p>
								<p class="text-xs text-war-muted">Basado en el reporte, el IC decide: "5 minutos mas en esta linea", "cambia de enfoque a Y", o "necesitamos a alguien mas".</p>
							</div>
						</div>
					</div>
				</div>

				<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
					<div class="card bg-war-danger/5 border-war-danger/20">
						<p class="text-sm font-semibold text-war-danger mb-2">Sin time-boxing:</p>
						<div class="space-y-2 text-xs text-war-muted">
							<p>"Ana, investiga el Redis."</p>
							<p class="italic text-war-danger">→ 20 minutos despues...</p>
							<p>"Ana, ¿como vas?" - "Un momento, creo que casi..."</p>
							<p class="italic text-war-danger">→ 10 minutos mas...</p>
							<p>"Ana?" - "¿Ah? Perdon, me fui por una tangente..."</p>
							<p class="font-semibold text-war-danger">30 minutos perdidos.</p>
						</div>
					</div>
					<div class="card bg-war-success/5 border-war-success/20">
						<p class="text-sm font-semibold text-war-success mb-2">Con time-boxing:</p>
						<div class="space-y-2 text-xs text-war-muted">
							<p>"Ana, verifica el hit rate de Redis. 5 minutos."</p>
							<p class="italic text-war-success">→ 5 minutos despues...</p>
							<p>"Ana, reporte." - "Hit rate bajo al 12% post-deploy."</p>
							<p>"Perfecto. Ahora verifica las keys. 3 minutos."</p>
							<p class="italic text-war-success">→ 3 minutos despues...</p>
							<p>"Las keys cambiaron de formato."</p>
							<p class="font-semibold text-war-success">8 minutos, diagnostico completo.</p>
						</div>
					</div>
				</div>

				<div class="card bg-war-accent/5 border-war-accent/20">
					<p class="text-sm font-semibold text-war-accent mb-2">Mentalidad del IC con time-boxing:</p>
					<p class="text-sm text-war-muted leading-relaxed">
						El time-boxing no es desconfianza hacia el equipo. Es reconocer que bajo estres, TODOS tendemos a profundizar demasiado sin darnos cuenta. El time-box es un mecanismo de PROTECCION tanto para el ingeniero (que no se pierde) como para el incidente (que no pierde ritmo).
					</p>
				</div>

				<button onclick={() => showSimulation = true} class="btn-danger w-full justify-center">
					Ir a la Simulacion con Timer ⚡
				</button>
			</div>
		{/if}
	{:else}
		<!-- SIMULATION WITH TIMER -->
		<div class="space-y-6 fade-in">
			{#if !simulationStarted}
				<!-- Pre-simulation briefing -->
				<div class="card border-2 border-war-danger/50 pulse-border">
					<div class="text-center">
						<span class="text-5xl mb-4 block">⚡</span>
						<h2 class="text-xl font-bold text-war-danger mb-2">Simulacion: Incidente en Vivo</h2>
						<p class="text-war-muted mb-4">
							Estas a punto de entrar en un incidente SEV-1 simulado. Seras el Incident Commander.
						</p>
					</div>

					<div class="bg-war-dark rounded-lg p-4 mb-4">
						<h3 class="text-sm font-semibold text-war-accent uppercase tracking-wider mb-2">Briefing:</h3>
						<ul class="space-y-2 text-sm text-war-muted">
							<li class="flex items-start gap-2">
								<span class="text-war-accent mt-0.5">→</span>
								<span><span class="font-semibold text-war-text">Escenario:</span> Spike de latencia en el servicio de checkout de una plataforma e-commerce</span>
							</li>
							<li class="flex items-start gap-2">
								<span class="text-war-accent mt-0.5">→</span>
								<span><span class="font-semibold text-war-text">Tu rol:</span> Incident Commander</span>
							</li>
							<li class="flex items-start gap-2">
								<span class="text-war-accent mt-0.5">→</span>
								<span><span class="font-semibold text-war-text">Tu equipo:</span> Operations Lead, SME Backend, SME Infraestructura</span>
							</li>
							<li class="flex items-start gap-2">
								<span class="text-war-accent mt-0.5">→</span>
								<span><span class="font-semibold text-war-text">Evaluacion:</span> Tus decisiones seran evaluadas en cada paso del loop (Size-Up, Stabilize, Update, Verify)</span>
							</li>
							<li class="flex items-start gap-2">
								<span class="text-war-danger mt-0.5">→</span>
								<span><span class="font-semibold text-war-danger">Timer:</span> Tendras un cronometro de presion. Toma decisiones con calma pero con urgencia, como en un incidente real.</span>
							</li>
						</ul>
					</div>

					<div class="card bg-war-warning/5 border-war-warning/20 mb-4">
						<p class="text-sm font-semibold text-war-warning mb-1">Recuerda el loop:</p>
						<p class="text-sm text-war-text font-bold">SIZE-UP → STABILIZE → UPDATE → VERIFY</p>
						<p class="text-xs text-war-muted mt-1">Y el principio: "Una decision imperfecta es mejor que la indecision."</p>
					</div>

					<button onclick={startSimulation} class="btn-danger w-full justify-center text-lg py-3">
						Iniciar Simulacion ⚡
					</button>
				</div>
			{:else}
				<!-- Active simulation -->
				{#if !simulationCompleted}
					<!-- Timer -->
					<div class="sticky top-4 z-40">
						<Timer
							duration={180}
							onTimeUp={handleTimeUp}
							autoStart={true}
							label="Tiempo de simulacion"
						/>
					</div>

					{#if timedOut}
						<div class="card border-2 border-war-danger bg-war-danger/10 text-center fade-in">
							<span class="text-4xl block mb-2">⏰</span>
							<h3 class="text-lg font-bold text-war-danger mb-2">Tiempo Agotado</h3>
							<p class="text-sm text-war-muted mb-4">
								El tiempo se acabo, pero puedes seguir con la simulacion. En un incidente real, cada segundo cuenta. La presion del tiempo es parte del entrenamiento.
							</p>
						</div>
					{/if}
				{/if}

				<!-- Branching Scenario -->
				<BranchingScenario
					nodes={scenarioNodes}
					startId="start"
					title="Incidente SEV-1: Checkout"
					onComplete={handleSimulationComplete}
				/>

				{#if simulationCompleted}
					<div class="card bg-war-dark border-war-border fade-in">
						<h3 class="text-sm font-semibold text-war-accent uppercase tracking-wider mb-3">Resumen del Loop del IC</h3>
						<div class="space-y-2 text-sm text-war-muted">
							<p>Tu puntuacion en la simulacion: <span class="text-war-accent font-bold">{simulationScore}</span> / <span class="font-bold">{simulationMaxScore}</span></p>
							<p>Porcentaje: <span class="font-bold {(simulationScore / simulationMaxScore) * 100 >= 70 ? 'text-war-success' : 'text-war-warning'}">{Math.round((simulationScore / simulationMaxScore) * 100)}%</span></p>
							{#if (simulationScore / simulationMaxScore) * 100 >= 70}
								<p class="text-war-success">Has demostrado capacidad para tomar decisiones bajo presion. Badge de "Decisor Bajo Presion" desbloqueado.</p>
							{:else}
								<p class="text-war-warning">Necesitas mas practica con el loop del IC. Revisa los conceptos y vuelve a intentar la simulacion.</p>
							{/if}
						</div>
					</div>
				{/if}
			{/if}
		</div>
	{/if}

	<!-- Sources -->
	<SourcesSection sources={moduleData.sources} />

	<!-- Navigation -->
	<ModuleNav currentModule={4} />
</div>

<!-- Vocabulary Float -->
<VocabularyFloat moduleId={4} />

<!-- Badge Notification -->
{#if earnedBadge}
	<BadgeNotification badge={earnedBadge} onClose={() => earnedBadge = null} />
{/if}
