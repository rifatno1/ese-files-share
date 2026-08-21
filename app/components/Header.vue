<template>
	<header class="bg-cyan-400 sticky top-0 z-10 shadow">
		<div
			class="max-w-300 relative left-1/2 -translate-x-1/2 flex justify-between items-center px-4 py-3">
			<h1 class="text-xl font-semibold">
				<NuxtLink to="/">ESE Files</NuxtLink>
			</h1>
			<nav class="flex gap-4">
				<NuxtLink
					to="/"
					class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600">
					Upload Files
				</NuxtLink>
				<NuxtLink
					to="/files"
					class="bg-white/50 px-2 py-1 rounded-lg border-2 border-cyan-600">
					Browse Files
				</NuxtLink>
			</nav>
		</div>
	</header>
</template>
