<template>
	<div class="max-w-300 relative left-1/2 -translate-x-1/2">
		<div class="m-4 grid gap-4">
			<div class="flex justify-between">
				<label class="flex items-center gap-x-2">
					<span>Sort by:</span>
					<select
						class="outline-none cursor-pointer bg-cyan-400 px-2 py-1 rounded"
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
					<span>Order:</span>
					<select
						class="outline-none cursor-pointer bg-cyan-400 px-2 py-1 rounded"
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
				loading files...
			</p>
			<div
				v-else-if="!got?.data.files.length"
				class="p-8 border-2 border-cyan-600 rounded-2xl text-center">
				<p class="text-xl font-semibold">No files found</p>
				<NuxtLink
					v-if="page === 1"
					to="/"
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
							<div
								class="grid grid-cols-[repeat(3,auto)] gap-x-4 justify-between text-sm">
								<p class="bg-white px-1 rounded">{{ file.mimeType }}</p>
								<p class="bg-white px-1 rounded">
									{{ parseDate(file.uploadTS) }}
								</p>
								<p class="bg-white px-1 rounded">
									{{ convertBytesToReadableSize(file.size) }}
								</p>
							</div>
						</div>
						<button
							class="bg-cyan-400 px-2 rounded border-2 border-cyan-600"
							:class="failedIds[file._id] ? 'bg-red-400 border-red-600' : ''"
							type="button"
							@click="() => download(file._id)"
							:disabled="downloadingIds[file._id]">
							{{ downloadingIds[file._id] ? 'Starting...' : 'Download' }}
						</button>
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
	import { parse } from 'node:path'

	useHead({ title: 'Files - ESE Files' })

	const route = useRoute()
	const router = useRouter()
	const downloadingIds = ref<Record<string, true>>({})
	const failedIds = ref<Record<string, true>>({})
	const sortByOptions = {
		name: { string: 'Name', queryKey: 'originalName' },
		size: { string: 'Size', queryKey: 'size' },
		mime_type: { string: 'MIME Type', queryKey: 'mimeType' },
		upload_ts: { string: 'Upload Time', queryKey: 'uploadTS' }
	}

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
		downloadingIds.value = {}
		failedIds.value = {}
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

	async function download(_id: string) {
		try {
			if (downloadingIds.value[_id]) return
			downloadingIds.value[_id] = true
			delete failedIds.value[_id]

			const resp: { status: 'success'; url: string } | { status: 'not_found' } =
				await $fetch('/api/download_file', {
					query: { _id },
					responseType: 'json'
				})

			switch (resp.status) {
				case 'success':
					const element = globalThis.window.document.createElement('a')
					element.href = resp.url
					element.download = ''
					globalThis.window.document.body.appendChild(element)
					element.click()
					element.remove()
					break
				case 'not_found':
					failedIds.value[_id] = true
					setNotification('The file you requested was not found.', true)
					break
				default:
					throw new Error('Unexpected response from server')
			}
		} catch {
			failedIds.value[_id] = true
			setNotification(
				'An error occurred while trying to download the file.',
				true
			)
		} finally {
			delete downloadingIds.value[_id]
		}
	}
</script>
