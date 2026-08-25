<template>
	<div class="fixed right-8 z-15 top-[15%] grid gap-4">
		<div
			v-for="each in arr"
			:key="each.key"
			class="grid grid-cols-[1fr_auto] border-2 items-center gap-2 px-2 py-1 rounded shadow-md w-[75dvw] max-w-120 justify-between animate-[sideIn_8s_linear_forwards] bg-white"
			:class="
				each.isError
					? 'border-red-600 text-red-600'
					: 'border-cyan-600 text-cyan-600'
			">
			<p>{{ each.message }}</p>
			<button @click="() => remove(each)" class="flex items-center">
				<IconClose name="close" class="h-7 aspect-square" />
			</button>
		</div>
	</div>
</template>

<style scope>
	@keyframes sideIn {
		5%,
		95% {
			transform: translateX(0%);
		}
		0%,
		100% {
			transform: translateX(100%);
		}
	}
</style>

<script setup lang="ts">
	const arr = getNotification()
	function remove(each: EachNotificationType) {
		const ind = arr.value.findIndex(el => el.key === each.key)
		if (ind === -1) return
		clearTimeout(each.timeoutID)
		arr.value.splice(ind, 1)
	}
</script>
