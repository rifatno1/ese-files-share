<template>
	<div class="max-w-300 relative left-1/2 -translate-x-1/2">
		<div class="m-4 grid gap-4">
			<div
				class="flex justify-between max-[450px]:flex-col max-[450px]:gap-y-2">
				<label class="flex items-center gap-x-2">
					<span class="max-[450px]:w-14">Sort by:</span>
					<select
						class="outline-none bg-cyan-400 px-2 py-1 rounded"
						:disabled="pending"
						@change="
							ev =>
								updateQueryParams(
									'sort_by',
									(ev.target as HTMLSelectElement).value
								)
						">
						<option
							class="bg-cyan-300"
							:value="key"
							:key="key"
							:selected="sortBy === key"
							v-for="(value, key) in sortByOptions">
							{{ value.string }}
						</option>
					</select>
				</label>
				<label class="flex items-center gap-x-2">
					<span class="max-[450px]:w-14">Order:</span>
					<select
						class="outline-none bg-cyan-400 px-2 py-1 rounded"
						:disabled="pending"
						@change="
							ev =>
								updateQueryParams(
									'order',
									(ev.target as HTMLSelectElement).value
								)
						">
						<option class="bg-cyan-300" value="asc" :selected="order === 'asc'">
							Ascending
						</option>
						<option
							class="bg-cyan-300"
							value="desc"
							:selected="order === 'desc'">
							Descending
						</option>
					</select>
				</label>
			</div>

			<p
				v-if="pending"
				class="text-xl font-semibold p-8 border-2 text-cyan-600 rounded-2xl text-center">
				Loading files...
			</p>
			<div
				v-else-if="!got?.data.files.length"
				class="p-8 border-2 border-cyan-600 rounded-2xl text-center">
				<p class="text-xl font-semibold">No files found</p>
				<NuxtLink
					v-if="page === 1"
					to="/upload"
					class="text-cyan-600 hover:text-cyan-800 underline">
					Upload a file
				</NuxtLink>
			</div>
			<div class="grid gap-2" v-else>
				<div
					v-for="file in got.data.files"
					:key="file._id"
					class="border-2 border-cyan-600 rounded-lg p-2 bg-cyan-100">
					<div class="grid grid-cols-[1fr_auto] gap-x-2 items-center">
						<div>
							<p class="break-all line-clamp-1 bg-white px-2 py-1 rounded mb-1">
								{{ file.originalName }}
							</p>
							<div class="flex gap-x-2 text-sm items-center">
								<p class="bg-white px-1 rounded max-[750px]:hidden">
									{{ file.mimeType }}
								</p>
								<p class="bg-white px-1 rounded max-[400px]:hidden">
									{{ parseDate(file.uploadTS) }}
								</p>
								<p class="bg-white px-1 rounded">
									{{ convertBytesToReadableSize(file.size) }}
								</p>
								<button
									:disabled="deletingFiles[file._id]"
									class="bg-red-500 rounded text-white"
									type="button"
									@click="() => deleteFile(file.originalName, file._id)">
									<IconDelete class="h-lh w-[1lh]" />
								</button>
							</div>
						</div>
						<a
							class="flex items-center gap-2 h-full bg-cyan-400 px-2 rounded border-2 border-cyan-600"
							download
							:href="`/download?batch=${route.meta.auth!.type === 'batch' && route.meta.auth!.batch}&id=${file._id}`">
							<IconDownload class="h-lh w-[1lh] max-[550px]:text-white" />
							<span class="max-[550px]:hidden">Download</span>
						</a>
					</div>
				</div>
			</div>

			<div class="grid grid-cols-[repeat(2,auto)] gap-x-4 justify-center">
				<button
					class="bg-cyan-400 px-2 py-1 rounded w-30"
					type="button"
					:disabled="pending || page === 1"
					@click="() => updateQueryParams('page', page - 1)">
					Previous Page
				</button>
				<button
					class="bg-cyan-400 px-2 py-1 rounded w-30"
					type="button"
					:disabled="pending || !got?.data.hasMore"
					@click="() => updateQueryParams('page', page + 1)">
					Next Page
				</button>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
	definePageMeta({ middleware: ['auth-allow-batch-any'] })
	useHead({ title: 'Files - ESE Files' })

	const route = useRoute()
	const router = useRouter()
	const sortByOptions = {
		name: { string: 'Name', queryKey: 'originalName' },
		size: { string: 'Size', queryKey: 'size' },
		mime_type: { string: 'MIME Type', queryKey: 'mimeType' },
		upload_ts: { string: 'Upload Time', queryKey: 'uploadTS' }
	}
	const deletingFiles = ref<Record<string, true>>({})

	const order = computed<'asc' | 'desc'>(() => {
		const orderParam = Array.isArray(route.query.order)
			? route.query.order[0]
			: route.query.order
		if (orderParam === 'asc' || orderParam === 'desc') {
			return orderParam
		}
		return 'desc'
	})
	const page = computed<number>(() => {
		const pageParam = Array.isArray(route.query.page)
			? route.query.page[0]
			: route.query.page
		const pageNumber = Math.trunc(Number(pageParam))
		if (isNaN(pageNumber) || pageNumber < 1) return 1
		return pageNumber
	})
	const sortBy = computed(() => {
		const sortByParam = Array.isArray(route.query.sort_by)
			? route.query.sort_by[0]
			: route.query.sort_by
		if (
			sortByParam === 'upload_ts' ||
			sortByParam === 'name' ||
			sortByParam === 'size' ||
			sortByParam === 'mime_type'
		) {
			return sortByParam
		}
		return 'upload_ts'
	})

	const {
		data: got,
		pending,
		error
	} = await useLazyFetch<{
		status: 'success'
		data: {
			files: {
				_id: string
				originalName: string
				mimeType: string
				size: number
				uploadTS: number
			}[]
			hasMore: boolean
		}
	}>('/api/list_files', {
		method: 'GET',
		query: {
			order: order,
			page: page,
			sortBy: computed(() => sortByOptions[sortBy.value].queryKey)
		},
		headers: { 'Content-Type': 'application/json' },
		watch: [order, page, sortBy]
	})

	watchEffect(() => {
		if (error.value) showError(error.value)
	})

	function updateQueryParams(
		key: 'sort_by' | 'order' | 'page',
		value: string | number
	) {
		deletingFiles.value = {}
		router.push({
			query: {
				...route.query,
				order: order.value,
				sort_by: sortBy.value,
				page: key === 'order' || key === 'sort_by' ? 1 : page.value,
				[key]: value
			}
		})
	}

	async function deleteFile(name: string, _id: string) {
		if (deletingFiles.value[_id]) return
		if (!confirm(`Are you sure you want to delete the file "${name}"?`)) return
		deletingFiles.value[_id] = true

		try {
			const res: { status: 'success' } = await $fetch('/api/delete_file', {
				method: 'GET',
				query: { _id }
			})
			if (res.status !== 'success') {
				throw new Error('Invalid response from server')
			}
			setNotification(`File "${name}" was deleted successfully.`)

			if (got.value) {
				const index = got.value.data.files.findIndex(file => file._id === _id)
				if (index !== -1) got.value.data.files.splice(index, 1)
			}
		} catch {
			setNotification(
				`Failed to delete file "${name}". Please try again.`,
				true
			)
		} finally {
			delete deletingFiles.value[_id]
		}
	}
</script>
