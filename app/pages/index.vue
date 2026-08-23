<template>
	<div class="max-w-300 relative left-1/2 -translate-x-1/2">
		<div class="m-4 flex">
			<FilesSelector @files="addFiles" :busy="busy" />
		</div>
		<div class="m-4">
			<ListFiles :fileObjsRef="selectedFileObjsRef" :busy="busy" />
		</div>
		<div class="m-4">
			<UploadFiles :busyRef="busyRef" :fileObjsRef="selectedFileObjsRef" />
		</div>
	</div>
</template>

<script setup lang="ts">
	definePageMeta({ middleware: ['auth-allow-batch-any'] })
	useHead({ title: 'Upload - ESE Files' })

	const busy = ref(false)
	const selectedFileObjs = ref<FileObjectType[]>([])

	function addFiles(files: File[]) {
		selectedFileObjs.value.push(
			...files.map(file => ({
				file,
				progress: null,
				failed: false
			}))
		)
	}

	function selectedFileObjsRef() {
		return selectedFileObjs
	}

	function busyRef() {
		return busy
	}
</script>
