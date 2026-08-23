<template>
	<div class="flex justify-center gap-4">
		<button
			type="button"
			class="rounded-xl bg-cyan-400 px-8 font-semibold text-lg py-2 border-2 border-cyan-600"
			:disabled="uploadBtnDisabled"
			@click="uploadFiles">
			Upload Files
		</button>
	</div>
</template>

<script setup lang="ts">
	const { busyRef, fileObjsRef } = defineProps<{
		busyRef: () => Ref<boolean>
		fileObjsRef: () => Ref<FileObjectType[]>
	}>()

	const busy = busyRef()
	const fileObjs = fileObjsRef()

	const uploadBtnDisabled = computed(() => {
		if (busy.value) return true
		return !fileObjs.value.filter(f => f.progress === null).length
	})

	async function uploadIndividualFile(fileObj: FileObjectType) {
		// get url and fields for upload
		const uploadOptions: {
			status: 'success'
			data: { url: string; fields: Record<string, any>; _id: string }
		} = await $fetch('/api/upload_url', {
			method: 'POST',
			body: {
				filename: fileObj.file.name,
				contentType: fileObj.file.type || 'application/octet-stream',
				fileSize: fileObj.file.size
			}
		})
		if (uploadOptions.status !== 'success') {
			throw createError({
				status: 500,
				statusMessage: 'Failed to get upload URL'
			})
		}

		// prepare form data for upload
		const formData = new FormData()
		Object.entries(uploadOptions.data.fields).forEach(([key, value]) => {
			formData.append(key, value)
		})
		formData.append('file', fileObj.file)

		// upload file using XMLHttpRequest to track progress
		await new Promise((resolve, reject) => {
			const xhr = new XMLHttpRequest()
			xhr.open('POST', uploadOptions.data.url)
			xhr.upload.onprogress = (event: ProgressEvent) => {
				if (event.lengthComputable) {
					const progress = Math.trunc((event.loaded / event.total) * 100)
					fileObj.progress = Math.min(progress, 98)
				}
			}
			xhr.onloadend = () => {
				if (xhr.status >= 200 && xhr.status < 300) {
					resolve(null)
				} else {
					reject(
						createError({
							status: xhr.status || 500,
							statusMessage:
								xhr.status === 0
									? 'Upload Aborted or Nextwork Error'
									: 'Upload Failed: ' + xhr.statusText
						})
					)
				}
			}
			xhr.send(formData)
		})

		const fileUploadedResponse: { status: 'success' } = await $fetch(
			'/api/file_uploaded',
			{
				method: 'GET',
				query: {
					_id: uploadOptions.data._id
				}
			}
		)

		if (fileUploadedResponse.status !== 'success') {
			throw createError({
				status: 500,
				statusMessage: 'Failed to confirm file upload'
			})
		}
	}

	async function uploadFiles() {
		if (busy.value) return
		busy.value = true

		fileObjs.value.forEach(el => {
			if (el.failed) el.failed = false
		})

		for (const fileObj of fileObjs.value) {
			if (fileObj.progress !== null) continue

			try {
				fileObj.progress = 0
				await uploadIndividualFile(fileObj)
				fileObj.progress = 100
			} catch {
				fileObj.failed = true
				fileObj.progress = null
			}
		}

		if (fileObjs.value.find(f => f.failed)) {
			setNotification('Files Upload Completed with some errors', true)
		} else setNotification('Files Upload Complete')
		busy.value = false
	}
</script>
