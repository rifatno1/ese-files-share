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
			<nav class="flex gap-4 max-[400px]:gap-2">
				<slot
					v-if="
						route.meta.auth?.type !== 'admin' &&
						route.meta.auth?.type !== 'batch'
					">
					<NuxtLink
						to="/login"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600 flex items-center gap-1">
						<span><IconLogin class="h-lh aspect-square" /></span>
						<span class="max-[550px]:hidden">Login</span>
					</NuxtLink>
				</slot>
				<slot v-else-if="route.meta.auth.type === 'batch'">
					<NuxtLink
						to="/upload"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600 flex items-center gap-1">
						<span><IconUpload class="h-lh aspect-square" /></span>
						<span class="max-[550px]:hidden">Upload Files</span>
					</NuxtLink>
					<NuxtLink
						to="/files"
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600 flex items-center gap-1">
						<span><IconFolder class="h-lh aspect-square" /></span>
						<span class="max-[550px]:hidden">Browse Files</span>
					</NuxtLink>
					<button
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600 flex items-center gap-1"
						type="button"
						@click="logout">
						<span><IconLogout class="h-lh aspect-square" /></span>
						<span class="max-[550px]:hidden">Logout</span>
					</button>
				</slot>
				<slot v-else>
					<button
						class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600 flex items-center gap-1"
						type="button"
						@click="logout">
						<span><IconLogout class="h-lh aspect-square" /></span>
						<span class="max-[550px]:hidden">Logout</span>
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
