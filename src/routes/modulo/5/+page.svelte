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

	const mod = modules.find(m => m.id === 5)!;

	let activeScenario = $state<1 | 2 | null>(null);
	let scenario1Score = $state(0);
	let scenario2Score = $state(0);
	let scenario1Done = $state(false);
	let scenario2Done = $state(false);
	let showBadge = $state(false);
	let earnedBadge = $state<typeof allBadges[number] | null>(null);
	let moduleCompleted = $state(false);

	const bothDone = $derived(scenario1Done && scenario2Done);
	const combinedScore = $derived(scenario1Score + scenario2Score);

	courseStore.startModule(5);

	function onScenario1Complete(score: number, _maxScore: number) {
		scenario1Score = score;
		scenario1Done = true;
		checkCompletion();
	}

	function onScenario2Complete(score: number, _maxScore: number) {
		scenario2Score = score;
		scenario2Done = true;
		checkCompletion();
	}

	function checkCompletion() {
		if (scenario1Done && scenario2Done && !moduleCompleted) {
			moduleCompleted = true;
			const total = scenario1Score + scenario2Score;
			courseStore.completeModule(5, total, 24);

			if (total >= 18) {
				const badge = allBadges.find(b => b.id === 'cool-head')!;
				courseStore.unlockBadge(badge);
				earnedBadge = badge;
				showBadge = true;
			}
		}
	}

	// =======================================
	// ESCENARIO 1: Caida del servicio de pagos
	// =======================================
	const scenario1Nodes: Record<string, ScenarioNode> = {
		start: {
			id: 'start',
			narrative: `[ALERTA CRITICA - 14:32 UTC]
PagerDuty ha disparado una alerta SEV-2: El servicio de pagos muestra una tasa de error del 45% y subiendo. Los usuarios no pueden completar el checkout. El equipo de on-call te ha paginado como Incident Commander.

El canal #incident-2847 se acaba de crear. Hay 6 personas esperando direccion. El dashboard de Grafana muestra errores 500 en el endpoint /api/v2/payments/process. Ya hay clientes quejandose en redes sociales.

Tienes 30 segundos para decidir tu primera accion.`,
			choices: [
				{
					text: 'Abrir los logs del payment service tu mismo y empezar a investigar el problema directamente',
					nextId: 's1_freelance',
					points: -1,
					feedback: 'Este es el anti-patron "freelancing". Como IC, tu rol es COORDINAR, no investigar. PagerDuty lo documenta explicitamente: "El IC no debe tocar el teclado." Si te pones a investigar, nadie esta coordinando y el incidente se extiende.'
				},
				{
					text: 'Anunciar en el canal: "Soy [tu nombre], Incident Commander para este incidente. Necesito un status check de cada equipo en los proximos 2 minutos."',
					nextId: 's1_good_start',
					points: 3,
					feedback: 'Excelente. Lo primero que hace un IC es ANUNCIAR SU ROL y solicitar informacion. Google SRE lo llama "establishing command". Sin esto, nadie sabe quien coordina y todos actuan por su cuenta.'
				},
				{
					text: 'Esperar unos minutos a ver si llegan mas alertas para tener mejor contexto antes de actuar',
					nextId: 's1_wait',
					points: 0,
					feedback: 'Esperar no es una estrategia. Cada minuto sin IC es un minuto de caos. La regla es: una decision imperfecta es mejor que la indecision. Google SRE enfatiza que el IC debe actuar inmediatamente al ser asignado.'
				}
			]
		},
		s1_freelance: {
			id: 's1_freelance',
			narrative: `Estas revisando logs tu mismo. Mientras tanto, dos ingenieros empezaron a hacer cambios sin coordinacion. Uno esta intentando reiniciar pods y el otro esta haciendo rollback de un deployment reciente. Ninguno sabe lo que hace el otro.

Alguien pregunta en el canal: "Oigan, quien esta a cargo de esto?"

Necesitas recuperar el control.`,
			choices: [
				{
					text: '"Ok, paro. Soy el IC. Todos PAREN lo que estan haciendo. Necesito un status de cada persona AHORA."',
					nextId: 's1_assign',
					points: 2,
					feedback: 'Bien, recuperaste el control. Perdiste tiempo valioso, pero reconocer el error y corregirlo es importante. Lo ideal es no haber llegado a este punto.'
				},
				{
					text: 'Seguir investigando pero pedir que alguien coordine mientras tanto',
					nextId: 's1_assign',
					points: 0,
					feedback: 'Delegar tu rol de IC mientras tu investigas no funciona. El IC es el IC, punto. Si delegas el comando, dejas de ser IC. No puedes tener doble rol.'
				},
				{
					text: 'Dejar que cada quien siga con lo que esta haciendo, ya esta en movimiento',
					nextId: 's1_assign',
					points: -1,
					feedback: 'Esto es exactamente como un incidente de 30 minutos se convierte en uno de 3 horas. Sin coordinacion, los esfuerzos se duplican, se contradicen, y nadie tiene la foto completa.'
				}
			]
		},
		s1_wait: {
			id: 's1_wait',
			narrative: `Han pasado 4 minutos. La tasa de error subio al 62%. Un ingeniero senior empezo a hacer cambios por su cuenta. Otro esta debuggeando algo que no tiene relacion. El canal tiene 15 mensajes sin respuesta.

Tu manager te escribe por DM: "Oye, que esta pasando? El VP de producto esta preguntando."

Es hora de actuar.`,
			choices: [
				{
					text: '"Soy el IC. Tomo el control AHORA. Todos paren y reporten status en orden."',
					nextId: 's1_assign',
					points: 2,
					feedback: 'Tardaste, pero mejor tarde que nunca. El problema es que ya perdiste minutos criticos y el impacto escalo. La proxima vez, actua inmediatamente.'
				},
				{
					text: 'Responder al manager primero y luego tomar control del canal',
					nextId: 's1_assign',
					points: 0,
					feedback: 'El incidente es prioridad 1. Tu manager puede esperar. PagerDuty es claro: durante un incidente activo, la comunicacion ejecutiva es tarea del Communications Lead, no del IC.'
				},
				{
					text: 'Pedir al manager que tome el rol de IC ya que tiene mas seniority',
					nextId: 's1_assign',
					points: -1,
					feedback: 'Seniority no determina quien es IC. Si te asignaron el rol, es TU responsabilidad. Transferir el comando por inseguridad crea confusion y retraso.'
				}
			]
		},
		s1_good_start: {
			id: 's1_good_start',
			narrative: `Bien hecho. Anunciaste tu rol y pediste status. Las respuestas llegan:

- Maria (Backend): "El servicio de pagos esta devolviendo 500s. No he revisado logs aun."
- Carlos (SRE): "Veo latencia alta en la base de datos. Podria estar relacionado."
- Luis (Frontend): "Los usuarios ven un error generico. No tenemos nada especifico."

Necesitas asignar tareas claras para investigar la causa raiz.`,
			choices: [
				{
					text: '"Alguien revise los pagos por favor, necesitamos saber que pasa"',
					nextId: 's1_exec_swoop',
					points: -1,
					feedback: 'Anti-patron clasico: tarea sin dueno. Cuando dices "alguien", NADIE se hace responsable. PagerDuty lo documenta: toda tarea necesita un NOMBRE especifico, un TIME-BOX, y confirmacion verbal.'
				},
				{
					text: '"Carlos, revisa los logs del payment service de los ultimos 30 minutos. Necesito un reporte en 5 minutos. Entendido?"',
					nextId: 's1_exec_swoop',
					points: 3,
					feedback: 'Perfecto. Tarea con NOMBRE (Carlos), ACCION especifica (logs del payment service, ultimos 30 min), TIME-BOX (5 minutos), y CONFIRMACION (Entendido?). Este es el formato exacto que recomienda PagerDuty.'
				},
				{
					text: 'Paginar a todo el equipo de plataforma, cuantas mas manos mejor',
					nextId: 's1_exec_swoop',
					points: -1,
					feedback: 'Span of Control: un IC puede manejar efectivamente entre 3 y 7 reportes directos (NIMS/ICS). Traer a todos crea ruido, confunde la comunicacion, y viola el principio de Span of Control.'
				}
			]
		},
		s1_assign: {
			id: 's1_assign',
			narrative: `Recuperaste algo de control. Las tareas estan asignadas. Carlos esta revisando logs.

Mientras tanto, el VP de Ingenieria entra al canal del incidente y escribe:

"Esto ya lleva demasiado tiempo. Hagan rollback de TODO inmediatamente. No podemos perder mas ventas."

El equipo se queda en silencio esperando tu respuesta. Todos saben que el VP esta furioso.`,
			choices: [
				{
					text: 'Ejecutar el rollback inmediatamente como pide el VP',
					nextId: 's1_resolution',
					points: -1,
					feedback: 'Ceder a la presion sin datos es peligroso. El rollback puede empeorar las cosas si la causa raiz no esta en el ultimo deploy. Ademas, acabas de ceder tu autoridad como IC ante presion ejecutiva.'
				},
				{
					text: '"VP, entiendo la urgencia. Desea tomar el comando de este incidente? Si no, le pido que permita que continuemos con nuestra investigacion y le daremos un update en 5 minutos."',
					nextId: 's1_resolution',
					points: 3,
					feedback: 'ESTO es manejar el Executive Swoop. PagerDuty recomienda exactamente esta frase. Le ofreces el comando (que casi nunca aceptan) y estableces limites claros. Firme pero respetuoso.'
				},
				{
					text: 'Ignorar el mensaje del VP y seguir con la investigacion',
					nextId: 's1_resolution',
					points: 0,
					feedback: 'Ignorar a un ejecutivo no es estrategia. Genera tension, el VP puede escalar, y pierdes aliados. Mejor reconocer, establecer limites, y dar un timeline para updates.'
				}
			]
		},
		s1_exec_swoop: {
			id: 's1_exec_swoop',
			narrative: `El VP de Ingenieria acaba de unirse al canal del incidente. Escribe:

"Esto es inaceptable. Hagan rollback de todo AHORA. Cada minuto son miles de dolares perdidos."

Sientes la presion. Tu equipo te mira esperando instrucciones. Carlos aun no ha terminado su investigacion.`,
			choices: [
				{
					text: 'Hacer el rollback inmediatamente como ordena el VP',
					nextId: 's1_resolution',
					points: -1,
					feedback: 'Obedeciste sin datos. Si el problema no era el ultimo deploy, acabas de perder tiempo y credibilidad. El IC debe tomar decisiones basadas en datos, no en presion.'
				},
				{
					text: '"VP, entiendo la urgencia. Desea tomar el comando de este incidente? Si la respuesta es no, por favor permita que continuemos con el proceso y le daremos un update en 5 minutos."',
					nextId: 's1_resolution',
					points: 3,
					feedback: 'Respuesta modelo. PagerDuty lo documenta: ofrece el comando, establece limites, y da un timeline. El 99% de los ejecutivos NO quiere ser IC cuando les ofreces el cargo.'
				},
				{
					text: 'Ignorar el mensaje y seguir trabajando',
					nextId: 's1_resolution',
					points: 0,
					feedback: 'Ignorar no resuelve. El VP seguira presionando, quizas por otros canales. Mejor enfrentarlo directamente con respeto y firmeza.'
				}
			]
		},
		s1_resolution: {
			id: 's1_resolution',
			narrative: `Carlos reporta: "IC, encontre la causa. El connection pool de la base de datos esta agotado. Hay 500 conexiones activas y el limite es 500. Cada request nuevo falla porque no hay conexiones disponibles."

Maria agrega: "Confirmo, veo el mismo patron en los logs. Muchas conexiones idle que no se estan cerrando."

Tienes la causa raiz. Ahora necesitas decidir el plan de accion.`,
			choices: [
				{
					text: '"Propongo: 1) Incrementar el pool a 1000 temporalmente. 2) Restart gradual del servicio para limpiar conexiones idle. Carlos, ejecutas? Polling for objections: alguien ve un problema con este plan?"',
					nextId: 's1_end_excellent',
					points: 3,
					feedback: 'Excelente. Propones una accion clara, asignas un ejecutor, y haces POLLING para objeciones. Este es el proceso exacto del IC: proponer, no imponer, y verificar que nadie ve riesgos.'
				},
				{
					text: '"Carlos, arregla eso como sea necesario. Confiamos en ti."',
					nextId: 's1_end_good',
					points: 0,
					feedback: 'Confiar en tu equipo esta bien, pero como IC debes entender y aprobar el plan de accion. "Arreglalo como sea" no es un plan. Que pasa si el fix tiene efectos secundarios?'
				},
				{
					text: 'Empezar a modificar la configuracion del pool tu mismo desde tu terminal',
					nextId: 's1_end_bad',
					points: -1,
					feedback: 'De nuevo el anti-patron de freelancing. El IC NO ejecuta. Si empiezas a hacer cambios, quien coordina? Quien comunica? Quien monitorea el impacto?'
				}
			]
		},
		s1_end_excellent: {
			id: 's1_end_excellent',
			narrative: '',
			outcome: {
				title: 'Incidente Resuelto - Servicio de Pagos',
				description: 'Coordinaste al equipo de manera efectiva, mantuviste el control ante presion ejecutiva, y guiaste la resolucion con un proceso limpio de toma de decisiones.',
				score: 12,
				maxScore: 12,
				grade: 'excellent',
				lessons: [
					'El IC anuncia su rol inmediatamente y solicita status (establishing command)',
					'Las tareas se asignan con NOMBRE + ACCION + TIME-BOX + CONFIRMACION',
					'El Executive Swoop se maneja ofreciendo el comando, no cediendo',
					'El IC propone acciones y hace polling for objections, no impone',
					'El IC NUNCA toca el teclado - coordina, no ejecuta'
				]
			}
		},
		s1_end_good: {
			id: 's1_end_good',
			narrative: '',
			outcome: {
				title: 'Incidente Resuelto - Con Areas de Mejora',
				description: 'El incidente se resolvio, pero hubo momentos donde la coordinacion y la toma de decisiones pudieron ser mas estructuradas.',
				score: 9,
				maxScore: 12,
				grade: 'good',
				lessons: [
					'Siempre anuncia tu rol como IC al inicio - no asumas que todos saben',
					'Asigna tareas con el formato: Nombre + Accion + Time-box + Confirmacion',
					'Ante presion ejecutiva, ofrece el comando: es tu mejor herramienta',
					'Proponer un plan y hacer polling es mejor que delegar sin estructura',
					'Cada decision del IC debe ser comunicada y verificada'
				]
			}
		},
		s1_end_bad: {
			id: 's1_end_bad',
			narrative: '',
			outcome: {
				title: 'Incidente Resuelto - Necesita Trabajo Significativo',
				description: 'El incidente eventualmente se resolvio, pero la falta de coordinacion efectiva extendio el impacto innecesariamente.',
				score: 5,
				maxScore: 12,
				grade: 'needs-work',
				lessons: [
					'CRITICO: El IC no investiga ni ejecuta - su rol es coordinar',
					'La autoridad del IC se ejerce con firmeza y respeto, no con silencio',
					'"Alguien haga X" no es una asignacion - necesitas nombre especifico',
					'La presion ejecutiva se maneja con proceso, no con obediencia ciega',
					'Revisa el modulo de comunicacion: formato CAN y asignacion de tareas'
				]
			}
		}
	};

	// =======================================
	// ESCENARIO 2: Latencia critica en API Gateway
	// =======================================
	const scenario2Nodes: Record<string, ScenarioNode> = {
		start: {
			id: 'start',
			narrative: `[ALERTA SEV-2 - 10:15 UTC]
La latencia P99 del API Gateway salto de 200ms a 8 segundos. Usuarios estan viendo timeouts en toda la plataforma. El impacto es transversal: afecta busqueda, catalogo, carrito, y checkout.

Datadog muestra un spike que comenzo hace 12 minutos. PagerDuty te asigno como IC. El canal #incident-2901 tiene a 8 personas esperando.

Un ingeniero ya escribio: "Creo que es por el deploy que hicimos hace 1 hora."
Otro responde: "No, yo creo que es un tema de DNS, vi algo raro."

Necesitas hacer tu Size-Up inicial.`,
			choices: [
				{
					text: 'Revisar metodicamente los dashboards: metricas del gateway, base de datos, cache, red, y CPU antes de sacar conclusiones',
					nextId: 's2_multi_issues',
					points: 3,
					feedback: 'Correcto. El Size-Up es el primer paso del loop del IC. Necesitas DATOS antes de hipotesis. "Creo que..." no es evidencia. Como dice Google SRE: "Hypothesis-driven debugging starts with data, not guesses."'
				},
				{
					text: 'Asumir que es el deploy reciente y ordenar rollback inmediato para minimizar el impacto',
					nextId: 's2_multi_issues',
					points: -1,
					feedback: 'Correlacion no es causalidad. Si que hubo un deploy, pero el spike empezo 48 minutos despues. Un rollback sin datos puede empeorar las cosas o perder tiempo si la causa es otra.'
				},
				{
					text: 'Preguntar al equipo que piensan: "Que opinan? Alguna teoria?"',
					nextId: 's2_multi_issues',
					points: 0,
					feedback: 'Escuchar al equipo esta bien, pero como IC tu primer paso debe ser basarte en DATOS, no opiniones. Las teorias sin metricas generan debates improductivos durante un incidente activo.'
				}
			]
		},
		s2_multi_issues: {
			id: 's2_multi_issues',
			narrative: `Mientras organizas la investigacion, tres personas reportan al mismo tiempo:

- Ana (Redes): "Veo perdida de paquetes del 3% hacia el cluster de cache Redis."
- Pedro (Backend): "El servicio de catalogo esta haciendo 10x mas queries a la base de datos de lo normal."
- Sofia (SRE): "El API Gateway esta consumiendo 95% de CPU. Los worker threads estan saturados."

Tres problemas diferentes, tres personas hablando a la vez. El canal se esta convirtiendo en un caos de mensajes cruzados.`,
			choices: [
				{
					text: 'Priorizar por impacto: "Gracias a todos. Vamos en orden. Sofia, el CPU del gateway es lo mas critico porque afecta TODO. Empezamos ahi. Ana y Pedro, documenten sus hallazgos y los revisamos en 5 minutos."',
					nextId: 's2_investigation',
					points: 3,
					feedback: 'Excelente priorizacion. Identificaste que el CPU del gateway es el cuello de botella que afecta todo. Organizaste la comunicacion en vez de dejar que todos hablen a la vez. Este es el Triage del IC.'
				},
				{
					text: 'Intentar coordinar las tres investigaciones en paralelo al mismo tiempo',
					nextId: 's2_investigation',
					points: -1,
					feedback: 'Span of Control: tratar de seguir 3 hilos de investigacion simultaneamente como IC individual sobrepasa tu capacidad cognitiva. Necesitas priorizar o delegar sub-incidentes a leads.'
				},
				{
					text: 'Delegar sub-incidentes: "Ana, lideras la investigacion de red. Pedro, lideras la de DB queries. Sofia, el gateway. Cada uno reporta en 5 minutos."',
					nextId: 's2_investigation',
					points: 2,
					feedback: 'Buena estrategia de delegacion. Funciona si cada persona puede liderar su hilo. Pero cuidado: sin priorizar, puedes tener 3 fixes compitiendo. Lo ideal es priorizar Y delegar.'
				}
			]
		},
		s2_investigation: {
			id: 's2_investigation',
			narrative: `Sofia reporta: "El CPU alto del gateway es por un aumento masivo de requests de retry. Los clientes estan re-intentando porque reciben timeouts."

Pedro agrega una teoria: "Creo que es un tema de DNS. Vi que el TTL de la cache DNS expiro hace 15 minutos y el resolver externo esta lento."

Tu instinto te dice que es la capa de cache Redis (por la perdida de paquetes que reporto Ana), no DNS. Pero Pedro es senior y suele tener buenas intuiciones.`,
			choices: [
				{
					text: '"Vamos a investigar ambas hipotesis en paralelo con time-box. Pedro, tienes 5 minutos para validar la hipotesis de DNS. Ana, tienes 5 minutos para confirmar el impacto de la perdida de paquetes en Redis. Reportan a las 10:32."',
					nextId: 's2_fix',
					points: 3,
					feedback: 'Investigacion hypothesis-driven con time-boxing. No descartaste ninguna hipotesis sin evidencia, no impusiste tu opinion, y pusiste limites de tiempo claros. Google SRE lo recomienda explicitamente.'
				},
				{
					text: '"Pedro, con todo respeto, no creo que sea DNS. Los datos apuntan a la capa de cache. Vamos a enfocarnos ahi."',
					nextId: 's2_fix',
					points: 0,
					feedback: 'Tu instinto puede ser correcto, pero descartar una hipotesis sin datos es riesgoso. Si la causa resulta ser DNS, perdiste tiempo valioso y ademas Pedro puede dejar de aportar ideas.'
				},
				{
					text: '"Ok Pedro, vamos con DNS entonces. Tu eres el senior, probablemente tengas razon."',
					nextId: 's2_fix',
					points: -1,
					feedback: 'Deferencia por seniority, no por datos. El IC toma decisiones basadas en evidencia, no en jerarquia. Si todos esperamos que el mas senior tenga razon, para que necesitamos datos?'
				}
			]
		},
		s2_fix: {
			id: 's2_fix',
			narrative: `Los resultados llegan:

Pedro: "DNS esta bien. El resolver respondio lento temporalmente pero ya se normalizo. No es la causa raiz."

Ana: "Confirmo: Redis estaba devolviendo cache MISS para el 80% de las consultas. El servicio de catalogo estaba yendo directo a la DB, generando 10x queries, saturando el gateway. Raiz: alguien cambio la configuracion de TTL del cache de 1 hora a 5 segundos hace 20 minutos."

Sofia: "Encontre el commit. Fue un cambio de configuracion en el pipeline de CI/CD que se aplico automaticamente."

La causa raiz esta clara: una tormenta de invalidacion de cache por un cambio de configuracion.`,
			choices: [
				{
					text: '"Plan de accion: 1) Revertir el cambio de configuracion del TTL de Redis. 2) Ana, ejecuta el rollback del config. 3) Sofia, monitorea las metricas del gateway. 4) Yo comunico el status al canal de stakeholders. Alguien ve algun problema con este plan?"',
					nextId: 's2_end_excellent',
					points: 3,
					feedback: 'Plan completo: accion clara, asignacion por nombre, monitoreo, comunicacion, y polling for objections. Este es el ciclo completo del IC: Size-Up completado, ahora Stabilize con un plan coordinado.'
				},
				{
					text: '"Hagan rollback del cambio de configuracion. Ya."',
					nextId: 's2_end_good',
					points: 0,
					feedback: 'Accion correcta pero comunicacion incompleta. Quien ejecuta? Quien monitorea? Que pasa si el rollback falla? Un plan sin asignaciones claras es una esperanza, no una estrategia.'
				},
				{
					text: '"Ok, el TTL esta mal. Dejame corregir la configuracion yo mismo, conozco el sistema de config."',
					nextId: 's2_end_bad',
					points: -1,
					feedback: 'No aprendimos? El IC NO ejecuta. Si tocas el teclado, dejas de coordinar. Que pasa si el rollback tiene efectos secundarios y nadie esta mirando las metricas?'
				}
			]
		},
		s2_end_excellent: {
			id: 's2_end_excellent',
			narrative: '',
			outcome: {
				title: 'Incidente Resuelto - Latencia API Gateway',
				description: 'Gestionaste un incidente complejo con multiples sintomas, priorizaste correctamente, investigaste con datos, y coordinaste una resolucion limpia.',
				score: 12,
				maxScore: 12,
				grade: 'excellent',
				lessons: [
					'El Size-Up se basa en DATOS, no en opiniones o suposiciones',
					'Cuando hay multiples problemas, prioriza por impacto y organiza la comunicacion',
					'Las hipotesis se investigan en paralelo con time-boxing, no se descartan sin evidencia',
					'El plan de accion incluye: QUE + QUIEN + MONITOREO + COMUNICACION + POLLING',
					'La causa raiz no siempre es obvia: sigue los datos, no las suposiciones'
				]
			}
		},
		s2_end_good: {
			id: 's2_end_good',
			narrative: '',
			outcome: {
				title: 'Incidente Resuelto - Con Oportunidades de Mejora',
				description: 'Se resolvio el incidente, pero la coordinacion y comunicacion del plan pudieron ser mas estructuradas.',
				score: 9,
				maxScore: 12,
				grade: 'good',
				lessons: [
					'El Size-Up siempre empieza con datos antes que teorias',
					'Priorizar por impacto es clave cuando hay multiples sintomas',
					'Investigar hipotesis en paralelo con time-box evita sesgos',
					'Todo plan necesita: Accion + Ejecutor + Monitoreo + Verificacion',
					'Comunicar el status a stakeholders es responsabilidad del IC o del Communications Lead'
				]
			}
		},
		s2_end_bad: {
			id: 's2_end_bad',
			narrative: '',
			outcome: {
				title: 'Incidente Resuelto - Necesita Trabajo Significativo',
				description: 'La resolucion fue accidentada. Hubo momentos de freelancing, falta de estructura, y decisiones no basadas en datos.',
				score: 5,
				maxScore: 12,
				grade: 'needs-work',
				lessons: [
					'FUNDAMENTAL: El IC coordina, no ejecuta. Suelta el teclado.',
					'Las suposiciones no reemplazan los datos durante un incidente',
					'La seniority no determina quien tiene razon - los datos si',
					'Un plan sin asignaciones claras es una lista de deseos, no un plan de accion',
					'Revisa los modulos anteriores: loop del IC, comunicacion, y roles del War Room'
				]
			}
		}
	};
