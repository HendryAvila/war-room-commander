export interface VocabularyTerm {
	term: string;
	definition: string;
	module: number;
	category: 'communication' | 'roles' | 'process' | 'technical' | 'severity';
}

export const vocabulary: VocabularyTerm[] = [
	// Module 1 - Origen
	{ term: 'ICS', definition: 'Incident Command System — Sistema de Comando de Incidentes, creado por bomberos en los 70s. Base de todo el incident management en IT.', module: 1, category: 'process' },
	{ term: 'NIMS', definition: 'National Incident Management System — Framework federal de EE.UU. que estandariza la respuesta a emergencias.', module: 1, category: 'process' },
	{ term: 'Unity of Command', definition: 'Cada persona reporta a UN solo supervisor. Evita confusión de quién da las órdenes.', module: 1, category: 'process' },
	{ term: 'Span of Control', definition: 'Cada líder maneja entre 3-7 personas (ideal: 5). Más que eso y pierdes el control.', module: 1, category: 'process' },

	// Module 2 - Anatomía War Room
	{ term: 'Incident Commander (IC)', definition: 'Líder único del incidente. Coordina, NO ejecuta. Tiene autoridad máxima sin importar el cargo organizacional.', module: 2, category: 'roles' },
	{ term: 'Operations Lead (OL)', definition: 'Responsable de las acciones técnicas. El ÚNICO equipo que puede modificar sistemas durante el incidente.', module: 2, category: 'roles' },
	{ term: 'Communications Lead (CL)', definition: 'Maneja toda la comunicación externa e interna. Status pages, stakeholders, updates periódicos.', module: 2, category: 'roles' },
	{ term: 'Scribe', definition: 'Documenta TODO en tiempo real: timeline, decisiones, acciones. Crucial para el post-mortem.', module: 2, category: 'roles' },
	{ term: 'SME', definition: 'Subject Matter Expert — Experto del dominio técnico específico. Diagnostica y ejecuta fixes bajo dirección del OL.', module: 2, category: 'roles' },
	{ term: 'Deputy', definition: 'Backup del IC. Monitorea lo que el IC puede pasar por alto. Debe estar igualmente calificado.', module: 2, category: 'roles' },

	// Module 3 - Comunicación
	{ term: 'CAN Report', definition: 'Condition-Actions-Needs. Formato estándar para reportar: ¿Qué pasa? ¿Qué hiciste? ¿Qué necesitas?', module: 3, category: 'communication' },
	{ term: 'Cadencia de Updates', definition: 'Frecuencia fija de actualizaciones: SEV-1 cada 15min, SEV-2 cada 30min. SIEMPRE cumplir, aunque no haya novedad.', module: 3, category: 'communication' },
	{ term: 'Acknowledge', definition: 'Confirmar que recibiste y entendiste una orden. "Entendido" no es opcional, es obligatorio.', module: 3, category: 'communication' },
	{ term: 'Polling', definition: 'Preguntar "¿Hay objeciones fuertes?" en vez de "¿Todos están de acuerdo?" Evita groupthink.', module: 3, category: 'communication' },

	// Module 4 - Toma de decisiones
	{ term: 'Size-Up', definition: 'Primer paso del loop del IC: evaluar la situación. ¿Qué está pasando? ¿Qué servicios están afectados?', module: 4, category: 'process' },
	{ term: 'Time-Box', definition: 'Asignar tiempo límite a una investigación: "Te doy 5 minutos, repórtame". Evita rabbit holes.', module: 4, category: 'process' },
	{ term: 'Hypothesis-Driven', definition: 'Investigar con hipótesis: "Creo que es X por Y. Vamos a verificar con Z". No ir a ciegas.', module: 4, category: 'process' },

	// Module 5 - Escenarios
	{ term: 'SEV-1 / SEV-5', definition: 'Niveles de severidad. SEV-1: crítico, todos afectados. SEV-5: máxima criticidad en Mercado Libre, impacto en métricas core.', module: 5, category: 'severity' },
	{ term: 'Rollback', definition: 'Revertir un deploy o cambio. Acción de mitigación rápida: volver al estado anterior conocido como bueno.', module: 5, category: 'technical' },
	{ term: 'Blast Radius', definition: 'Alcance del impacto de un incidente. ¿A cuántos usuarios/servicios/regiones afecta?', module: 5, category: 'technical' },
	{ term: 'MTTR', definition: 'Mean Time To Recovery — Tiempo promedio para restaurar el servicio. Métrica clave de eficiencia.', module: 5, category: 'technical' },

	// Module 6 - Executive Swoop
	{ term: 'Executive Swoop', definition: 'Cuando un superior entra a la war room e intenta tomar el mando o cambiar decisiones sin contexto completo.', module: 6, category: 'process' },
	{ term: 'Transfer of Command', definition: 'Protocolo formal para pasar el mando del IC a otra persona. Requiere confirmación explícita.', module: 6, category: 'process' },
	{ term: 'Freelancing', definition: 'Cuando alguien hace cambios en sistemas sin autorización del IC. Anti-patrón peligroso.', module: 6, category: 'process' },

	// Module 7 - Post-Mortem
	{ term: 'Blameless Post-Mortem', definition: 'Revisión post-incidente que NO busca culpables sino causas sistémicas. Base: "todos actuaron con buena intención".', module: 7, category: 'process' },
	{ term: 'Five Whys', definition: 'Técnica para llegar a la causa raíz. Preguntar "¿Por qué?" 5 veces, cada vez sobre la respuesta anterior.', module: 7, category: 'process' },
	{ term: 'Action Items', definition: 'Acciones concretas del post-mortem. Cada una DEBE tener: dueño, prioridad y fecha límite. Sin esto, el post-mortem no sirve.', module: 7, category: 'process' },
	{ term: 'COE', definition: 'Correction of Error — Proceso de Amazon. No solo documenta, se enfoca en acciones correctivas y prevención.', module: 7, category: 'process' },

	// Module 8 - General / Technical
	{ term: 'Circuit Breaker', definition: 'Patrón que corta las llamadas a un servicio que está fallando para evitar cascada de errores.', module: 8, category: 'technical' },
	{ term: 'Canary Deploy', definition: 'Despliegue gradual: primero a un pequeño % de usuarios. Si falla, se revierte antes de afectar a todos.', module: 8, category: 'technical' },
	{ term: 'Health Check', definition: 'Endpoint automático (/health) que verifica si un servicio está funcionando correctamente.', module: 8, category: 'technical' },
	{ term: 'Observabilidad', definition: 'Capacidad de entender el estado interno de un sistema mediante métricas, logs y trazas. Los tres pilares.', module: 8, category: 'technical' },
	{ term: 'Throughput', definition: 'Cantidad de requests que un sistema procesa por segundo (RPS). Indicador de capacidad.', module: 8, category: 'technical' },
	{ term: 'Error Rate', definition: 'Porcentaje de requests que fallan vs el total. Métrica clave para detectar degradación.', module: 8, category: 'technical' },
	{ term: 'Latencia P99', definition: 'El tiempo de respuesta del percentil 99. Si P99=2s, el 99% de requests responden en menos de 2 segundos.', module: 8, category: 'technical' },
];
