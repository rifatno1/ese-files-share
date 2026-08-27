<template>
	<div>
		<NuxtPwaManifest />
		<NuxtRouteAnnouncer />
		<div class="grid grid-rows-[auto_1fr_auto] min-h-dvh">
			<Header />
			<div class="max-w-300 relative left-1/2 -translate-x-1/2">
				<div class="m-4 grid h-full items-center">
					<div class="grid justify-items-center gap-4">
						<slot v-if="netError">
							<h3 class="text-2xl font-semibold">No Internet Connection</h3>
							<IconNoInternet class="w-48 h-48" />
							<button
								type="button"
								@click="() => router.go(0)"
								class="border-2 rounded-lg px-4 py-2 border-cyan-600 bg-cyan-200">
								Refresh Page
							</button>
						</slot>
						<slot v-else-if="error.status === 400">
							<h3 class="text-2xl font-semibold">Invalid Request</h3>
							<IconError class="w-48 h-48" />
							<div
								class="grid grid-cols-2 justify-center gap-2 max-[400px]:grid-cols-1">
								<button
									type="button"
									@click="() => router.go(0)"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600 bg-cyan-200">
									Refresh Page
								</button>
								<button
									type="button"
									@click="() => router.go(-1)"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600">
									Go Back
								</button>
							</div>
						</slot>
						<slot v-else-if="error.status === 401">
							<h3 class="text-2xl font-semibold text-center">
								Unauthorized. Please log in to access.
							</h3>
							<IconNoLog class="w-48 h-48" />
							<div class="grid grid-cols-2 justify-center gap-2">
								<button
									type="button"
									@click="() => router.push('/login')"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600 bg-cyan-200">
									Login
								</button>
								<button
									type="button"
									@click="() => router.go(-1)"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600">
									Go Back
								</button>
							</div>
						</slot>
						<slot v-else-if="error.status === 403">
							<h3 class="text-2xl font-semibold text-center">
								You do not have permission to access this page.
							</h3>
							<IconNoLog class="w-48 h-48" />
							<div class="grid grid-cols-2 justify-center gap-2">
								<button
									type="button"
									@click="() => router.push('/')"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600 bg-cyan-200">
									Go Home
								</button>
								<button
									type="button"
									@click="() => router.go(-1)"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600">
									Go Back
								</button>
							</div>
						</slot>
						<slot v-else-if="error.status === 404">
							<h3 class="text-2xl font-semibold">The page does not exist.</h3>
							<Icon404 class="w-48 h-48" />
							<div class="grid grid-cols-2 justify-center gap-2">
								<button
									type="button"
									@click="() => router.push('/')"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600 bg-cyan-200">
									Go Home
								</button>
								<button
									type="button"
									@click="() => router.go(-1)"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600">
									Go Back
								</button>
							</div>
						</slot>
						<slot v-else>
							<h3 class="text-2xl font-semibold">Some error occurred.</h3>
							<IconError class="w-48 h-48" />
							<div
								class="grid grid-cols-2 justify-center gap-2 max-[400px]:grid-cols-1">
								<button
									type="button"
									@click="() => router.go(0)"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600 bg-cyan-200">
									Refresh Page
								</button>
								<button
									type="button"
									@click="() => router.go(-1)"
									class="border-2 rounded-lg px-4 py-2 border-cyan-600">
									Go Back
								</button>
							</div>
						</slot>
					</div>
				</div>
			</div>
			<Footer />
		</div>
		<Notification />
	</div>
</template>

<script setup lang="ts">
	import type { NuxtError } from '#app'

	const router = useRouter()
	const { error } = defineProps<{ error: NuxtError }>()

	const netError = computed(() => {
		if (import.meta.client && !globalThis.navigator.onLine) return true
		return false
	})

	useHead({
		title: () => {
			if (netError.value) return 'No Internet - ESE Files'
			if (error.status === 400) return 'Bad Request - ESE Files'
			if (error.status === 401) return 'Unauthorized - ESE Files'
			if (error.status === 403) return 'Forbidden - ESE Files'
			if (error.status === 404) return 'Not Found - ESE Files'
			return 'Error - ESE Files'
		}
	})
</script>
