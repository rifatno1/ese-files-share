export default defineNuxtRouteMiddleware(to => {
	if (to.meta.auth?.type === 'admin') {
		return navigateTo('/admin', { redirectCode: 302, replace: true })
	}
	if (to.meta.auth?.type === 'batch') {
		return navigateTo('/upload', { redirectCode: 302, replace: true })
	}
})
