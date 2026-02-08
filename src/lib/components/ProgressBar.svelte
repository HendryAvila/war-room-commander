<script lang="ts">
	import { courseStore, progressPercent, totalModules } from '$lib/stores/course';

	const store = $derived($courseStore);
	const percent = $derived($progressPercent);
	const completedCount = $derived(Object.values(store.modules).filter(m => m.completed).length);
</script>

<div class="w-full">
	<div class="flex items-center justify-between mb-2">
		<span class="text-xs text-war-muted uppercase tracking-wider">Progreso del Curso</span>
		<span class="text-xs font-bold text-war-accent">{completedCount}/{totalModules} módulos</span>
	</div>
	<div class="w-full bg-war-dark rounded-full h-2.5 overflow-hidden">
		<div
			class="h-full bg-gradient-to-r from-war-accent to-amber-400 rounded-full transition-all duration-700 ease-out"
			style="width: {percent}%"
		></div>
	</div>
	{#if store.totalScore > 0}
		<div class="flex items-center justify-end mt-1">
			<span class="text-xs text-war-muted">{store.totalScore} pts</span>
		</div>
	{/if}
</div>
