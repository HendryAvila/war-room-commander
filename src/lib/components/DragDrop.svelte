<script lang="ts">
	export interface DragItem {
		id: string;
		label: string;
		description?: string;
	}

	export interface DropZone {
		id: string;
		label: string;
		correctItemId: string;
		description?: string;
	}

	interface Props {
		items: DragItem[];
		zones: DropZone[];
		onComplete?: (correct: number, total: number) => void;
		instruction?: string;
	}

	let { items, zones, onComplete, instruction = 'Arrastra cada elemento a su lugar correcto' }: Props = $props();

	let assignments = $state<Record<string, string>>({});
	let availableItems = $state<DragItem[]>([...items]);
	let draggedItem = $state<string | null>(null);
	let checked = $state(false);
	let results = $state<Record<string, boolean>>({});

	function handleDragStart(itemId: string) {
		draggedItem = itemId;
	}

	function handleDrop(zoneId: string) {
		if (!draggedItem) return;

		const previousZone = Object.entries(assignments).find(([_, iId]) => iId === draggedItem);
		if (previousZone) {
			const [prevZoneId] = previousZone;
			const { [prevZoneId]: _, ...rest } = assignments;
			assignments = rest;
		}

		const previousItem = assignments[zoneId];
		if (previousItem) {
			availableItems = [...availableItems, items.find(i => i.id === previousItem)!];
		}

		assignments = { ...assignments, [zoneId]: draggedItem };
		availableItems = availableItems.filter(i => i.id !== draggedItem);
		draggedItem = null;
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
	}

	function removeFromZone(zoneId: string) {
		if (checked) return;
		const itemId = assignments[zoneId];
		if (itemId) {
			const item = items.find(i => i.id === itemId)!;
			availableItems = [...availableItems, item];
			const { [zoneId]: _, ...rest } = assignments;
			assignments = rest;
		}
	}

	function checkAnswers() {
		const r: Record<string, boolean> = {};
		let correct = 0;
		for (const zone of zones) {
			const isCorrect = assignments[zone.id] === zone.correctItemId;
			r[zone.id] = isCorrect;
			if (isCorrect) correct++;
		}
		results = r;
		checked = true;
		onComplete?.(correct, zones.length);
	}

	const allAssigned = $derived(Object.keys(assignments).length === zones.length);
</script>

<div class="card fade-in">
	<p class="text-sm text-war-accent font-semibold uppercase tracking-wider mb-4">{instruction}</p>

	{#if availableItems.length > 0}
		<div class="mb-6">
			<p class="text-xs text-war-muted mb-2">Elementos disponibles:</p>
			<div class="flex flex-wrap gap-2">
				{#each availableItems as item (item.id)}
					<div
						draggable="true"
						ondragstart={() => handleDragStart(item.id)}
						role="listitem"
						class="px-3 py-2 rounded-lg bg-war-accent/10 border border-war-accent/30 text-war-accent text-sm font-medium cursor-grab active:cursor-grabbing hover:bg-war-accent/20 transition-all select-none"
					>
						{item.label}
					</div>
				{/each}
			</div>
		</div>
	{/if}

	<div class="space-y-3">
		{#each zones as zone (zone.id)}
			<div
				ondragover={handleDragOver}
				ondrop={() => handleDrop(zone.id)}
				role="listbox"
				class="flex items-center gap-3 p-3 rounded-lg border-2 border-dashed transition-all {
					checked && results[zone.id] ? 'border-war-success/50 bg-war-success/5' :
					checked && !results[zone.id] ? 'border-war-danger/50 bg-war-danger/5' :
					assignments[zone.id] ? 'border-war-accent/30 bg-war-accent/5' :
					'border-war-border/50 bg-war-dark/30'
				}"
			>
				<div class="flex-grow">
					<p class="text-sm font-semibold">{zone.label}</p>
					{#if zone.description}
						<p class="text-xs text-war-muted">{zone.description}</p>
					{/if}
				</div>
				<div class="flex-shrink-0 min-w-[140px]">
					{#if assignments[zone.id]}
						<button
							onclick={() => removeFromZone(zone.id)}
							disabled={checked}
							class="px-3 py-2 rounded-lg text-sm font-medium w-full text-center {
								checked && results[zone.id] ? 'bg-war-success/20 text-war-success border border-war-success/30' :
								checked && !results[zone.id] ? 'bg-war-danger/20 text-war-danger border border-war-danger/30' :
								'bg-war-accent/10 text-war-accent border border-war-accent/30 cursor-pointer hover:bg-war-accent/20'
							}"
						>
							{items.find(i => i.id === assignments[zone.id])?.label}
							{#if checked && results[zone.id]}
								<span class="ml-1">✓</span>
							{:else if checked && !results[zone.id]}
								<span class="ml-1">✗</span>
							{/if}
						</button>
					{:else}
						<div class="px-3 py-2 rounded-lg border border-dashed border-war-border/30 text-war-muted/40 text-sm text-center">
							Arrastra aquí
						</div>
					{/if}
				</div>
			</div>
		{/each}
	</div>

	{#if checked}
		<div class="mt-4 p-3 rounded-lg bg-war-dark border border-war-border">
			{#each zones as zone}
				{#if !results[zone.id]}
					<p class="text-xs text-war-muted">
						<span class="text-war-danger font-semibold">{zone.label}</span> → La respuesta correcta era: <span class="text-war-success font-semibold">{items.find(i => i.id === zone.correctItemId)?.label}</span>
					</p>
				{/if}
			{/each}
		</div>
	{/if}

	{#if !checked && allAssigned}
		<button onclick={checkAnswers} class="btn-primary mt-4 w-full justify-center">
			Verificar Respuestas
		</button>
	{/if}
</div>
