<template>
	<header class="bg-cyan-400 sticky top-0 z-10 shadow">
		<div
			class="max-w-300 relative left-1/2 -translate-x-1/2 flex justify-between items-center px-4 py-3">
			<h1>
				<NuxtLink
					to="/"
					class="text-xl font-semibold bg-white/50 px-2 py-1 rounded-lg">
					ESE Files
				</NuxtLink>
			</h1>
			<nav class="flex gap-4 max-[550px]:gap-2">
				<slot
					v-if="
						route.meta.auth?.type !== 'admin' &&
						route.meta.auth?.type !== 'batch'
					">
					<NuxtLink
						to="/login"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600">
						Login
					</NuxtLink>
				</slot>
				<slot v-else-if="route.meta.auth.type === 'batch'">
					<NuxtLink
						to="/upload"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600">
						<p>
							<span>Upload</span> <span class="max-[450px]:hidden">Files</span>
						</p>
					</NuxtLink>
					<NuxtLink
						to="/files"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600">
						<p>
							<span>Browse</span> <span class="max-[450px]:hidden">Files</span>
						</p>
					</NuxtLink>
					<button
						type="button"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600"
						@click="logout">
						Logout
					</button>
				</slot>
				<slot v-else>
					<button
						type="button"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600"
						@click="logout">
						Logout
					</button>
				</slot>
			</nav>
		</div>
	</header>
</template>

<style scoped>
	@import 'tailwindcss';

	nav > a.router-link-exact-active {
		@apply bg-white;
	}
</style>

<script setup lang="ts">
	const route = useRoute()

	async function logout() {
		deleteAuthCookies()
		await navigateTo('/login')
	}
</script>
