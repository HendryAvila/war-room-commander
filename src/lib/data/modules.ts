export interface ModuleInfo {
	id: number;
	title: string;
	subtitle: string;
	icon: string;
	duration: string;
	type: string;
	description: string;
	objectives: string[];
	sources: Source[];
}

export interface Source {
	name: string;
	url: string;
}

export const modules: ModuleInfo[] = [
	{
		id: 1,
		title: 'El Origen: De Bomberos a IT',
		subtitle: 'La historia que cambió todo',
		icon: '🔥',
		duration: '12 min',
		type: 'Teoría + Quiz',
		description: 'Descubre cómo un sistema creado por bomberos en los años 70 se convirtió en la base del incident management en las empresas de tecnología más grandes del mundo.',
		objectives: [
			'Entender el origen de ICS/NIMS y por qué funciona',
			'Conocer los principios fundamentales: Unity of Command, Span of Control',
			'Comprender cómo Google, PagerDuty y Netflix adaptaron ICS para IT'
		],
		sources: [
			{ name: 'FEMA - NIMS Components', url: 'https://www.fema.gov/emergency-managers/nims/components' },
			{ name: 'Google SRE Book - Managing Incidents', url: 'https://sre.google/sre-book/managing-incidents/' },
			{ name: 'Brent Chapman - SREcon18 Talk', url: 'https://www.usenix.org/conference/srecon18americas/presentation/chapman' }
		]
	},
	{
		id: 2,
		title: 'Anatomía de una War Room',
		subtitle: 'Los 6 roles que salvan el día',
		icon: '🏗️',
		duration: '15 min',
		type: 'Interactivo + Drag & Drop',
		description: 'Conoce los 6 roles fundamentales de una War Room y aprende a identificar quién hace qué. Cada rol es una pieza del rompecabezas.',
		objectives: [
			'Identificar y describir los 6 roles clave de un War Room',
			'Entender la separación entre coordinación y ejecución',
			'Asignar correctamente responsabilidades según el escenario'
		],
		sources: [
			{ name: 'PagerDuty - Different Roles', url: 'https://response.pagerduty.com/before/different_roles/' },
			{ name: 'Google SRE - IMAG Framework', url: 'https://sre.google/static/pdf/IncidentManagementGuide.pdf' },
			{ name: 'Atlassian - Incident Commander Role', url: 'https://www.atlassian.com/incident-management/incident-response/incident-commander' }
		]
	},
	{
		id: 3,
		title: 'El Arte de Comunicar Bajo Presión',
		subtitle: 'Comunicación clara salva sistemas',
		icon: '📡',
		duration: '15 min',
		type: 'Teoría + Simulación',
		description: 'La diferencia entre un incidente de 30 minutos y uno de 3 horas suele ser la COMUNICACIÓN. Aprende protocolos probados por la industria.',
		objectives: [
			'Dominar el formato CAN (Condition-Actions-Needs)',
			'Aplicar protocolos de asignación de tareas (nombre + time-box + confirmación)',
			'Manejar la cadencia de updates según severidad'
		],
		sources: [
			{ name: 'PagerDuty - IC Training', url: 'https://response.pagerduty.com/training/incident_commander/' },
			{ name: 'Incident Communication Best Practices - incident.io', url: 'https://incident.io/blog/incident-communication-best-practices' },
			{ name: 'Atlassian - Communication Templates', url: 'https://www.atlassian.com/incident-management/incident-communication/templates' }
		]
	},
	{
		id: 4,
		title: 'Toma de Decisiones: El Loop del IC',
		subtitle: 'Size-Up → Stabilize → Update → Verify',
		icon: '🧠',
		duration: '15 min',
		type: 'Simulación con Timer',
		description: 'Una decisión imperfecta es MEJOR que la indecisión. Practica el ciclo de toma de decisiones del Incident Commander con ejercicios cronometrados.',
		objectives: [
			'Aplicar el loop de 4 pasos: Size-Up, Stabilize, Update, Verify',
			'Tomar decisiones bajo presión de tiempo',
			'Usar investigación hypothesis-driven con time-boxing'
		],
		sources: [
			{ name: 'PagerDuty - IC Decision Making', url: 'https://response.pagerduty.com/training/incident_commander/' },
			{ name: 'Google SRE Workbook - Incident Response', url: 'https://sre.google/workbook/incident-response/' },
			{ name: 'Stress Inoculation Training Research', url: 'https://www.tac-med.org/post/simulating-stress-how-realistic-training-prepares-you-for-real-emergencies' }
		]
	},
	{
		id: 5,
		title: 'Escenarios de War Room',
		subtitle: 'Tú decides, el sistema responde',
		icon: '🎮',
		duration: '20 min',
		type: 'Simulación Branching',
		description: '3 escenarios realistas basados en incidentes comunes en plataformas de e-commerce. Cada decisión que tomes cambia el resultado del incidente.',
		objectives: [
			'Gestionar un incidente completo de principio a fin',
			'Aplicar todos los conceptos aprendidos en situación realista',
			'Evaluar el impacto de diferentes decisiones en el tiempo de resolución'
		],
		sources: [
			{ name: 'Google SRE - Example Postmortem', url: 'https://sre.google/sre-book/example-postmortem/' },
			{ name: 'Netflix - Dispatch Framework', url: 'https://netflixtechblog.com/introducing-dispatch-da4b8a2a8072' },
			{ name: 'PagerDuty - Anti-Patterns', url: 'https://response.pagerduty.com/resources/anti_patterns/' }
		]
	},
	{
		id: 6,
		title: 'El Executive Swoop y Conflictos',
		subtitle: 'Cuando decir NO es tu deber',
		icon: '🛡️',
		duration: '12 min',
		type: 'Role-play Interactivo',
		description: 'Un VP entra a tu War Room y quiere cambiar todo. Un ingeniero se niega a seguir instrucciones. ¿Qué haces? Practica las situaciones más difíciles.',
		objectives: [
			'Manejar la interferencia de superiores durante un incidente',
			'Aplicar técnicas de des-escalamiento y control',
			'Saber cuándo y cómo transferir el comando'
		],
		sources: [
			{ name: 'PagerDuty - Executive Swoop Section', url: 'https://response.pagerduty.com/training/incident_commander/' },
			{ name: 'Rootly - IC Best Practices', url: 'https://rootly.com/blog/incident-commander-roles-responsibilities-and-best-practices' },
			{ name: 'Emotional Regulation in Incident Response', url: 'https://discernibleinc.com/blog/maintaining-composure-effective-emotional-regulation-in-security-incident-response' }
		]
	},
	{
		id: 7,
		title: 'Post-Mortem: Aprender del Incidente',
		subtitle: 'Cultura blameless, mejora continua',
		icon: '📋',
		duration: '12 min',
		type: 'Teoría + Ejercicio',
		description: 'Un post-mortem sin action items no tiene diferencia con nada. Aprende a construir una cultura de mejora continua donde los errores son oportunidades.',
		objectives: [
			'Conducir un post-mortem blameless efectivo',
			'Aplicar la técnica de los Five Whys para llegar a causas raíz',
			'Crear action items con dueño, prioridad y deadline'
		],
		sources: [
			{ name: 'Google SRE - Postmortem Culture', url: 'https://sre.google/sre-book/postmortem-culture/' },
			{ name: 'Google SRE Workbook - Postmortem Culture', url: 'https://sre.google/workbook/postmortem-culture/' },
			{ name: 'AWS - Correction of Error Process', url: 'https://aws.amazon.com/blogs/mt/why-you-should-develop-a-correction-of-error-coe/' },
			{ name: 'Atlassian - Blameless Postmortems', url: 'https://www.atlassian.com/incident-management/postmortem/blameless' }
		]
	},
	{
		id: 8,
		title: 'Evaluación Final: ¿Estás Listo?',
		subtitle: 'Demuestra que puedes comandar',
		icon: '🎖️',
		duration: '20 min',
		type: 'Simulación Completa',
		description: 'Un incidente SEV-5 completo. Desde la alerta inicial hasta el post-mortem. Serás evaluado en las 5 competencias clave de un Incident Commander.',
		objectives: [
			'Demostrar capacidad de manejar un incidente SEV-5 completo',
			'Ser evaluado en las 5 competencias clave del IC',
			'Obtener tu certificación como War Room Commander'
		],
		sources: [
			{ name: 'PagerDuty - Full Incident Response Docs', url: 'https://response.pagerduty.com/' },
			{ name: 'Google SRE - Complete Book', url: 'https://sre.google/sre-book/table-of-contents/' },
			{ name: 'CISA - Tabletop Exercise Packages', url: 'https://www.cisa.gov/resources-tools/services/cisa-tabletop-exercise-packages' }
		]
	}
];
