<template>
	<div class="border-2 border-cyan-600 rounded-2xl">
		<div
			v-if="fileObjs.length"
			class="p-4 grid gap-4 grid-cols-[1fr_auto_auto_auto] max-[750px]:grid-cols-[1fr_auto_auto]">
			<p class="col-span-full px-2 rounded-lg">
				Selected files ({{ fileObjs.length }}):
			</p>
			<div
				v-for="(fileObj, index) in fileObjs"
				class="p-2 rounded-lg col-span-full grid grid-cols-subgrid items-center relative overflow-hidden"
				:class="{
					'[&:hover>.--btn]:hidden [&:hover>.--btn+button]:block!':
						!busy && fileObj.progress === 100
				}">
				<!-- only for background color -->
				<div
					class="absolute inset-0 -z-1"
					:class="!fileObj.failed ? 'bg-cyan-100' : 'bg-red-100'"></div>
				<div
					class="absolute top-0 left-0 h-full bg-cyan-300 -z-1"
					v-if="fileObj.progress !== null"
					:style="{ width: fileObj.progress + '%' }"></div>
				<!-- background end -->
				<p class="line-clamp-1">{{ fileObj.file.name }}</p>
				<p class="line-clamp-1 break-all max-w-28 max-[750px]:hidden">
					{{ fileObj.file.type || 'application/octet-stream' }}
				</p>
				<p class="line-clamp-1 break-all max-w-28">
					{{ convertBytesToReadableSize(fileObj.file.size) }}
				</p>
				<!-- delete button and spinner -->
				<button
					v-if="fileObj.progress === null"
					type="button"
					class="bg-red-500 text-white rounded"
					:disabled="busy"
					@click="() => fileObjs.splice(index, 1)">
					<IconDelete class="w-7 h-7" />
				</button>
				<div class="rounded" v-else-if="fileObj.progress < 100">
					<IconSpinner class="w-7 h-7 animate-spin" />
				</div>
				<slot v-else>
					<div class="rounded text-green-500 --btn">
						<IconCheck class="w-7 h-7" />
					</div>
					<button
						type="button"
						class="bg-red-500 text-white rounded hidden"
						:disabled="busy"
						@click="() => fileObjs.splice(index, 1)">
						<IconDelete class="w-7 h-7" />
					</button>
				</slot>
				<!-- end of delete button and spinner -->
			</div>
		</div>
		<p
			v-else
			class="text-center text-gray-500 text-2xl py-12 max-[550px]:text-lg max-[550px]:py-8 max-[400px]:py-4">
			No files selected
		</p>
	</div>
</template>

<script setup lang="ts">
	const { busy, fileObjsRef } = defineProps<{
		fileObjsRef: () => Ref<FileObjectType[]>
		busy: boolean
	}>()

	const fileObjs = fileObjsRef()
</script>
