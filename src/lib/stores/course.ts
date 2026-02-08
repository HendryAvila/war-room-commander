import { writable, derived } from 'svelte/store';
import { browser } from '$app/environment';

export interface ModuleProgress {
	completed: boolean;
	score: number;
	maxScore: number;
	startedAt?: string;
	completedAt?: string;
}

export interface Badge {
	id: string;
	name: string;
	icon: string;
	description: string;
	unlockedAt?: string;
}

export interface CourseState {
	currentModule: number;
	modules: Record<number, ModuleProgress>;
	totalScore: number;
	badges: Badge[];
	vocabularyDismissed: string[];
	userName: string;
	startedAt: string;
}

const STORAGE_KEY = 'war-room-commander-progress';

const defaultState: CourseState = {
	currentModule: 0,
	modules: {},
	totalScore: 0,
	badges: [],
	vocabularyDismissed: [],
	userName: '',
	startedAt: new Date().toISOString()
};

function loadState(): CourseState {
	if (!browser) return defaultState;
	try {
		const stored = localStorage.getItem(STORAGE_KEY);
		if (stored) return JSON.parse(stored);
	} catch {}
	return defaultState;
}

function createCourseStore() {
	const { subscribe, set, update } = writable<CourseState>(loadState());

	if (browser) {
		subscribe((state) => {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
		});
	}

	return {
		subscribe,
		setUserName: (name: string) =>
			update((s) => ({ ...s, userName: name })),

		completeModule: (moduleId: number, score: number, maxScore: number) =>
			update((s) => {
				const modules = {
					...s.modules,
					[moduleId]: {
						completed: true,
						score,
						maxScore,
						startedAt: s.modules[moduleId]?.startedAt ?? new Date().toISOString(),
						completedAt: new Date().toISOString()
					}
				};
				const totalScore = Object.values(modules).reduce((sum, m) => sum + m.score, 0);
				return { ...s, modules, totalScore, currentModule: Math.max(s.currentModule, moduleId + 1) };
			}),

		startModule: (moduleId: number) =>
			update((s) => ({
				...s,
				modules: {
					...s.modules,
					[moduleId]: {
						...s.modules[moduleId],
						completed: s.modules[moduleId]?.completed ?? false,
						score: s.modules[moduleId]?.score ?? 0,
						maxScore: s.modules[moduleId]?.maxScore ?? 0,
						startedAt: s.modules[moduleId]?.startedAt ?? new Date().toISOString()
					}
				}
			})),

		unlockBadge: (badge: Omit<Badge, 'unlockedAt'>) =>
			update((s) => {
				if (s.badges.find((b) => b.id === badge.id)) return s;
				return {
					...s,
					badges: [...s.badges, { ...badge, unlockedAt: new Date().toISOString() }]
				};
			}),

		dismissVocabulary: (term: string) =>
			update((s) => ({
				...s,
				vocabularyDismissed: [...s.vocabularyDismissed, term]
			})),

		reset: () => {
			if (browser) localStorage.removeItem(STORAGE_KEY);
			set(defaultState);
		}
	};
}

export const courseStore = createCourseStore();

export const totalModules = 8;

export const progressPercent = derived(courseStore, ($store) => {
	const completed = Object.values($store.modules).filter((m) => m.completed).length;
	return Math.round((completed / totalModules) * 100);
});

export const allBadges: Omit<Badge, 'unlockedAt'>[] = [
	{ id: 'first-step', name: 'Primer Paso', icon: '👣', description: 'Completaste tu primer módulo' },
	{ id: 'communicator', name: 'Comunicador Efectivo', icon: '📡', description: 'Dominaste los protocolos de comunicación' },
	{ id: 'cool-head', name: 'Cabeza Fría', icon: '🧊', description: 'Mantuviste la calma bajo presión en los simuladores' },
	{ id: 'decision-maker', name: 'Decisor Bajo Presión', icon: '⚡', description: 'Tomaste decisiones acertadas con tiempo limitado' },
	{ id: 'no-means-no', name: 'Autoridad Firme', icon: '🛡️', description: 'Manejaste correctamente el Executive Swoop' },
	{ id: 'blameless', name: 'Cultura Blameless', icon: '🤝', description: 'Completaste el módulo de Post-Mortem' },
	{ id: 'half-way', name: 'Medio Camino', icon: '🏔️', description: 'Completaste 4 módulos' },
	{ id: 'commander', name: 'War Room Commander', icon: '🎖️', description: 'Completaste todo el curso con éxito' }
];
