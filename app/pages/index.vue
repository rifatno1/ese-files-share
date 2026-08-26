<template>
	<div></div>
</template>

<script setup lang="ts">
	const route = useRoute()
	if (route.meta.auth?.type === 'admin') {
		await navigateTo('/admin', { redirectCode: 302, replace: true })
	}
	if (route.meta.auth?.type === 'batch') {
		await navigateTo('/upload', { redirectCode: 302, replace: true })
	}
	await navigateTo('/login', { redirectCode: 302, replace: true })
</script>