</script>

<svelte:head>
	<title>Modulo 5: {mod.title} — War Room Commander</title>
</svelte:head>

<div class="max-w-4xl mx-auto px-4 py-8">
	<!-- Header -->
	<div class="mb-8 fade-in">
		<div class="flex items-center gap-3 mb-4">
			<span class="text-3xl">{mod.icon}</span>
			<div>
				<div class="flex items-center gap-2">
					<span class="badge bg-war-accent/20 text-war-accent border border-war-accent/30">Modulo 5</span>
					<span class="badge bg-war-dark text-war-muted border border-war-border">{mod.duration}</span>
					<span class="badge bg-war-info/20 text-war-info border border-war-info/30">{mod.type}</span>
				</div>
				<h1 class="text-2xl font-black mt-1">{mod.title}</h1>
				<p class="text-war-muted text-sm">{mod.subtitle}</p>
			</div>
		</div>
	</div>

	<!-- Intro -->
	{#if !activeScenario}
		<div class="space-y-6 fade-in">
			<div class="card">
				<h2 class="text-lg font-bold mb-3 text-war-accent">Simulacion Branching: Tu Decides</h2>
				<p class="text-war-muted text-sm leading-relaxed mb-4">
					En este modulo vas a enfrentar 2 escenarios realistas de incidentes en una plataforma de e-commerce.
					Cada decision que tomes cambia el rumbo del incidente. No hay "rehacer" - como en la vida real,
					cada accion tiene consecuencias.
				</p>
				<div class="bg-war-dark rounded-lg p-4 mb-4">
					<p class="text-xs text-war-accent font-semibold uppercase tracking-wider mb-2">Como funciona</p>
					<ul class="space-y-2 text-sm text-war-muted">
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-0.5">1.</span>
							<span>Leeras la situacion del incidente en cada paso</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-0.5">2.</span>
							<span>Elegiras entre 3 opciones de accion</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-0.5">3.</span>
							<span>Recibiras feedback inmediato con la justificacion</span>
						</li>
						<li class="flex items-start gap-2">
							<span class="text-war-accent mt-0.5">4.</span>
							<span>Tu puntuacion refleja tus decisiones acumuladas</span>
						</li>
					</ul>
				</div>
				<p class="text-xs text-war-muted">
					<span class="text-war-warning font-semibold">Puntuacion total:</span> 24 puntos (12 por escenario).
					Necesitas completar ambos escenarios.
				</p>
			</div>

			<!-- Scenario Cards -->
			<div class="grid md:grid-cols-2 gap-4">
				<button
					onclick={() => activeScenario = 1}
					disabled={scenario1Done}
					class="text-left {scenario1Done ? 'card border-war-success/30' : 'card-interactive'}"
				>
					<div class="flex items-center gap-2 mb-2">
						<span class="text-2xl">💳</span>
						<span class="badge {scenario1Done ? 'bg-war-success/20 text-war-success border-war-success/30' : 'bg-war-danger/20 text-war-danger border-war-danger/30'}">
							{scenario1Done ? 'Completado' : 'SEV-2'}
						</span>
					</div>
					<h3 class="font-bold mb-1">Caida del Servicio de Pagos</h3>
					<p class="text-xs text-war-muted">Tasa de error al 45% en checkout. Connection pool exhausto. Executive swoop del VP.</p>
					{#if scenario1Done}
						<p class="text-xs text-war-success mt-2 font-semibold">{scenario1Score}/12 pts</p>
					{:else}
						<p class="text-xs text-war-accent mt-2">Comenzar escenario →</p>
					{/if}
				</button>

				<button
					onclick={() => activeScenario = 2}
					disabled={scenario2Done}
					class="text-left {scenario2Done ? 'card border-war-success/30' : 'card-interactive'}"
				>
					<div class="flex items-center gap-2 mb-2">
						<span class="text-2xl">🌐</span>
						<span class="badge {scenario2Done ? 'bg-war-success/20 text-war-success border-war-success/30' : 'bg-war-danger/20 text-war-danger border-war-danger/30'}">
							{scenario2Done ? 'Completado' : 'SEV-2'}
						</span>
					</div>
					<h3 class="font-bold mb-1">Latencia Critica en API Gateway</h3>
					<p class="text-xs text-war-muted">P99 a 8 segundos. Multiples equipos reportando. Tormenta de invalidacion de cache.</p>
					{#if scenario2Done}
						<p class="text-xs text-war-success mt-2 font-semibold">{scenario2Score}/12 pts</p>
					{:else}
						<p class="text-xs text-war-accent mt-2">Comenzar escenario →</p>
					{/if}
				</button>
			</div>

			{#if bothDone}
				<div class="card border-war-accent/30 glow-accent fade-in">
					<div class="text-center">
						<div class="text-4xl mb-3">
							{combinedScore >= 20 ? '🏆' : combinedScore >= 14 ? '👍' : combinedScore >= 8 ? '📝' : '⚠️'}
						</div>
						<h3 class="text-xl font-bold mb-2">Escenarios Completados</h3>
						<p class="text-war-muted text-sm mb-3">
							Puntuacion total: <span class="text-war-accent font-bold text-lg">{combinedScore}</span> / 24 puntos
						</p>
						<div class="grid grid-cols-2 gap-4 mb-4">
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-muted mb-1">Servicio de Pagos</p>
								<p class="font-bold text-war-accent">{scenario1Score}/12</p>
							</div>
							<div class="bg-war-dark rounded-lg p-3">
								<p class="text-xs text-war-muted mb-1">API Gateway</p>
								<p class="font-bold text-war-accent">{scenario2Score}/12</p>
							</div>
						</div>
						<p class="text-xs text-war-muted">
							{#if combinedScore >= 20}
								Rendimiento excepcional. Demostraste dominio de la coordinacion de incidentes.
							{:else if combinedScore >= 14}
								Buen trabajo. Tienes las bases, pero hay areas de mejora en la toma de decisiones bajo presion.
							{:else if combinedScore >= 8}
								Necesitas repasar los modulos anteriores. La coordinacion y comunicacion son fundamentales.
							{:else}
								Te recomendamos volver a los modulos 1-4 antes de continuar. Los fundamentos son criticos.
							{/if}
						</p>
					</div>
				</div>
			{/if}
		</div>
	{/if}

	<!-- Active Scenario 1 -->
	{#if activeScenario === 1}
		<div class="space-y-4">
			<button onclick={() => activeScenario = null} class="btn-secondary text-xs">
				← Volver a escenarios
			</button>
			<BranchingScenario
				nodes={scenario1Nodes}
				startId="start"
				title="Escenario 1: Caida del Servicio de Pagos"
				onComplete={onScenario1Complete}
			/>
			{#if scenario1Done}
				<div class="text-center">
					<button onclick={() => activeScenario = null} class="btn-primary">
						{scenario2Done ? 'Ver Resultados Finales' : 'Ir al Escenario 2 →'}
					</button>
				</div>
			{/if}
		</div>
	{/if}

	<!-- Active Scenario 2 -->
	{#if activeScenario === 2}
		<div class="space-y-4">
			<button onclick={() => activeScenario = null} class="btn-secondary text-xs">
				← Volver a escenarios
			</button>
			<BranchingScenario
				nodes={scenario2Nodes}
				startId="start"
				title="Escenario 2: Latencia Critica en API Gateway"
				onComplete={onScenario2Complete}
			/>
			{#if scenario2Done}
				<div class="text-center">
					<button onclick={() => activeScenario = null} class="btn-primary">
						{scenario1Done ? 'Ver Resultados Finales' : 'Ir al Escenario 1 →'}
					</button>
				</div>
			{/if}
		</div>
	{/if}

	<SourcesSection sources={mod.sources} />
	<ModuleNav currentModule={5} />
</div>

<VocabularyFloat moduleId={5} />

{#if showBadge && earnedBadge}
	<BadgeNotification badge={{ ...earnedBadge, unlockedAt: new Date().toISOString() }} onClose={() => showBadge = false} />
{/if}
