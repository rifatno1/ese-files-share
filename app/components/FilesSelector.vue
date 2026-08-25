<template>
	<div
		class="bg-cyan-400 outline-4 m-1 outline-dashed rounded-2xl outline-cyan-600 w-full py-12 grid grid-cols-[auto_auto] gap-1 justify-center transition-[opacity_transform] relative select-none max-[550px]:py-8 max-[400px]:py-4"
		:class="{ 'scale-102': isDragOver, 'opacity-70': busy }">
		<figure class="w-full h-full aspect-square">
			<IconDragDrop class="w-full h-full" />
		</figure>
		<p class="text-2xl font-semibold text-center max-[550px]:hidden">
			Click here to select files <br />
			or <br />
			Drag and drop files here
		</p>
		<p
			class="text-2xl font-semibold text-center max-[550px]:text-lg hidden max-[550px]:block">
			Select files or<br />
			Drop files here
		</p>

		<div
			class="absolute inset-0"
			:class="[!busy ? 'cursor-pointer' : 'cursor-not-allowed']"
			@click.prevent="!busy && inputRef?.click()"
			@dragenter.prevent="() => !busy && (isDragOver = true)"
			@dragleave.prevent="() => !busy && (isDragOver = false)"
			@dragover.prevent
			@drop.prevent="handleDrop">
			&nbsp;
		</div>
		<input
			type="file"
			multiple
			class="hidden"
			@change="handleFileSelect"
			ref="inputRef"
			:disabled="busy" />
	</div>
</template>

<script setup lang="ts">
	const { busy } = defineProps<{
		busy: boolean
	}>()
	const emit = defineEmits<{
		files: [File[]]
	}>()

	const isDragOver = ref(false)
	const inputRef = ref<HTMLInputElement | null>(null)

	function scanEntry(entry: FileSystemEntry): Promise<File[]> {
		return new Promise(resolve => {
			if (entry.isFile) {
				;(entry as FileSystemFileEntry).file(
					file => {
						resolve([file])
					},
					() => resolve([])
				)
			} else if (entry.isDirectory) {
				const reader = (entry as FileSystemDirectoryEntry).createReader()
				const allEntries: FileSystemEntry[] = []
				;(function readEntries() {
					reader.readEntries(
						async entries => {
							if (!entries.length) {
								const results = await Promise.all(allEntries.map(scanEntry))
								resolve(results.flat())
								return
							}
							allEntries.push(...entries)
							readEntries()
						},
						() => resolve([])
					)
				})()
			} else {
				resolve([])
			}
		})
	}

	async function handleDrop(event: DragEvent) {
		if (busy) return
		isDragOver.value = false

		const items = event.dataTransfer?.items
		if (items?.length) {
			const entryPromises: Promise<File[]>[] = []
			for (const item of items) {
				const entry = item.webkitGetAsEntry()
				if (!entry) continue
				entryPromises.push(scanEntry(entry))
			}
			const files = (await Promise.all(entryPromises)).flat()
			if (!files.length) return
			handleFiles(files)
			return
		}

		const fallbackFiles = event.dataTransfer?.files
		if (!fallbackFiles?.length) return
		handleFiles(Array.from(fallbackFiles))
	}

	function handleFileSelect(event: Event) {
		if (busy) return
		const target = event.target as HTMLInputElement
		const files = target.files
		if (!files?.length) return
		handleFiles(Array.from(files))
		target.value = ''
	}

	function handleFiles(files: File[]) {
		const errors: string[] = []
		const filteredFiles: File[] = []

		for (const file of files) {
			if (file.name.length > GP.MAX_FILE_NAME_LENGTH) {
				errors.push(
					`File: ${file.name}'s name is too long (max ${GP.MAX_FILE_NAME_LENGTH} characters). Skipped.`
				)
			} else if (file.type.length > GP.MAX_FILE_CONTENT_TYPE_LENGTH) {
				errors.push(
					`File: ${file.name}'s content type is too long (max ${GP.MAX_FILE_CONTENT_TYPE_LENGTH} characters). Skipped.`
				)
			} else if (file.size > GP.MAX_FILE_SIZE) {
				errors.push(
					`File: ${file.name}'s size is too large (max ${convertBytesToReadableSize(GP.MAX_FILE_SIZE)}). Skipped.`
				)
			} else {
				filteredFiles.push(file)
			}
		}

		errors.forEach(error => {
			setNotification(error, true)
		})

		if (filteredFiles.length) emit('files', filteredFiles)
	}

	watch(
		() => busy,
		newBusy => {
			if (newBusy === true) {
				isDragOver.value = false
			}
		}
	)
</script>
